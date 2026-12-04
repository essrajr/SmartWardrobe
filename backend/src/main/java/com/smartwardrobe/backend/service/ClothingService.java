package com.smartwardrobe.backend.service;

import com.smartwardrobe.backend.dto.ClothingForm;
import com.smartwardrobe.backend.dto.ClothingResponse;
import com.smartwardrobe.backend.entity.Category;
import com.smartwardrobe.backend.entity.ClothingItem;
import com.smartwardrobe.backend.entity.User;
import com.smartwardrobe.backend.repository.CategoryRepository;
import com.smartwardrobe.backend.repository.ClothingItemRepository;
import com.smartwardrobe.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;

@Service
public class ClothingService {

    private final ClothingItemRepository clothingRepo;
    private final CategoryRepository categoryRepo;
    private final UserRepository userRepo;
    private final FileStorageService storage;

    public ClothingService(ClothingItemRepository clothingRepo,
                           CategoryRepository categoryRepo,
                           UserRepository userRepo,
                           FileStorageService storage) {
        this.clothingRepo = clothingRepo;
        this.categoryRepo = categoryRepo;
        this.userRepo = userRepo;
        this.storage = storage;
    }

    // L'utilisateur vient du token (jamais d'une valeur envoyée par le client)
    private User currentUser(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private ClothingItem findOwned(Long id, User user) {
        return clothingRepo.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Item not found"));
    }

    private Category findCategory(Integer id) {
        return categoryRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown category"));
    }

    // Filtre vide = pas de filtre
    private boolean matches(String filter, String value) {
        return filter == null || filter.isBlank() || filter.equalsIgnoreCase(value);
    }

    // Recherche texte sur le nom ou le type
    private boolean matchesSearch(String q, ClothingItem item) {
        if (q == null || q.isBlank()) {
            return true;
        }
        String term = q.trim().toLowerCase();
        boolean inName = item.getName() != null && item.getName().toLowerCase().contains(term);
        boolean inType = item.getType() != null && item.getType().toLowerCase().contains(term);
        return inName || inType;
    }

    @Transactional(readOnly = true)
    public List<ClothingResponse> list(String email, String q, String category, String color,
                                       String season, String style) {
        User user = currentUser(email);
        return clothingRepo.findByUserId(user.getId()).stream()
                .filter(i -> matchesSearch(q, i))
                .filter(i -> matches(category, i.getCategory().getName()))
                .filter(i -> matches(color, i.getColor()))
                .filter(i -> matches(season, i.getSeason()))
                .filter(i -> matches(style, i.getStyle()))
                .sorted(Comparator.comparing(ClothingItem::getId).reversed())
                .map(ClothingResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ClothingResponse get(String email, Long id) {
        return ClothingResponse.from(findOwned(id, currentUser(email)));
    }

    @Transactional
    public ClothingResponse add(String email, ClothingForm form, MultipartFile image) {
        User user = currentUser(email);
        Category category = findCategory(form.categoryId());
        String fileName = storage.save(image);

        ClothingItem item = new ClothingItem();
        item.setUser(user);
        item.setCategory(category);
        item.setName(form.name());
        item.setType(form.type());
        item.setColor(form.color());
        item.setSeason(form.season());
        item.setStyle(form.style());
        item.setImagePath(fileName);
        return ClothingResponse.from(clothingRepo.save(item));
    }

    @Transactional
    public ClothingResponse update(String email, Long id, ClothingForm form, MultipartFile image) {
        User user = currentUser(email);
        ClothingItem item = findOwned(id, user);

        item.setCategory(findCategory(form.categoryId()));
        item.setName(form.name());
        item.setType(form.type());
        item.setColor(form.color());
        item.setSeason(form.season());
        item.setStyle(form.style());

        // Nouvelle image facultative : sans elle, on garde l'ancienne
        if (image != null && !image.isEmpty()) {
            String oldFile = item.getImagePath();
            item.setImagePath(storage.save(image));
            storage.delete(oldFile);
        }
        return ClothingResponse.from(clothingRepo.save(item));
    }

    @Transactional
    public void delete(String email, Long id) {
        ClothingItem item = findOwned(id, currentUser(email));
        String fileName = item.getImagePath();
        clothingRepo.delete(item);
        storage.delete(fileName);
    }
}