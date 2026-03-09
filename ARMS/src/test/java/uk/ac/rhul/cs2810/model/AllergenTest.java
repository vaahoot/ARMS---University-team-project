package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for Allergen.
 */
public class AllergenTest {

  @Test
  void emptyConstructorTest() {
    Allergen allergen = new Allergen();

    allergen.setId(1L);
    allergen.setName("wheat");

    assertEquals(1L, allergen.getId());
    assertEquals("wheat", allergen.getName());
  }

  @Test
  void constructorTest() {
    Allergen allergen = new Allergen(1L, "wheat");

    assertEquals(1L, allergen.getId());
    assertEquals("wheat", allergen.getName());
  }

  @Test
  void setterTests() {
    Allergen allergen = new Allergen();
    allergen.setId(2L);
    allergen.setName("milk");

    assertEquals(2L, allergen.getId());
    assertEquals("milk", allergen.getName());
  }
}