package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.ClothingResponse;
import com.smartwardrobe.backend.dto.OutfitResponse;
import com.smartwardrobe.backend.entity.ClothingItem;
import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.ClothingItemRepository;
import com.smartwardrobe.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class OutfitService {

    // Occasion -> styles de vêtements autorisés
    private static final Map<String, Set<String>> OCCASION_STYLES = Map.of(
            "university", Set.of("casual"),
            "work", Set.of("formal", "elegant"),
            "party", Set.of("elegant", "casual"),
            "wedding", Set.of("formal", "elegant"),
            "casual", Set.of("casual"),
            "sport", Set.of("sport"),
            "formal", Set.of("formal", "elegant"));

    // Couleurs neutres : elles vont avec tout
    private static final Set<String> NEUTRALS =
            Set.of("black", "white", "gray", "beige", "navy", "brown");

    // Paires de couleurs qui jurent entre elles
    private static final List<Set<String>> CLASHES = List.of(
            Set.of("red", "green"), Set.of("red", "pink"), Set.of("red", "orange"),
            Set.of("orange", "pink"), Set.of("orange", "purple"), Set.of("yellow", "purple"));

    private static final int MAX_RESULTS = 6;

    private final ClothingItemRepository clothingRepo;
    private final UserRepository userRepo;

    public OutfitService(ClothingItemRepository clothingRepo, UserRepository userRepo) {
        this.clothingRepo = clothingRepo;
        this.userRepo = userRepo;
    }

    @Transactional(readOnly = true)
    public List<OutfitResponse> generate(String email, String occasion, String season) {
        Set<String> styles = OCCASION_STYLES.get(occasion == null ? "" : occasion.toLowerCase());
        if (styles == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown occasion");
        }
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        // 1. Garder les vêtements de l'utilisateur adaptés à l'occasion (et à la saison si choisie)
        List<ClothingItem> pool = clothingRepo.findByUserId(user.getId()).stream()
                .filter(i -> styles.contains(i.getStyle().toLowerCase()))
                .filter(i -> seasonMatches(season, i.getSeason()))
                .toList();

        // 2. Ranger par catégorie
        Map<String, List<ClothingItem>> byCategory = pool.stream()
                .collect(Collectors.groupingBy(i -> i.getCategory().getName().toLowerCase()));
        List<ClothingItem> tops = byCategory.getOrDefault("top", List.of());
        List<ClothingItem> bottoms = byCategory.getOrDefault("bottom", List.of());
        List<ClothingItem> dresses = byCategory.getOrDefault("dress", List.of());
        List<ClothingItem> shoes = byCategory.getOrDefault("shoes", List.of());

        // Les chaussures sont facultatives : sans elles, la tenue est proposée sans chaussures
        List<ClothingItem> shoeOptions = shoes.isEmpty()
                ? Collections.singletonList(null) : shoes;

        // 3. Construire les combinaisons : Haut + Bas + Chaussures, ou Robe + Chaussures
        List<List<ClothingItem>> combos = new ArrayList<>();
        for (ClothingItem top : tops) {
            for (ClothingItem bottom : bottoms) {
                for (ClothingItem shoe : shoeOptions) {
                    combos.add(build(top, bottom, shoe));
                }
            }
        }
        for (ClothingItem dress : dresses) {
            for (ClothingItem shoe : shoeOptions) {
                combos.add(build(dress, shoe));
            }
        }

        // 4. Mélanger (pour varier à chaque génération), noter, trier, garder les meilleures
        Collections.shuffle(combos);
        return combos.stream()
                .map(this::toOutfit)
                .sorted(Comparator.comparingInt(OutfitResponse::score).reversed())
                .limit(MAX_RESULTS)
                .toList();
    }

    private boolean seasonMatches(String requested, String itemSeason) {
        if (requested == null || requested.isBlank()) {
            return true;
        }
        return itemSeason.equalsIgnoreCase("All") || itemSeason.equalsIgnoreCase(requested);
    }

    // Ignore les éléments absents (par exemple pas de chaussures)
    private List<ClothingItem> build(ClothingItem... parts) {
        return Arrays.stream(parts).filter(Objects::nonNull).toList();
    }

    private OutfitResponse toOutfit(List<ClothingItem> items) {
        List<ClothingResponse> responses = items.stream().map(ClothingResponse::from).toList();
        return new OutfitResponse(score(items), responses);
    }

    // Score de 0 à 100 : compatibilité des couleurs deux à deux + bonus si le style est homogène
    private int score(List<ClothingItem> items) {
        int raw = 0;
        for (int i = 0; i < items.size(); i++) {
            for (int j = i + 1; j < items.size(); j++) {
                raw += pairScore(color(items.get(i)), color(items.get(j)));
            }
        }
        boolean sameStyle = items.stream()
                .map(x -> x.getStyle().toLowerCase()).distinct().count() == 1;
        if (sameStyle) {
            raw += 2;
        }
        int pairs = items.size() * (items.size() - 1) / 2;
        int max = pairs * 3 + 2;
        return (int) Math.round(100.0 * raw / max);
    }

    private int pairScore(String a, String b) {
        if (a.equals(b)) return 2;                       // même couleur
        boolean neutralA = NEUTRALS.contains(a);
        boolean neutralB = NEUTRALS.contains(b);
        if (neutralA && neutralB) return 3;              // deux neutres
        if (neutralA || neutralB) return 2;              // un neutre + une couleur
        if (CLASHES.contains(Set.of(a, b))) return 0;    // couleurs qui jurent
        return 1;                                        // deux couleurs vives : acceptable
    }

    private String color(ClothingItem item) {
        return item.getColor().trim().toLowerCase();
    }
}