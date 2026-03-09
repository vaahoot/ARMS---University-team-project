package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Unit tests for DietaryTag.
 */
public class DietaryTagTest {

  @Test
  void emptyConstructorTest() {
    DietaryTag tag = new DietaryTag();

    tag.setId(1L);
    tag.setName("vegan");

    assertEquals(1L, tag.getId());
    assertEquals("vegan", tag.getName());
  }

  @Test
  void constructorTest() {
    DietaryTag tag = new DietaryTag(1L, "vegan");

    assertEquals(1L, tag.getId());
    assertEquals("vegan", tag.getName());
  }

  @Test
  void setterTests() {
    DietaryTag tag = new DietaryTag();
    tag.setId(2L);
    tag.setName("no gluten");

    assertEquals(2L, tag.getId());
    assertEquals("no gluten", tag.getName());
  }
}