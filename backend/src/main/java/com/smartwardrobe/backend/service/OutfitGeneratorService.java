package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.ClothingResponse;
import com.smartwardrobe.backend.dto.OutfitResponse;
import com.smartwardrobe.backend.entity.ClothingItem;
import com.smartwardrobe.backend.entity.SavedOutfit;
import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.ClothingItemRepository;
import com.smartwardrobe.backend.repository.SavedOutfitRepository;
import com.smartwardrobe.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class OutfitGeneratorService {

    // --- Configurable scoring weights (total = 100) ---
    public static final int WEIGHT_COLOR = 35;
    public static final int WEIGHT_FORMALITY = 25;
    public static final int WEIGHT_SEASON = 15;
    public static final int WEIGHT_STYLE = 10;
    public static final int WEIGHT_PATTERN = 10;
    public static final int WEIGHT_FRESHNESS = 5;

    // --- Selection & sampling constants ---
    public static final int MAX_CANDIDATES = 200;
    public static final int MIN_GOOD_SCORE = 60;
    public static final int TOP_VARIETY_POOL = 5;
    public static final int MAX_RESULTS = 6;
    public static final int RECENT_HISTORY_LIMIT = 3;
    public static final double COLD_OUTERWEAR_TEMP_C = 16.0;
    public static final double HOT_NO_OUTERWEAR_TEMP_C = 25.0;

    // --- Occasion rules ---
    private static final Map<String, Set<String>> OCCASION_ALLOWED_STYLES = Map.of(
            "sport", Set.of("sport", "casual"),
            "casual", Set.of("casual", "smart casual", "sport"),
            "university", Set.of("casual", "smart casual", "sport"),
            "work", Set.of("formal", "elegant", "smart casual", "casual"),
            "party", Set.of("elegant", "smart casual", "casual", "formal"),
            "formal", Set.of("formal", "elegant", "smart casual"),
            "wedding", Set.of("formal", "elegant", "smart casual")
    );

    // Formality scale: sport (0) < casual (1) < smart casual / elegant (2) < formal (3)
    private static final Map<String, Integer> OCCASION_TARGET_FORMALITY = Map.of(
            "sport", 0,
            "casual", 1,
            "university", 1,
            "party", 2,
            "work", 2,
            "formal", 3,
            "wedding", 3
    );

    // --- Color theory tables ---
    private static final Set<String> NEUTRALS = Set.of(
            "black", "white", "gray", "grey", "beige", "navy", "denim",
            "brown", "cream", "khaki", "tan", "charcoal", "ivory"
    );

    private static final Map<String, String> COLOR_FAMILIES = Map.ofEntries(
            Map.entry("black", "neutral-mono"),
            Map.entry("white", "neutral-mono"),
            Map.entry("gray", "neutral-mono"),
            Map.entry("grey", "neutral-mono"),
            Map.entry("charcoal", "neutral-mono"),
            Map.entry("beige", "earth"),
            Map.entry("brown", "earth"),
            Map.entry("tan", "earth"),
            Map.entry("khaki", "earth"),
            Map.entry("cream", "earth"),
            Map.entry("ivory", "earth"),
            Map.entry("navy", "blue"),
            Map.entry("blue", "blue"),
            Map.entry("denim", "blue"),
            Map.entry("red", "red"),
            Map.entry("burgundy", "red"),
            Map.entry("maroon", "red"),
            Map.entry("green", "green"),
            Map.entry("olive", "green"),
            Map.entry("yellow", "yellow"),
            Map.entry("mustard", "yellow"),
            Map.entry("orange", "orange"),
            Map.entry("coral", "orange"),
            Map.entry("pink", "pink"),
            Map.entry("purple", "purple"),
            Map.entry("violet", "purple")
    );

    private static final Set<Set<String>> ANALOGOUS_PAIRS = Set.of(
            Set.of("blue", "green"),
            Set.of("red", "orange"),
            Set.of("yellow", "green"),
            Set.of("yellow", "orange"),
            Set.of("blue", "purple"),
            Set.of("pink", "purple")
    );

    private static final Set<Set<String>> COMPLEMENTARY_PAIRS = Set.of(
            Set.of("blue", "orange"),
            Set.of("yellow", "purple")
    );

    private static final Set<Set<String>> CLASHING_PAIRS = Set.of(
            Set.of("red", "pink"),
            Set.of("green", "red"),
            Set.of("orange", "pink"),
            Set.of("orange", "purple"),
            Set.of("red", "purple"),
            Set.of("yellow", "pink")
    );

    private static final Set<Set<String>> AWKWARD_NEUTRALS = Set.of(
            Set.of("black", "brown")
    );

    private static final Set<String> PATTERN_KEYWORDS = Set.of(
            "striped", "stripe", "stripes", "plaid", "check", "checked", "checkered",
            "floral", "polka", "dot", "dotted", "print", "printed", "graphic",
            "camo", "camouflage", "leopard", "zebra", "animal", "paisley", "tartan",
            "gingham", "houndstooth", "argyle", "tie-dye", "pattern", "patterned"
    );

    private static final Set<String> ONE_PIECE_KEYWORDS = Set.of(
            "dress", "jumpsuit", "romper", "overall", "overalls", "one-piece", "onepiece", "playsuit"
    );

    private final ClothingItemRepository clothingRepo;
    private final SavedOutfitRepository savedOutfitRepo;
    private final UserRepository userRepo;
    private final Random random;
    private final Map<Long, Deque<Set<Long>>> recentGeneratedByUser = new ConcurrentHashMap<>();

    @Autowired
    public OutfitGeneratorService(ClothingItemRepository clothingRepo,
                                  SavedOutfitRepository savedOutfitRepo,
                                  UserRepository userRepo) {
        this(clothingRepo, savedOutfitRepo, userRepo, new Random());
    }

    OutfitGeneratorService(ClothingItemRepository clothingRepo,
                           SavedOutfitRepository savedOutfitRepo,
                           UserRepository userRepo,
                           Random random) {
        this.clothingRepo = clothingRepo;
        this.savedOutfitRepo = savedOutfitRepo;
        this.userRepo = userRepo;
        this.random = random;
    }

    @Transactional(readOnly = true)
    public List<OutfitResponse> generate(String email, String occasion, String season) {
        return generate(email, occasion, season, null, null, null);
    }

    @Transactional(readOnly = true)
    public List<OutfitResponse> generate(String email,
                                         String occasion,
                                         String season,
                                         Double temperature,
                                         Set<String> excludedSignatures,
                                         Set<Long> excludedItemIds) {
        String normalizedOccasion = occasion == null ? "" : occasion.trim().toLowerCase();
        if (!OCCASION_ALLOWED_STYLES.containsKey(normalizedOccasion)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown occasion: " + occasion);
        }

        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        List<ClothingItem> allUserItems = clothingRepo.findByUserId(user.getId());
        List<ClothingItem> filtered = applyHardFilters(allUserItems, normalizedOccasion, season, excludedItemIds);

        CategorizedItems buckets = categorize(filtered);
        List<String> missingMessages = findMissingRequiredMessages(buckets);
        if (!missingMessages.isEmpty()) {
            return List.of(new OutfitResponse(0, List.of(), List.of(), missingMessages, ""));
        }

        List<String> globalWarnings = new ArrayList<>();
        if (buckets.shoes().size() == 1) {
            globalWarnings.add("Only one pair of shoes available");
        }

        boolean allowOuterwear = shouldIncludeOuterwear(season, temperature);
        List<List<ClothingItem>> candidates = buildCandidates(buckets, allowOuterwear);
        if (candidates.isEmpty()) {
            return List.of(new OutfitResponse(0, List.of(), List.of(),
                    List.of("Add at least one top and one bottom (or a dress/jumpsuit) and one pair of shoes"), ""));
        }

        Set<Long> recentlyUsedIds = collectRecentlyUsedItemIds(user.getId());
        List<EvaluatedOutfit> evaluated = candidates.stream()
                .map(items -> evaluateOutfit(items, normalizedOccasion, season, recentlyUsedIds, globalWarnings))
                .toList();

        Set<String> exclusions = excludedSignatures == null ? Set.of() : excludedSignatures;
        List<EvaluatedOutfit> nonExcluded = evaluated.stream()
                .filter(o -> !exclusions.contains(o.signature()))
                .toList();
        List<EvaluatedOutfit> pool = nonExcluded.isEmpty() ? evaluated : nonExcluded;

        List<EvaluatedOutfit> selected = selectWithVariety(pool);
        if (!selected.isEmpty()) {
            recordGeneratedHistory(user.getId(), selected.get(0).items());
        }

        return selected.stream().map(EvaluatedOutfit::toResponse).toList();
    }

    // =========================================================================
    // 1. Hard Filters & Categorization
    // =========================================================================

    List<ClothingItem> applyHardFilters(List<ClothingItem> userItems,
                                        String occasion,
                                        String season,
                                        Set<Long> excludedItemIds) {
        Set<Long> excluded = excludedItemIds == null ? Set.of() : excludedItemIds;
        return userItems.stream()
                .filter(item -> item.getId() == null || !excluded.contains(item.getId()))
                .filter(item -> matchesSeasonHardFilter(item, season))
                .filter(item -> matchesOccasionHardFilter(item, occasion))
                .toList();
    }

    boolean matchesSeasonHardFilter(ClothingItem item, String requestedSeason) {
        if (requestedSeason == null || requestedSeason.isBlank()) {
            return true;
        }
        String itemSeason = item.getSeason();
        if (itemSeason == null || itemSeason.isBlank()) {
            return true;
        }
        String norm = itemSeason.trim().toLowerCase();
        if (norm.equals("all") || norm.equals("all-season") || norm.equals("all seasons") || norm.equals("any")) {
            return true;
        }
        return norm.equals(requestedSeason.trim().toLowerCase());
    }

    boolean matchesOccasionHardFilter(ClothingItem item, String occasion) {
        String style = item.getStyle();
        if (style == null || style.isBlank()) {
            return true;
        }
        Set<String> allowed = OCCASION_ALLOWED_STYLES.getOrDefault(occasion.toLowerCase(), Set.of());
        return allowed.contains(style.trim().toLowerCase());
    }

    boolean shouldIncludeOuterwear(String season, Double temperature) {
        String normSeason = season == null ? "" : season.trim().toLowerCase();
        if ("summer".equals(normSeason)) {
            return false;
        }
        if (temperature != null && temperature > HOT_NO_OUTERWEAR_TEMP_C) {
            return false;
        }
        boolean isColdSeason = "autumn".equals(normSeason) || "winter".equals(normSeason);
        boolean isColdWeather = temperature != null && temperature < COLD_OUTERWEAR_TEMP_C;
        return isColdSeason || isColdWeather;
    }

    CategorizedItems categorize(List<ClothingItem> items) {
        List<ClothingItem> tops = new ArrayList<>();
        List<ClothingItem> bottoms = new ArrayList<>();
        List<ClothingItem> onePieces = new ArrayList<>();
        List<ClothingItem> shoes = new ArrayList<>();
        List<ClothingItem> outerwear = new ArrayList<>();
        List<ClothingItem> accessories = new ArrayList<>();

        for (ClothingItem item : items) {
            String cat = item.getCategory() == null || item.getCategory().getName() == null
                    ? "" : item.getCategory().getName().trim().toLowerCase();
            if (isOnePiece(item, cat)) {
                onePieces.add(item);
            } else if ("top".equals(cat)) {
                tops.add(item);
            } else if ("bottom".equals(cat)) {
                bottoms.add(item);
            } else if ("shoes".equals(cat)) {
                shoes.add(item);
            } else if ("outerwear".equals(cat)) {
                outerwear.add(item);
            } else if ("accessory".equals(cat)) {
                accessories.add(item);
            }
        }
        return new CategorizedItems(tops, bottoms, onePieces, shoes, outerwear, accessories);
    }

    boolean isOnePiece(ClothingItem item, String normalizedCategory) {
        if ("dress".equals(normalizedCategory) || "jumpsuit".equals(normalizedCategory) || "one-piece".equals(normalizedCategory)) {
            return true;
        }
        String type = item.getType() == null ? "" : item.getType().toLowerCase();
        String name = item.getName() == null ? "" : item.getName().toLowerCase();
        for (String kw : ONE_PIECE_KEYWORDS) {
            if (type.contains(kw) || name.contains(kw)) {
                return true;
            }
        }
        return false;
    }

    List<String> findMissingRequiredMessages(CategorizedItems buckets) {
        List<String> missing = new ArrayList<>();
        boolean hasTwoPiece = !buckets.tops().isEmpty() && !buckets.bottoms().isEmpty();
        boolean hasOnePiece = !buckets.onePieces().isEmpty();

        if (!hasTwoPiece && !hasOnePiece) {
            if (buckets.tops().isEmpty() && buckets.bottoms().isEmpty()) {
                missing.add("Add at least one top and one bottom (or a dress/jumpsuit)");
            } else if (buckets.tops().isEmpty()) {
                missing.add("Add at least one top (or a dress/jumpsuit)");
            } else {
                missing.add("Add at least one bottom (or a dress/jumpsuit)");
            }
        }
        if (buckets.shoes().isEmpty()) {
            missing.add("Add at least one pair of shoes");
        }
        return missing;
    }

    // =========================================================================
    // 2. Candidate Generation (capped & sampled around MAX_CANDIDATES)
    // =========================================================================

    List<List<ClothingItem>> buildCandidates(CategorizedItems buckets, boolean allowOuterwear) {
        List<ClothingItem> outerOptions = new ArrayList<>();
        outerOptions.add(null);
        if (allowOuterwear && !buckets.outerwear().isEmpty()) {
            outerOptions.addAll(buckets.outerwear());
        }

        List<ClothingItem> accOptions = new ArrayList<>();
        accOptions.add(null);
        if (!buckets.accessories().isEmpty()) {
            accOptions.addAll(buckets.accessories());
        }

        long twoPieceCount = (long) buckets.tops().size() * buckets.bottoms().size()
                * buckets.shoes().size() * outerOptions.size() * accOptions.size();
        long onePieceCount = (long) buckets.onePieces().size()
                * buckets.shoes().size() * outerOptions.size() * accOptions.size();
        long totalPossible = twoPieceCount + onePieceCount;

        if (totalPossible == 0) {
            return List.of();
        }

        if (totalPossible <= MAX_CANDIDATES) {
            return enumerateAllCandidates(buckets, outerOptions, accOptions);
        }
        return sampleRandomCandidates(buckets, outerOptions, accOptions, twoPieceCount, totalPossible);
    }

    private List<List<ClothingItem>> enumerateAllCandidates(CategorizedItems buckets,
                                                            List<ClothingItem> outerOptions,
                                                            List<ClothingItem> accOptions) {
        List<List<ClothingItem>> combos = new ArrayList<>();
        for (ClothingItem top : buckets.tops()) {
            for (ClothingItem bottom : buckets.bottoms()) {
                for (ClothingItem shoe : buckets.shoes()) {
                    for (ClothingItem outer : outerOptions) {
                        for (ClothingItem acc : accOptions) {
                            combos.add(compactList(top, bottom, shoe, outer, acc));
                        }
                    }
                }
            }
        }
        for (ClothingItem onePiece : buckets.onePieces()) {
            for (ClothingItem shoe : buckets.shoes()) {
                for (ClothingItem outer : outerOptions) {
                    for (ClothingItem acc : accOptions) {
                        combos.add(compactList(onePiece, shoe, outer, acc));
                    }
                }
            }
        }
        return combos;
    }

    private List<List<ClothingItem>> sampleRandomCandidates(CategorizedItems buckets,
                                                            List<ClothingItem> outerOptions,
                                                            List<ClothingItem> accOptions,
                                                            long twoPieceCount,
                                                            long totalPossible) {
        Map<String, List<ClothingItem>> unique = new LinkedHashMap<>();
        int attempts = 0;
        int maxAttempts = MAX_CANDIDATES * 6;

        while (unique.size() < MAX_CANDIDATES && attempts < maxAttempts) {
            attempts++;
            boolean pickTwoPiece = twoPieceCount > 0
                    && (buckets.onePieces().isEmpty() || random.nextDouble() < (double) twoPieceCount / totalPossible);

            List<ClothingItem> combo;
            if (pickTwoPiece) {
                ClothingItem top = pickRandom(buckets.tops());
                ClothingItem bottom = pickRandom(buckets.bottoms());
                ClothingItem shoe = pickRandom(buckets.shoes());
                ClothingItem outer = pickRandom(outerOptions);
                ClothingItem acc = pickRandom(accOptions);
                combo = compactList(top, bottom, shoe, outer, acc);
            } else {
                ClothingItem onePiece = pickRandom(buckets.onePieces());
                ClothingItem shoe = pickRandom(buckets.shoes());
                ClothingItem outer = pickRandom(outerOptions);
                ClothingItem acc = pickRandom(accOptions);
                combo = compactList(onePiece, shoe, outer, acc);
            }
            unique.putIfAbsent(buildSignature(combo), combo);
        }
        return new ArrayList<>(unique.values());
    }

    // =========================================================================
    // 3. Scoring (0 - 100 across 6 independent components)
    // =========================================================================

    EvaluatedOutfit evaluateOutfit(List<ClothingItem> items,
                                   String occasion,
                                   String requestedSeason,
                                   Set<Long> recentlyUsedIds,
                                   List<String> baseWarnings) {
        ColorScoreResult colorResult = scoreColorHarmony(items);
        int formalityScore = scoreFormalityMatch(items, occasion);
        int seasonScore = scoreSeasonFit(items, requestedSeason);
        int styleScore = scoreStyleConsistency(items);
        int patternScore = scorePatternRule(items);
        int freshnessScore = scoreFreshness(items, recentlyUsedIds);

        int total = Math.max(0, Math.min(100,
                colorResult.score() + formalityScore + seasonScore + styleScore + patternScore + freshnessScore));

        List<String> reasons = buildReasons(items, requestedSeason, colorResult,
                formalityScore, seasonScore, styleScore, patternScore);

        return new EvaluatedOutfit(
                total,
                reasons,
                items,
                new ArrayList<>(baseWarnings),
                buildSignature(items)
        );
    }

    /**
     * Color harmony (max 35):
     * - Neutrals go with everything
     * - Max 1 strong color & max 2-3 distinct colors overall
     * - Good: neutral+neutral, neutral+1 accent, monochrome family, analogous pairs
     * - Acceptable: complementary pair with rest neutral
     * - Penalize: clashing strong pairs, 3+ strong colors
     */
    ColorScoreResult scoreColorHarmony(List<ClothingItem> items) {
        List<String> colors = items.stream()
                .map(this::normalizeColor)
                .filter(c -> !c.isBlank())
                .toList();

        if (colors.isEmpty()) {
            return new ColorScoreResult(20, "Simple color palette");
        }

        Set<String> distinctColors = new LinkedHashSet<>(colors);
        Set<String> strongColors = distinctColors.stream()
                .filter(c -> !NEUTRALS.contains(c))
                .collect(Collectors.toCollection(LinkedHashSet::new));
        Set<String> families = distinctColors.stream()
                .map(c -> COLOR_FAMILIES.getOrDefault(c, c))
                .collect(Collectors.toSet());

        int score;
        String reason;

        if (families.size() == 1) {
            // Same color family (e.g. shades of blue/navy/denim, or neutral-mono)
            boolean isNeutralFamily = strongColors.isEmpty() || families.contains("blue") || families.contains("earth");
            score = isNeutralFamily ? 33 : 25;
            reason = isNeutralFamily ? "Cohesive monochrome palette" : "Bold monochrome look";
        } else if (strongColors.isEmpty()) {
            score = WEIGHT_COLOR;
            reason = "Timeless neutral color palette";
            if (containsPair(distinctColors, AWKWARD_NEUTRALS)) {
                score -= 5;
            }
        } else if (strongColors.size() == 1) {
            score = WEIGHT_COLOR;
            reason = "Neutral base with one accent color";
        } else if (strongColors.size() == 2) {
            List<String> strongList = new ArrayList<>(strongColors);
            Set<String> pair = Set.of(strongList.get(0), strongList.get(1));
            if (CLASHING_PAIRS.contains(pair)) {
                score = 8;
                reason = "High-contrast color pairing";
            } else if (ANALOGOUS_PAIRS.contains(pair)) {
                score = 29;
                reason = "Analogous " + strongList.get(0) + " and " + strongList.get(1) + " tones";
            } else if (COMPLEMENTARY_PAIRS.contains(pair)) {
                score = 24;
                reason = "Complementary " + strongList.get(0) + " and " + strongList.get(1) + " accents";
            } else {
                score = 18;
                reason = "Two accent colors balanced with neutrals";
            }
        } else {
            // 3+ strong colors
            score = 6;
            reason = "Multiple bold colors";
            if (containsPair(strongColors, CLASHING_PAIRS)) {
                score = 0;
            }
        }

        if (distinctColors.size() > 3) {
            score -= (distinctColors.size() - 3) * 4;
        }

        return new ColorScoreResult(Math.max(0, Math.min(WEIGHT_COLOR, score)), reason);
    }

    /**
     * Occasion / formality match (max 25):
     * sport (0) < casual (1) < smart casual / elegant (2) < formal (3).
     * Rewards same/adjacent formality and penalizes big jumps (e.g. sport shoes + formal trousers).
     */
    int scoreFormalityMatch(List<ClothingItem> items, String occasion) {
        int target = OCCASION_TARGET_FORMALITY.getOrDefault(occasion.toLowerCase(), 1);
        List<Integer> levels = items.stream().map(this::formalityLevel).toList();

        int min = levels.stream().min(Integer::compareTo).orElse(target);
        int max = levels.stream().max(Integer::compareTo).orElse(target);
        int spread = max - min;

        int cohesionScore = switch (spread) {
            case 0 -> 15;
            case 1 -> 12;
            case 2 -> 4;
            default -> 0;
        };

        double avgDist = levels.stream()
                .mapToInt(lvl -> Math.abs(lvl - target))
                .average()
                .orElse(0.0);

        int targetScore;
        if (avgDist <= 0.35) {
            targetScore = 10;
        } else if (avgDist <= 1.0) {
            targetScore = 7;
        } else if (avgDist <= 1.5) {
            targetScore = 3;
        } else {
            targetScore = 0;
        }

        return Math.min(WEIGHT_FORMALITY, cohesionScore + targetScore);
    }

    int formalityLevel(ClothingItem item) {
        String style = item.getStyle() == null ? "" : item.getStyle().trim().toLowerCase();
        String typeAndName = ((item.getType() == null ? "" : item.getType()) + " "
                + (item.getName() == null ? "" : item.getName())).toLowerCase();

        if ("sport".equals(style)) return 0;
        if ("formal".equals(style)) return 3;
        if ("smart casual".equals(style) || "elegant".equals(style)) return 2;
        if ("casual".equals(style)) {
            if (typeAndName.contains("running") || typeAndName.contains("tracksuit") || typeAndName.contains("gym")) {
                return 0;
            }
            return 1;
        }
        // No style tag set: infer gently from type/name, defaulting to casual (1)
        if (typeAndName.contains("suit") || typeAndName.contains("blazer") || typeAndName.contains("oxfords")) return 3;
        if (typeAndName.contains("sport") || typeAndName.contains("running") || typeAndName.contains("gym")) return 0;
        return 1;
    }

    /**
     * Season fit (max 15): full points if every item matches the requested season or is all-season.
     */
    int scoreSeasonFit(List<ClothingItem> items, String requestedSeason) {
        if (items.isEmpty()) return 0;
        if (requestedSeason == null || requestedSeason.isBlank()) {
            return WEIGHT_SEASON;
        }
        long matching = items.stream()
                .filter(i -> matchesSeasonHardFilter(i, requestedSeason))
                .count();
        return (int) Math.round((double) WEIGHT_SEASON * matching / items.size());
    }

    /**
     * Style consistency (max 10): items share a style tag or compatible type.
     */
    int scoreStyleConsistency(List<ClothingItem> items) {
        List<String> styles = items.stream()
                .map(ClothingItem::getStyle)
                .filter(s -> s != null && !s.isBlank())
                .map(s -> s.trim().toLowerCase())
                .toList();

        if (styles.isEmpty()) {
            return 7;
        }
        long distinct = styles.stream().distinct().count();
        if (distinct == 1) {
            return WEIGHT_STYLE;
        }
        if (distinct == 2) {
            return 6;
        }
        return 2;
    }

    /**
     * Pattern rule (max 10): at most 1 patterned item; heavy penalty for patterned top + patterned bottom.
     */
    int scorePatternRule(List<ClothingItem> items) {
        int patternedCount = 0;
        boolean patternedTop = false;
        boolean patternedBottom = false;

        for (ClothingItem item : items) {
            if (isPatterned(item)) {
                patternedCount++;
                String cat = item.getCategory() == null || item.getCategory().getName() == null
                        ? "" : item.getCategory().getName().trim().toLowerCase();
                if ("top".equals(cat)) patternedTop = true;
                if ("bottom".equals(cat)) patternedBottom = true;
            }
        }

        if (patternedTop && patternedBottom) {
            return 0;
        }
        if (patternedCount <= 1) {
            return WEIGHT_PATTERN;
        }
        if (patternedCount == 2) {
            return 4;
        }
        return 0;
    }

    boolean isPatterned(ClothingItem item) {
        String text = ((item.getName() == null ? "" : item.getName()) + " "
                + (item.getType() == null ? "" : item.getType())).toLowerCase();
        for (String kw : PATTERN_KEYWORDS) {
            if (text.contains(kw)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Freshness (max 5): bonus for items not present in the last 3 generated/saved outfits.
     */
    int scoreFreshness(List<ClothingItem> items, Set<Long> recentlyUsedIds) {
        if (recentlyUsedIds == null || recentlyUsedIds.isEmpty()) {
            return WEIGHT_FRESHNESS;
        }
        long repeated = items.stream()
                .map(ClothingItem::getId)
                .filter(Objects::nonNull)
                .filter(recentlyUsedIds::contains)
                .count();
        if (repeated == 0) return WEIGHT_FRESHNESS;
        if (repeated == 1) return 3;
        if (repeated == 2) return 1;
        return 0;
    }

    // =========================================================================
    // 4. Selection & Variety
    // =========================================================================

    List<EvaluatedOutfit> selectWithVariety(List<EvaluatedOutfit> evaluated) {
        List<EvaluatedOutfit> sorted = evaluated.stream()
                .sorted(Comparator.comparingInt(EvaluatedOutfit::score).reversed())
                .toList();

        List<EvaluatedOutfit> qualifying = sorted.stream()
                .filter(o -> o.score() >= MIN_GOOD_SCORE)
                .toList();

        if (qualifying.isEmpty()) {
            // Fallback: return best available with explanatory warning
            return sorted.stream()
                    .limit(MAX_RESULTS)
                    .map(o -> o.withAddedWarning("Best match with your current wardrobe"))
                    .toList();
        }

        // Randomly pick the primary outfit from the top 5 so Regenerate varies every time
        int poolSize = Math.min(TOP_VARIETY_POOL, qualifying.size());
        int chosenIndex = random.nextInt(poolSize);

        List<EvaluatedOutfit> result = new ArrayList<>();
        result.add(qualifying.get(chosenIndex));

        List<EvaluatedOutfit> rest = new ArrayList<>();
        for (int i = 0; i < qualifying.size(); i++) {
            if (i != chosenIndex) {
                rest.add(qualifying.get(i));
            }
        }
        // Keep high scorers near the top while avoiding rigid ordering
        int shuffleBound = Math.min(TOP_VARIETY_POOL, rest.size());
        if (shuffleBound > 1) {
            Collections.shuffle(rest.subList(0, shuffleBound), random);
        }

        for (EvaluatedOutfit other : rest) {
            if (result.size() >= MAX_RESULTS) break;
            result.add(other);
        }
        return result;
    }

    // =========================================================================
    // 5. Reasons, History & Helpers
    // =========================================================================

    private List<String> buildReasons(List<ClothingItem> items,
                                      String requestedSeason,
                                      ColorScoreResult colorResult,
                                      int formalityScore,
                                      int seasonScore,
                                      int styleScore,
                                      int patternScore) {
        List<String> reasons = new ArrayList<>();
        reasons.add(colorResult.reason());

        if (requestedSeason != null && !requestedSeason.isBlank() && seasonScore == WEIGHT_SEASON) {
            reasons.add("All pieces suit " + requestedSeason.trim().toLowerCase());
        }

        if (styleScore == WEIGHT_STYLE) {
            String firstStyle = items.stream()
                    .map(ClothingItem::getStyle)
                    .filter(s -> s != null && !s.isBlank())
                    .findFirst()
                    .orElse("");
            if (!firstStyle.isBlank()) {
                reasons.add("Matching " + firstStyle.trim().toLowerCase() + " style");
            }
        } else if (formalityScore >= 22) {
            reasons.add("Well-matched formality level");
        }

        boolean hasOuterwear = items.stream()
                .anyMatch(i -> i.getCategory() != null && "outerwear".equalsIgnoreCase(i.getCategory().getName()));
        if (hasOuterwear && reasons.size() < 4) {
            reasons.add("Layered with outerwear");
        } else if (patternScore == WEIGHT_PATTERN && reasons.size() < 3) {
            reasons.add("Balanced pattern mix");
        }

        return reasons.stream().distinct().limit(4).toList();
    }

    private Set<Long> collectRecentlyUsedItemIds(Long userId) {
        Set<Long> recent = new HashSet<>();

        // Last 3 saved outfits from DB
        List<SavedOutfit> saved = savedOutfitRepo.findByUserIdOrderByIdDesc(userId);
        saved.stream()
                .limit(RECENT_HISTORY_LIMIT)
                .forEach(o -> o.getItems().forEach(i -> {
                    if (i.getId() != null) recent.add(i.getId());
                }));

        // Last 3 generated outfits from in-memory ring buffer
        Deque<Set<Long>> history = recentGeneratedByUser.get(userId);
        if (history != null) {
            synchronized (history) {
                history.forEach(recent::addAll);
            }
        }
        return recent;
    }

    private void recordGeneratedHistory(Long userId, List<ClothingItem> items) {
        Set<Long> ids = items.stream()
                .map(ClothingItem::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        if (ids.isEmpty()) return;

        Deque<Set<Long>> history = recentGeneratedByUser.computeIfAbsent(userId, k -> new ArrayDeque<>());
        synchronized (history) {
            history.addFirst(ids);
            while (history.size() > RECENT_HISTORY_LIMIT) {
                history.removeLast();
            }
        }
    }

    static String buildSignature(List<ClothingItem> items) {
        return items.stream()
                .map(ClothingItem::getId)
                .filter(Objects::nonNull)
                .sorted()
                .map(String::valueOf)
                .collect(Collectors.joining("-"));
    }

    private String normalizeColor(ClothingItem item) {
        if (item.getColor() == null) return "";
        String norm = item.getColor().trim().toLowerCase();
        return "grey".equals(norm) ? "gray" : norm;
    }

    private boolean containsPair(Set<String> colors, Set<Set<String>> pairs) {
        for (Set<String> pair : pairs) {
            if (colors.containsAll(pair)) {
                return true;
            }
        }
        return false;
    }

    private <T> T pickRandom(List<T> list) {
        return list.get(random.nextInt(list.size()));
    }

    private List<ClothingItem> compactList(ClothingItem... parts) {
        return Arrays.stream(parts).filter(Objects::nonNull).toList();
    }

    record CategorizedItems(
            List<ClothingItem> tops,
            List<ClothingItem> bottoms,
            List<ClothingItem> onePieces,
            List<ClothingItem> shoes,
            List<ClothingItem> outerwear,
            List<ClothingItem> accessories
    ) {}

    record ColorScoreResult(int score, String reason) {}

    record EvaluatedOutfit(
            int score,
            List<String> reasons,
            List<ClothingItem> items,
            List<String> warnings,
            String signature
    ) {
        EvaluatedOutfit withAddedWarning(String warning) {
            List<String> updated = new ArrayList<>(warnings);
            if (!updated.contains(warning)) {
                updated.add(warning);
            }
            return new EvaluatedOutfit(score, reasons, items, updated, signature);
        }

        OutfitResponse toResponse() {
            List<ClothingResponse> responses = items.stream().map(ClothingResponse::from).toList();
            return new OutfitResponse(score, reasons, responses, warnings, signature);
        }
    }
}
