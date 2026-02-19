package uk.ac.rhul.cs2810.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Allergen;
import uk.ac.rhul.cs2810.model.DietaryTag;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.AllergenRepository;
import uk.ac.rhul.cs2810.repository.DietaryTagRepository;


@RestController
@RequestMapping("/menuItem")
public class MenuItemController {

    private final MenuItemRepository itemRepo;
    private final AllergenRepository allergenRepo;
    private final DietaryTagRepository tagRepo;

    public MenuItemController(MenuItemRepository itemRepo, AllergenRepository allergenRepo, DietaryTagRepository tagRepo) {
        this.itemRepo = itemRepo;
        this.allergenRepo = allergenRepo;
        this.tagRepo = tagRepo;
    }

    @PutMapping("/{itemId}/addAllergen/{allergenId}")
    public MenuItem addAllergenToItem(@PathVariable Long itemId, @PathVariable Long allergenId) {
        MenuItem item = itemRepo.findById(itemId)
            .orElseThrow(() -> new RuntimeException("Item not found"));

        Allergen allergen = allergenRepo.findById(allergenId)
            .orElseThrow(() -> new RuntimeException("Allergen not found"));

        item.addAllergen(allergen);
        return itemRepo.save(item);
    }

    @PutMapping("/{itemId}/addDietaryTag/{tagId}")
    public MenuItem addDietaryTagToItem(@PathVariable Long itemId, @PathVariable Long tagId) {
        MenuItem item = itemRepo.findById(itemId)
            .orElseThrow(() -> new RuntimeException("Item not found"));

        DietaryTag tag = tagRepo.findById(tagId)
            .orElseThrow(() -> new RuntimeException("Dietary Tag not found"));

        item.addDietaryTag(tag);
        return itemRepo.save(item);
    }
}
