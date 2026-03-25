package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for Ingredients.
 */
public class IngredientsTest {

  @Test
  void constructorTest() {
    Ingredient ingredient = new Ingredient(1L, "test", "unit", 20, 2.20d, 50.0f, true, false);

    assertEquals(1L, ingredient.getId());
    assertEquals("test", ingredient.getName());
    assertEquals("unit", ingredient.getUnit());
    assertEquals(20, ingredient.getQuantity());
    assertEquals(50.0f, ingredient.getStockQuantity());
    assertEquals(true, ingredient.getIsAllergen());
    assertEquals(2.20d, ingredient.getPricePerUnit());
    assertEquals(false, ingredient.getIsEditable());

  }

  @Test
  void emptyConstuctorTest() {
    Ingredient ingredient2 = new Ingredient();

    ingredient2.setId(1L);
    ingredient2.setName("test");
    ingredient2.setUnit("unit");
    ingredient2.setQuantity(20);
    ingredient2.setStockQuantity(50.0f);
    ingredient2.setIsAllergen(true);
    ingredient2.setPricePerUnit(1.20d);
    ingredient2.setIsEditable(true);

    assertEquals(1L, ingredient2.getId());
    assertEquals("test", ingredient2.getName());
    assertEquals("unit", ingredient2.getUnit());
    assertEquals(20, ingredient2.getQuantity());
    assertEquals(50.0f, ingredient2.getStockQuantity());
    assertEquals(true, ingredient2.getIsAllergen());
    assertEquals(1.20d, ingredient2.getPricePerUnit());
    assertEquals(true, ingredient2.getIsEditable());
  }
}
