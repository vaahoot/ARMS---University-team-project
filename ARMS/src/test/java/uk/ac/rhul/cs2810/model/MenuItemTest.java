package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.BeforeEach;

/**
 * Unit tests for MenuItem.
 */
public class MenuItemTest {
  private MenuItem item;
  private Allergen allergen;
  private DietaryTag tag;

  @BeforeEach
  void setUp() {
    item = new MenuItem(1l, // ID
        "Soup", // Name
        "Main", // Category
        1000, // Calories
        10.99, // Price
        3.99, // Cost
        20 // Preparation Time in minutes
    );

    allergen = new Allergen(1l, "wheat");
    tag = new DietaryTag(1l, "no gluten");
  }

  @Test
  void initTest() {
    assertEquals(1, item.getId());
    assertEquals("Soup", item.getName());
    assertEquals("Main", item.getCategory());
    assertEquals(1000, item.getCalories());
    assertEquals(10.99, item.getPrice());
    assertEquals(3.99, item.getCost());
    assertEquals(20, item.getPrepTime());

    assertEquals("wheat", allergen.getName());
    assertEquals("no gluten", tag.getName());

    assertEquals(true, item.isAvailable());
  }

  // Need Ingredients table to exist.
  // @Test
  // void addIngredientTest() {
  // String ingredient1 = "Potatos";
  // String ingredient2 = "Onions";

  // item.addIngredient(ingredient1);
  // item.addIngredient(ingredient2);

  // assertEquals(2, item.getIngredients().size());
  // }

  @Test
  void addAllergenTest() {
    item.addAllergen(allergen);

    assertEquals(1, item.getAllergens().size());
  }

  @Test
  void nutritionalInfoTest() {
    // item.addIngredient(ingredient);
    item.addAllergen(allergen);
    item.addDietaryTag(tag);

    String expected = "Calories: 1000\n" + "Allergens: wheat\n" + "Dietary Tags: no gluten";

    assertEquals(expected, item.getNutritionalInfo());
  }


  @Test
  void emptyConstructorTest() {
    MenuItem empty = new MenuItem();

    assertEquals(0, empty.getAllergens().size());
    assertEquals(0, empty.getDietaryTags().size());
  }


  @Test
  void getNutritionalInfoOnlyCalories() {
    assertEquals("Calories: 1000\n", item.getNutritionalInfo());
  }

  @Test
  void getNutritionalInfoAllergensOnly() {
    item.addAllergen(allergen);

    String expected = "Calories: 1000\nAllergens: wheat\n";

    assertEquals(expected, item.getNutritionalInfo());
  }

  @Test
  void nutritionalInfoMultiAllergens() {
    item.addAllergen(new Allergen(1L, "wheat"));
    item.addAllergen(new Allergen(2L, "milk"));

    String expected = "Calories: 1000\nAllergens: wheat, milk\n";

    assertEquals(expected, item.getNutritionalInfo());
  }

  @Test
  void nutritionalInfoMultiDietaryTags() {
    item.addDietaryTag(new DietaryTag(1L, "no gluten"));
    item.addDietaryTag(new DietaryTag(2L, "vegan"));

    String expected = "Calories: 1000\nDietary Tags: no gluten, vegan";

    assertEquals(expected, item.getNutritionalInfo());
  }

  @Test
  void settersAndGettersTest() {
    MenuItem testItem = new MenuItem();

    testItem.setId(67L);
    testItem.setName("Bread sticks");
    testItem.setCategory("Side");
    testItem.setCalories(9999);
    testItem.setPrice(799.00);
    testItem.setCost(50);
    testItem.setAvailable(false);
    testItem.setPrepTime(100);

    assertEquals(67L, testItem.getId());
    assertEquals("Bread sticks", testItem.getName());
    assertEquals("Side", testItem.getCategory());
    assertEquals(9999, testItem.getCalories());
    assertEquals(799.00, testItem.getPrice());
    assertEquals(50, testItem.getCost());
    assertEquals(false, testItem.isAvailable());
    assertEquals(100, testItem.getPrepTime());
  }

  @Test
  void ingredientsTest() {
    MenuItem testItem = new MenuItem();

    Ingredient ingredient = new Ingredient(1L, "beans", "unit", 10, 1.20d, 20.0f, false, true);

    testItem.addIngredient(ingredient, 1);
    assertEquals((ingredient), testItem.getIngredients().get(0));

    testItem.addIngredient(ingredient, 2);
    assertEquals(3, testItem.getIngredients().get(0).getQuantity());

    testItem.setIngredients(null);
    assertEquals(null, testItem.getIngredients());
  }
}
