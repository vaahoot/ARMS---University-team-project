package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.BeforeEach;

/**
 * Unit tests for MenuItem.
*/
public class MenuItemTest {
  private MenuItem item;

  @BeforeEach
  void setUp() {
    item = new MenuItem(
        1l,          // ID
        "Soup",     // Name
        "Main",     // Category
        1000,       // Calories
        10.99,      // Price
        20          // Preparation Time in minutes
    );
  }

  @Test
  void initTest() {
    assertEquals(1, item.getId());
    assertEquals("Soup", item.getName());
    assertEquals("Main", item.getCategory());
    assertEquals(1000, item.getCalories());
    assertEquals(10.99, item.getPrice());
    assertEquals(20, item.getPrepTime());
  }

  @Test
  void addIngredientTest() {
    String ingredient1 = "Potatos";
    String ingredient2 = "Onions";

    item.addIngredient(ingredient1);
    item.addIngredient(ingredient2);

    assertEquals(2, item.getIngredients().size());
  }

  @Test
  void addAllergenTest() {
    String allergen1 = "Wheat";
    String allergen2 = "Milk";

    item.addAllergen(allergen1);
    item.addAllergen(allergen2);

    assertEquals(2, item.getAllergens().size());
  }

  @Test
  void nutritionalInfoTest() {
    String allergen1 = "allergen1";
    String allergen2 = "allergen2";

    String ingredient1 = "ingredient1";
    String ingredient2 = "ingredient2";

    String tag1 = "tag1";
    String tag2 = "tag2";

    item.addIngredient(ingredient1);
    item.addIngredient(ingredient2);
    item.addAllergen(allergen1);
    item.addAllergen(allergen2);
    item.addDietaryTag(tag1);
    item.addDietaryTag(tag2);

    String expected = "Calories: 1000\n" +
                      "Allergens: allergen1, allergen2\n" +
                      "Ingredients: ingredient1, ingredient2\n" +
                      "Dietary Tags: tag1, tag2";

    assertEquals(expected, item.getNutritionalInfo());
  }
}
