package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tester class for OrderItem.
 */
public class OrderItemTest {

  @Test
  public void constructorTest() {
    Order order = new Order();
    OrderItem emptyOrder = new OrderItem();
    MenuItem menuItem1 = new MenuItem(1l, "HUGE burger", "main", 9999, 10.99, 1);
    emptyOrder.setItem(menuItem1);

    // TEST 1 : checkin that setting items correctly functions.
    assertEquals(menuItem1, emptyOrder.getItem());

    emptyOrder.setQuantity(3);
    // TEST 2 : checkinh setquantity works correctly.
    assertEquals(3, emptyOrder.getQuantity());

    OrderItem filledOrder = new OrderItem(order, menuItem1, 5);
    // TEST 3 : a constructor with parameters works properly.
    assertEquals(5, filledOrder.getQuantity());
    assertEquals(menuItem1, filledOrder.getItem());
  }

}
