package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.OutfitResponse;
import com.smartwardrobe.backend.entity.Category;
import com.smartwardrobe.backend.entity.ClothingItem;
import com.smartwardrobe.backend.entity.SavedOutfit;
import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.ClothingItemRepository;
import com.smartwardrobe.backend.repository.SavedOutfitRepository;
import com.smartwardrobe.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OutfitGeneratorServiceTest {

    @Mock
    private ClothingItemRepository clothingRepo;
    @Mock
    private SavedOutfitRepository savedOutfitRepo;
    @Mock
    private UserRepository userRepo;

    private OutfitGeneratorService service;
    private User user;

    @BeforeEach
    void setUp() {
        service = new OutfitGeneratorService(clothingRepo, savedOutfitRepo, userRepo, new Random(42));
        user = new User();
        user.setId(1L);
        user.setEmail("alice@example.com");
    }

    // -------------------------------------------------------------------------
    // 1. Color harmony scoring tests
    // -------------------------------------------------------------------------

    @Test
    void colorScoring_rewardsNeutralPlusOneAccent() {
        List<ClothingItem> outfit = List.of(
                item(1L, "Top", "White Tee", "T-shirt", "white", "All", "Casual"),
                item(2L, "Bottom", "Black Jeans", "Jeans", "black", "All", "Casual"),
                item(3L, "Shoes", "Red Sneakers", "Sneakers", "red", "All", "Casual")
        );
        var result = service.scoreColorHarmony(outfit);
        assertEquals(OutfitGeneratorService.WEIGHT_COLOR, result.score());
        assertEquals("Neutral base with one accent color", result.reason());
    }

    @Test
    void colorScoring_rewardsNeutralWithNeutralAndMonochromeAndAnalogous() {
        var neutralOnly = service.scoreColorHarmony(List.of(
                item(1L, "Top", "White Shirt", "Shirt", "white", "All", "Casual"),
                item(2L, "Bottom", "Beige Chinos", "Chinos", "beige", "All", "Casual"),
                item(3L, "Shoes", "Navy Loafers", "Loafers", "navy", "All", "Casual")
        ));
        assertEquals(35, neutralOnly.score());

        var monochromeBlue = service.scoreColorHarmony(List.of(
                item(4L, "Top", "Blue Shirt", "Shirt", "blue", "All", "Casual"),
                item(5L, "Bottom", "Denim Jeans", "Jeans", "denim", "All", "Casual"),
                item(6L, "Shoes", "Navy Shoes", "Loafers", "navy", "All", "Casual")
        ));
        assertTrue(monochromeBlue.score() >= 30);

        var analogous = service.scoreColorHarmony(List.of(
                item(7L, "Top", "Blue Tee", "T-shirt", "blue", "All", "Casual"),
                item(8L, "Bottom", "Green Chinos", "Chinos", "green", "All", "Casual"),
                item(9L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual")
        ));
        assertEquals(29, analogous.score());
    }

    @Test
    void colorScoring_complementaryAcceptableAndClashingOrThreeStrongsPenalized() {
        var complementary = service.scoreColorHarmony(List.of(
                item(1L, "Top", "Blue Tee", "T-shirt", "blue", "All", "Casual"),
                item(2L, "Bottom", "White Pants", "Pants", "white", "All", "Casual"),
                item(3L, "Shoes", "Orange Sneakers", "Sneakers", "orange", "All", "Casual")
        ));
        var clashing = service.scoreColorHarmony(List.of(
                item(4L, "Top", "Red Tee", "T-shirt", "red", "All", "Casual"),
                item(5L, "Bottom", "Pink Pants", "Pants", "pink", "All", "Casual"),
                item(6L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual")
        ));
        var threeStrongs = service.scoreColorHarmony(List.of(
                item(7L, "Top", "Red Tee", "T-shirt", "red", "All", "Casual"),
                item(8L, "Bottom", "Blue Pants", "Pants", "blue", "All", "Casual"),
                item(9L, "Shoes", "Yellow Sneakers", "Sneakers", "yellow", "All", "Casual")
        ));

        assertTrue(complementary.score() >= 22);
        assertTrue(clashing.score() <= 10, "Clashing pair should be heavily penalized");
        assertTrue(threeStrongs.score() <= 10, "3+ strong colors should be heavily penalized");
        assertTrue(complementary.score() > clashing.score());
    }

    // -------------------------------------------------------------------------
    // 2. Hard filter tests
    // -------------------------------------------------------------------------

    @Test
    void hardFilters_keepMatchingSeasonAndAllSeasonAndDropMismatches() {
        List<ClothingItem> items = List.of(
                item(1L, "Top", "Winter Knit", "Sweater", "beige", "Winter", "Casual"),
                item(2L, "Top", "All-Season Tee", "T-shirt", "white", "all-season", "Casual"),
                item(3L, "Top", "Summer Tank", "Tank", "white", "Summer", "Casual"),
                item(4L, "Bottom", "No Style Jeans", "Jeans", "navy", "All", null),
                item(5L, "Bottom", "Formal Suit Pants", "Trousers", "black", "Winter", "Formal")
        );

        List<ClothingItem> filtered = service.applyHardFilters(items, "casual", "Winter", Set.of());
        List<Long> keptIds = filtered.stream().map(ClothingItem::getId).toList();

        assertTrue(keptIds.contains(1L));
        assertTrue(keptIds.contains(2L));
        assertTrue(keptIds.contains(4L), "Items with no style/occasion should be kept");
        assertFalse(keptIds.contains(3L), "Summer item should be removed for Winter");
        assertFalse(keptIds.contains(5L), "Formal item should be removed for casual");
    }

    @Test
    void outerwearRule_respectsSeasonAndTemperatureBounds() {
        assertTrue(service.shouldIncludeOuterwear("autumn", null));
        assertTrue(service.shouldIncludeOuterwear("winter", null));
        assertTrue(service.shouldIncludeOuterwear("spring", 12.0));
        assertTrue(service.shouldIncludeOuterwear(null, 15.5));

        assertFalse(service.shouldIncludeOuterwear("summer", null));
        assertFalse(service.shouldIncludeOuterwear("summer", 10.0));
        assertFalse(service.shouldIncludeOuterwear("winter", 26.0));
        assertFalse(service.shouldIncludeOuterwear("spring", 20.0));
        assertFalse(service.shouldIncludeOuterwear(null, null));
    }

    @Test
    void generate_neverIncludesOuterwearInSummerOrHotWeather() {
        when(userRepo.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(savedOutfitRepo.findByUserIdOrderByIdDesc(user.getId())).thenReturn(List.of());
        when(clothingRepo.findByUserId(user.getId())).thenReturn(List.of(
                item(1L, "Top", "White Linen Shirt", "Shirt", "white", "All", "Casual"),
                item(2L, "Bottom", "Beige Shorts", "Shorts", "beige", "All", "Casual"),
                item(3L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual"),
                item(4L, "Outerwear", "Denim Jacket", "Jacket", "navy", "All", "Casual")
        ));

        List<OutfitResponse> summerLooks = service.generate(user.getEmail(), "casual", "Summer", null, null, null);
        assertFalse(summerLooks.isEmpty());
        for (OutfitResponse look : summerLooks) {
            assertTrue(look.items().stream().noneMatch(i -> "Outerwear".equalsIgnoreCase(i.category())));
        }

        List<OutfitResponse> hotLooks = service.generate(user.getEmail(), "casual", "Autumn", 28.0, null, null);
        assertFalse(hotLooks.isEmpty());
        for (OutfitResponse look : hotLooks) {
            assertTrue(look.items().stream().noneMatch(i -> "Outerwear".equalsIgnoreCase(i.category())));
        }
    }

    // -------------------------------------------------------------------------
    // 3. Empty-category & one-piece handling tests
    // -------------------------------------------------------------------------

    @Test
    void generate_returnsClearWarningWhenShoesMissingInsteadOfFailing() {
        when(userRepo.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(clothingRepo.findByUserId(user.getId())).thenReturn(List.of(
                item(1L, "Top", "White Tee", "T-shirt", "white", "All", "Casual"),
                item(2L, "Bottom", "Navy Jeans", "Jeans", "navy", "All", "Casual")
        ));

        List<OutfitResponse> result = service.generate(user.getEmail(), "casual", "Spring");
        assertEquals(1, result.size());
        assertTrue(result.get(0).items().isEmpty());
        assertTrue(result.get(0).warnings().contains("Add at least one pair of shoes"));
    }

    @Test
    void generate_allowsDressOrJumpsuitToReplaceTopAndBottom() {
        when(userRepo.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(savedOutfitRepo.findByUserIdOrderByIdDesc(user.getId())).thenReturn(List.of());
        when(clothingRepo.findByUserId(user.getId())).thenReturn(List.of(
                item(1L, "Dress", "Black Evening Dress", "Dress", "black", "All", "Elegant"),
                item(2L, "Shoes", "Beige Heels", "Heels", "beige", "All", "Elegant")
        ));

        List<OutfitResponse> result = service.generate(user.getEmail(), "party", null);
        assertFalse(result.isEmpty());
        assertEquals(2, result.get(0).items().size());
        assertTrue(result.get(0).warnings().contains("Only one pair of shoes available"));
    }

    // -------------------------------------------------------------------------
    // 4. Formality, pattern & freshness scoring tests
    // -------------------------------------------------------------------------

    @Test
    void formalityScoring_penalizesSportShoesWithFormalTrousers() {
        int cleanFormal = service.scoreFormalityMatch(List.of(
                item(1L, "Top", "White Dress Shirt", "Shirt", "white", "All", "Formal"),
                item(2L, "Bottom", "Black Trousers", "Trousers", "black", "All", "Formal"),
                item(3L, "Shoes", "Black Oxfords", "Oxfords", "black", "All", "Formal")
        ), "formal");

        int mixedJump = service.scoreFormalityMatch(List.of(
                item(4L, "Top", "White Dress Shirt", "Shirt", "white", "All", "Formal"),
                item(5L, "Bottom", "Black Trousers", "Trousers", "black", "All", "Formal"),
                item(6L, "Shoes", "Running Shoes", "Sneakers", "white", "All", "Sport")
        ), "formal");

        assertEquals(25, cleanFormal);
        assertTrue(mixedJump <= 10, "Big formality jump must be heavily penalized");
    }

    @Test
    void patternScoring_penalizesPatternedTopWithPatternedBottom() {
        int singlePattern = service.scorePatternRule(List.of(
                item(1L, "Top", "Striped Shirt", "Shirt", "white", "All", "Casual"),
                item(2L, "Bottom", "Navy Chinos", "Chinos", "navy", "All", "Casual"),
                item(3L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual")
        ));
        int doublePattern = service.scorePatternRule(List.of(
                item(4L, "Top", "Striped Shirt", "Shirt", "white", "All", "Casual"),
                item(5L, "Bottom", "Plaid Trousers", "Trousers", "gray", "All", "Casual"),
                item(6L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual")
        ));

        assertEquals(10, singlePattern);
        assertEquals(0, doublePattern);
    }

    @Test
    void freshnessScoring_rewardsUnusedItemsOverRecentlyUsed() {
        List<ClothingItem> outfit = List.of(
                item(10L, "Top", "White Tee", "T-shirt", "white", "All", "Casual"),
                item(11L, "Bottom", "Navy Jeans", "Jeans", "navy", "All", "Casual"),
                item(12L, "Shoes", "Black Sneakers", "Sneakers", "black", "All", "Casual")
        );

        int freshScore = service.scoreFreshness(outfit, Set.of(99L));
        int staleScore = service.scoreFreshness(outfit, Set.of(10L, 11L, 12L));

        assertEquals(5, freshScore);
        assertEquals(0, staleScore);
    }

    // -------------------------------------------------------------------------
    // 5. Variety, exclude signature & fallback (< 60) tests
    // -------------------------------------------------------------------------

    @Test
    void variety_multipleCallsDoNotAlwaysReturnTheSameFirstOutfitAndRespectExclude() {
        when(userRepo.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        when(savedOutfitRepo.findByUserIdOrderByIdDesc(user.getId())).thenReturn(List.of());

        List<ClothingItem> wardrobe = List.of(
                item(1L, "Top", "White Tee", "T-shirt", "white", "All", "Casual"),
                item(2L, "Top", "Gray Polo", "Polo", "gray", "All", "Casual"),
                item(3L, "Top", "Beige Henley", "Shirt", "beige", "All", "Casual"),
                item(4L, "Bottom", "Navy Jeans", "Jeans", "navy", "All", "Casual"),
                item(5L, "Bottom", "Black Chinos", "Chinos", "black", "All", "Casual"),
                item(6L, "Shoes", "White Sneakers", "Sneakers", "white", "All", "Casual"),
                item(7L, "Shoes", "Brown Loafers", "Loafers", "brown", "All", "Casual")
        );
        when(clothingRepo.findByUserId(user.getId())).thenReturn(wardrobe);

        Set<String> firstSignatures = new HashSet<>();
        for (int i = 0; i < 12; i++) {
            List<OutfitResponse> res = service.generate(user.getEmail(), "casual", null);
            assertFalse(res.isEmpty());
            assertTrue(res.get(0).score() >= 60);
            firstSignatures.add(res.get(0).signature());
        }
        assertTrue(firstSignatures.size() > 1, "Repeated calls should vary the top outfit");

        // Excluding the previous signature must not return it as the top result
        String toExclude = firstSignatures.iterator().next();
        List<OutfitResponse> afterExclude = service.generate(
                user.getEmail(), "casual", null, null, Set.of(toExclude), Set.of());
        assertNotEquals(toExclude, afterExclude.get(0).signature());
    }

    @Test
    void fallback_addsBestMatchWarningWhenNoOutfitReachesThreshold() {
        when(userRepo.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
        // Mark items as recently saved to reduce freshness too
        ClothingItem t = item(1L, "Top", "Striped Red Shirt", "Shirt", "red", "All", "Casual");
        ClothingItem b = item(2L, "Bottom", "Plaid Pink Pants", "Pants", "pink", "All", "Formal");
        ClothingItem s = item(3L, "Shoes", "Yellow Running Shoes", "Sneakers", "yellow", "All", "Sport");
        SavedOutfit recent = new SavedOutfit();
        recent.setItems(List.of(t, b, s));

        when(savedOutfitRepo.findByUserIdOrderByIdDesc(user.getId())).thenReturn(List.of(recent));
        when(clothingRepo.findByUserId(user.getId())).thenReturn(List.of(t, b, s));

        // Use "work" which allows casual & formal; let's make shoes casual-running so hard filter keeps all 3
        s.setStyle("Casual");
        List<OutfitResponse> res = service.generate(user.getEmail(), "work", "Winter");
        assertFalse(res.isEmpty());
        assertTrue(res.get(0).score() < OutfitGeneratorService.MIN_GOOD_SCORE);
        assertTrue(res.get(0).warnings().contains("Best match with your current wardrobe"));
    }

    @Test
    void candidateSampling_capsLargeWardrobeAtMaxCandidates() {
        List<ClothingItem> tops = new ArrayList<>();
        List<ClothingItem> bottoms = new ArrayList<>();
        List<ClothingItem> shoes = new ArrayList<>();
        long id = 1;
        for (int i = 0; i < 10; i++) tops.add(item(id++, "Top", "Top " + i, "Shirt", "white", "All", "Casual"));
        for (int i = 0; i < 10; i++) bottoms.add(item(id++, "Bottom", "Bottom " + i, "Jeans", "navy", "All", "Casual"));
        for (int i = 0; i < 5; i++) shoes.add(item(id++, "Shoes", "Shoes " + i, "Sneakers", "black", "All", "Casual"));

        var buckets = new OutfitGeneratorService.CategorizedItems(
                tops, bottoms, List.of(), shoes, List.of(), List.of());
        List<List<ClothingItem>> candidates = service.buildCandidates(buckets, false);

        assertEquals(OutfitGeneratorService.MAX_CANDIDATES, candidates.size());
    }

    // -------------------------------------------------------------------------
    // Helper
    // -------------------------------------------------------------------------

    private ClothingItem item(Long id, String categoryName, String name, String type,
                              String color, String season, String style) {
        Category cat = new Category();
        cat.setId(Math.abs(categoryName.hashCode()) % 100 + 1);
        cat.setName(categoryName);

        ClothingItem i = new ClothingItem();
        i.setId(id);
        i.setUser(user);
        i.setCategory(cat);
        i.setName(name);
        i.setType(type);
        i.setColor(color);
        i.setSeason(season);
        i.setStyle(style);
        i.setImagePath(id + ".jpg");
        return i;
    }
}
