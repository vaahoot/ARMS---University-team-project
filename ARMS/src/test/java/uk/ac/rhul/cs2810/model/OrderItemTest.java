package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Tester class for OrderItem.
 */
public class OrderItemTest {
  private Order order1;
  private MenuItem menuItem1;

  @BeforeEach
  void setUp() {
    order1 = new Order();
    menuItem1 = new MenuItem(1L, "HUGE burger", "main", 9999, 10.99, 1);
  }

  @Test
  public void constructorTest() {
    // Test 1
    OrderItem orderItem1 = new OrderItem(order1, menuItem1, 5);

    assertEquals(5, orderItem1.getQuantity());
    assertEquals(menuItem1, orderItem1.getItem());
    assertEquals(order1, orderItem1.getOrder());
  }

  @Test
  public void emptyConstructorTest() {
    // Test 2
    OrderItem orderItem1 = new OrderItem();

    orderItem1.setQuantity(6);
    orderItem1.setItem(menuItem1);
    orderItem1.setOrder(order1);
    orderItem1.setNotes("this is a test");

    assertEquals(6, orderItem1.getQuantity());
    assertEquals(menuItem1, orderItem1.getItem());
    assertEquals(order1, orderItem1.getOrder());
    assertEquals("this is a test", orderItem1.getNotes());
  }

  @Test
  public void idTest() {
    // Test 3
    OrderItem orderItem1 = new OrderItem();
    OrderItemId id = new OrderItemId(1L, 1L, "test");

    orderItem1.setId(id);

    assertEquals(id, orderItem1.getId());
  }
}
