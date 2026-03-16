package uk.ac.rhul.cs2810.controller;

import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Allergen;
import uk.ac.rhul.cs2810.model.DietaryTag;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.repository.AllergenRepository;
import uk.ac.rhul.cs2810.repository.DietaryTagRepository;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;

/**
 * Controller for /menuItem endpoint to add allergens and dietaryTags.
 */
@RestController
@RequestMapping("/menuItem")
public class MenuItemController {

  private final MenuItemRepository itemRepo;
  private final AllergenRepository allergenRepo;
  private final DietaryTagRepository tagRepo;

  /**
   * Constructor for the controller.
   *
   * @param itemRepo item repository
   * @param allergenRepo allergen repository
   * @param tagRepo dietary tag repository
   */
  public MenuItemController(MenuItemRepository itemRepo, AllergenRepository allergenRepo,
      DietaryTagRepository tagRepo) {
    this.itemRepo = itemRepo;
    this.allergenRepo = allergenRepo;
    this.tagRepo = tagRepo;
  }

  /**
   * Endpoint to add an allergen.
   *
   * @param itemId item to add an allergen to
   * @param allergenId allergen to be added
   */
  @PutMapping("/{itemId}/addAllergen/{allergenId}")
  public MenuItem addAllergenToItem(@PathVariable Long itemId, @PathVariable Long allergenId) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));

    Allergen allergen = allergenRepo.findById(allergenId)
        .orElseThrow(() -> new RuntimeException("Allergen not found"));

    item.addAllergen(allergen);
    return itemRepo.save(item);
  }

  /**
   * Endpoint to add a dietary tag.
   *
   * @param itemId item to add a tag to
   * @param tagId tag to be added
   */
  @PutMapping("/{itemId}/addDietaryTag/{tagId}")
  public MenuItem addDietaryTagToItem(@PathVariable Long itemId, @PathVariable Long tagId) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));

    DietaryTag tag =
        tagRepo.findById(tagId).orElseThrow(() -> new RuntimeException("Dietary Tag not found"));

    item.addDietaryTag(tag);
    return itemRepo.save(item);
  }

  /**
   * Endpoint to retrieve a menuitem.
   *
   * @param itemId item to retrieve
   * @return menuItem which corresponds to id
   */
  @GetMapping("/{itemId}")
  public MenuItem getMenuItem(@PathVariable Long itemId) {
    return itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));
  }

  /**
   * Endpoint to retrieve nutritional info of MenuItem.
   *
   * @param itemId of menuitem to fetch info from
   * @return NutritionalInfo of item
   */
  @GetMapping("/{itemId}/nutrition")
  public String getNutritionalInfo(@PathVariable Long itemId) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));

    String allergens = item.getAllergens().isEmpty() ? "None"
        : item.getAllergens().stream().map(Allergen::getName).collect(Collectors.joining(", "));

    String dietaryTags = item.getDietaryTags().isEmpty() ? "None"
        : item.getDietaryTags().stream().map(DietaryTag::getName).collect(Collectors.joining(", "));

    return "Calories: " + item.getCalories() + "\nAllergens: " + allergens + "\nDietary Tags: "
        + dietaryTags;
  }
}
