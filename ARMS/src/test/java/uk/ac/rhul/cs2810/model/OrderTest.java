package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tester class for the Order class.
 */
public class OrderTest {

  @Test
  public void constructorTest() {
    Order testOrder = new Order(2, null);

    // Test 1 : basic constructor functionality
    assertEquals(2, testOrder.getNumber());
    assertEquals(null, testOrder.getItems());

    // Test 2 : testing the set method.
    testOrder.setStatus(OrderStatus.CANCELLED);
    assertEquals(OrderStatus.CANCELLED, testOrder.getStatus());
    Table testTable = new Table(1);
    testOrder.setNumber(5);
    testOrder.setTable(testTable);
    assertEquals(5, testOrder.getNumber());
    assertEquals(testTable, testOrder.getTable());
  }

  @Test
  public void addRemoveItemsTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem("HUGE burger", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem("Test", 10, 1.40, 2);
    OrderItem orderItem1 = new OrderItem(menuItem1, 2);
    OrderItem orderItem2 = new OrderItem(menuItem2, 1);

    // TEST 1 : empty item list
    assertEquals(0, testOrder.getItems().size());

    testOrder.addItem(menuItem1, 2);
    testOrder.addItem(menuItem2, 1);

    // TEST 2: adding items work
    assertEquals(2, testOrder.getItems().size());

    // TEST 3 : removing items funcitonality
    testOrder.removeItem(menuItem2, 1);
    assertEquals(1, testOrder.getItems().size());

  }

  @Test
  public void calculateTotalTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem("HUGE burger", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem("Test", 10, 1.40, 2);
    OrderItem orderItem1 = new OrderItem(menuItem1, 2);
    OrderItem orderItem2 = new OrderItem(menuItem2, 1);

    testOrder.addItem(menuItem1, 1);
    testOrder.addItem(menuItem1, 1);

    assertEquals(12.39, testOrder.calculateTotal());

  }

  @Test
  public void sendOrderTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    // CANT DO TILL WAITERSTAFF DONE
  }
}
