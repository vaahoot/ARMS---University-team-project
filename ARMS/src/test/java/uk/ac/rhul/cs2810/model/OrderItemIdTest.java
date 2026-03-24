package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

/**
 * Tests for OrderItemId class.
 */
public class OrderItemIdTest {

  @Test
  public void constructorTest() {
    // Test 1
    OrderItemId id1 = new OrderItemId(6L, 7L, "test");

    assertEquals(6L, id1.getOrderId());
    assertEquals(7L, id1.getItemId());
    assertEquals("test", id1.getItemName());
  }

  @Test
  public void emptyConstructorTest() {
    // Test 1
    OrderItemId id1 = new OrderItemId();

    id1.setItemId(6L);
    id1.setOrderId(7L);
    id1.setItemName("another test");

    assertEquals(6L, id1.getItemId());
    assertEquals(7L, id1.getOrderId());
    assertEquals("another test", id1.getItemName());
  }

  @SuppressWarnings("unlikely-arg-type")
  @Test
  public void equalsTest() {
    // Test 3
    OrderItemId id1 = new OrderItemId(6L, 7L, "test");

    // check that itself is equal to itself
    assertTrue(id1.equals(id1));

    // check that two that have the same internal ids are the same
    OrderItemId id2 = new OrderItemId(6L, 7L, "test");
    assertTrue(id1.equals(id2));

    // check that two different id's will result in false
    OrderItemId id3 = new OrderItemId(5L, 8L, "test");
    assertFalse(id1.equals(id3));

    // check that it will return false if the thing being compared against is not an OrderItemId
    OrderItem test1 = new OrderItem();
    assertFalse(id1.equals(test1));

    // check that it will return false when the ids are empty in the other class
    OrderItemId id4 = new OrderItemId();
    assertFalse(id1.equals(id4));

    // check that it will be false, if orderId is false, itemId is true
    OrderItemId id5 = new OrderItemId(5L, 7L, "test");
    assertFalse(id1.equals(id5));

    // check that it will be false, if orderId is false, itemId is true
    OrderItemId id6 = new OrderItemId(6L, 8L, "test");
    assertFalse(id1.equals(id6));
  }

  @Test
  public void hashcodeTest() {
    // Test 4
    OrderItemId id1 = new OrderItemId(6L, 7L, "test");
    OrderItemId id2 = new OrderItemId(6L, 7L, "test");

    assertEquals(id1.hashCode(), id2.hashCode());
  }
}
