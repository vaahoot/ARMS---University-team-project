package uk.ac.rhul.cs2810.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Allergen;
import uk.ac.rhul.cs2810.model.DietaryTag;
import uk.ac.rhul.cs2810.model.Ingredient;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.repository.AllergenRepository;
import uk.ac.rhul.cs2810.repository.DietaryTagRepository;
import uk.ac.rhul.cs2810.repository.IngredientRepository;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;

/**
 * Controller for /menuItem endpoint to add allergens and dietaryTags.
 */
@RestController
@RequestMapping("/menuItem")
public class MenuItemController {

  private final MenuItemRepository itemRepo;
  private final OrderRepository orderRepo;
  private final IngredientRepository ingredientRepo;
  private final AllergenRepository allergenRepo;
  private final DietaryTagRepository tagRepo;

  /**
   * Constructor for the controller.
   *
   * @param itemRepo item repository
   * @param allergenRepo allergen repository
   * @param ingredientRepo ingredient repository
   * @param tagRepo dietary tag repository
   */
  public MenuItemController(MenuItemRepository itemRepo, AllergenRepository allergenRepo,
      DietaryTagRepository tagRepo, IngredientRepository ingredientRepo,
      OrderRepository orderRepo) {
    this.itemRepo = itemRepo;
    this.allergenRepo = allergenRepo;
    this.tagRepo = tagRepo;
    this.ingredientRepo = ingredientRepo;
    this.orderRepo = orderRepo;
  }

  /**
   * Endpoint to retrieve all menu items.
   *
   * @return list of all MenuItems
   */
  @GetMapping("/all")
  public List<MenuItem> getAllMenuItems() {
    List<MenuItem> items = new ArrayList<>();
    itemRepo.findAll().forEach(items::add);
    return items;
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
   * Endpoint to create a new menu item.
   *
   * @param item the new MenuItem to create
   * @return the saved MenuItem
   */
  @PostMapping("/create")
  public ResponseEntity<MenuItem> createMenuItem(@RequestBody MenuItem item) {
    item.setId(null); // ensure no id conflict
    return ResponseEntity.ok(itemRepo.save(item));
  }

  /**
   * Endpoint to update an existing menu item.
   *
   * @param itemId item to update
   * @param updated the updated MenuItem data
   * @return the updated MenuItem
   */
  @PutMapping("/{itemId}/update")
  public ResponseEntity<MenuItem> updateMenuItem(@PathVariable Long itemId,
      @RequestBody MenuItem updated) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));
    item.setName(updated.getName());
    item.setCategory(updated.getCategory());
    item.setPrice(updated.getPrice());
    item.setCost(updated.getCost());
    item.setCalories(updated.getCalories());
    item.setPrepTime(updated.getPrepTime());
    item.setAvailable(updated.isAvailable());
    return ResponseEntity.ok(itemRepo.save(item));
  }

  /**
   * Endpoint to delete a menu item.
   *
   * @param itemId item to delete
   * @return 204 No Content on success
   */
  @DeleteMapping("/{itemId}/delete")
  public ResponseEntity<Void> deleteMenuItem(@PathVariable Long itemId) {
    itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));
    itemRepo.deleteById(itemId);
    return ResponseEntity.noContent().build();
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

  /**
   * Endpoint to add an ingredient to a menuitem.
   *
   * @param itemId of the menuitem
   * @param ingredientId id of the ingredient
   * @param quantity int value of how many ingredients to add
   * @return MenuItem containing the new ingredient
   */
  @PutMapping("/{itemId}/addIngredient/{ingredientId}/{quantity}")
  public MenuItem addIngredientToItem(@PathVariable Long itemId, @PathVariable Long ingredientId,
      @PathVariable int quantity) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));

    Ingredient ingredient = ingredientRepo.findById(ingredientId)
        .orElseThrow(() -> new RuntimeException("Ingredient not found"));

    item.addIngredient(ingredient, quantity);

    return itemRepo.save(item);
  }

  /**
   * Endpoint to alter the quantity of an ingredient.
   *
   * @param itemId the menuitem id
   * @param ingredientId the ingredients id
   * @param quantity of which we alter the ingredient count by
   * @return MenuItem repo with updated quantity value
   */
  @PutMapping("/{itemId}/alterQuantity/{ingredientId}/{quantity}")
  public MenuItem alterIngredientQuantity(@PathVariable Long itemId,
      @PathVariable Long ingredientId, @PathVariable int quantity) {
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("Item not found"));
    Ingredient ingredient = ingredientRepo.findById(ingredientId)
        .orElseThrow(() -> new RuntimeException("Ingredient not found"));

    for (Ingredient ingredientToFind : item.getIngredients()) {
      if (ingredientToFind.equals(ingredient)) {
        ingredient.setQuantity(ingredient.getQuantity() + quantity);
      }
    }
    return itemRepo.save(item);
  }

}
