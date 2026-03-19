package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

/**
 * Tests for BasketItem.
 */
public class BasketItemTest {

  @Test
  public void constructorTest() {
    // Test 1
    BasketItem basket1 = new BasketItem(1L, "test", 5.00, 5);

    assertEquals(1L, basket1.getId());
    assertEquals("test", basket1.getName());
    assertEquals(5.00, basket1.getPrice());
    assertEquals(5, basket1.getQuantity());
  }

  @Test
  public void emptyConstructorTest() {
    // Test 2
    BasketItem basket1 = new BasketItem();

    basket1.setId(1L);
    basket1.setName("test");
    basket1.setPrice(5.00);
    basket1.setQuantity(5);

    assertEquals(1L, basket1.getId());
    assertEquals("test", basket1.getName());
    assertEquals(5.00, basket1.getPrice());
    assertEquals(5, basket1.getQuantity());
  }
}
