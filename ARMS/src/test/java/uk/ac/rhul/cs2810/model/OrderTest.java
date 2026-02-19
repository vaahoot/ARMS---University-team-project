package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;

/**
 * Tester class for the Order class.
 */
public class OrderTest {

  @Test
  public void constructorTest() {
    Order testOrder = new Order(2, null);

    // Test 1 : basic constructor functionality
    assertEquals(2, testOrder.getId());
    assertEquals(0, testOrder.getItems().size());

    // Test 2 : testing the set method.
    testOrder.setStatus(OrderStatus.CANCELLED);
    assertEquals(OrderStatus.CANCELLED, testOrder.getStatus());
    Table testTable = new Table(1);
    testOrder.setId(5);
    testOrder.setTable(testTable);
    assertEquals(5, testOrder.getId());
    assertEquals(testTable, testOrder.getTable());
  }

  @Test
  public void addRemoveItemsTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem("HUGE burger", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem("Test", 10, 1.40, 2);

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

    testOrder.addItem(menuItem1, 1);
    testOrder.addItem(menuItem2, 1);

    // TEST 1 : 2 different items in list
    assertEquals(12.39, testOrder.calculateTotal(), 0.01f);

    testOrder.removeItem(menuItem1, 1);
    testOrder.removeItem(menuItem2, 1);

    testOrder.addItem(menuItem1, 3);

    // TEST 2 : quantities test
    assertEquals(32.97, testOrder.calculateTotal(), 0.01f);

  }

  @Test
  public void exceptionAndEdgeCaseTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem = new MenuItem("Small Chips", 100, 2.50, 3);

    // TEST 1 : Adding 0 or negative quantity should not add to the list
    testOrder.addItem(menuItem, 0);
    testOrder.addItem(menuItem, -5);
    assertEquals(0, testOrder.getItems().size(), "Order list should remain empty for invalid quantities.");

    // TEST 2 : Removing an item that isn't in the order

    testOrder.removeItem(menuItem, 1);
    assertEquals(0, testOrder.getItems().size());
  }

  @Test
  public void quantityUpdateTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem = new MenuItem("Cola", 50, 1.50, 4);

    // TEST 1 : Increasing quantity of an existing item
    testOrder.addItem(menuItem, 2);
    testOrder.addItem(menuItem, 3);
    assertEquals(1, testOrder.getItems().size());
 

    // TEST 2 : Decreasing quantity via removeItem
    testOrder.removeItem(menuItem, 2);
    assertEquals(1, testOrder.getItems().size()); // Item should still exist (quantity 3)

    // TEST 3 : Removing more than the current quantity should remove the item entirely
    testOrder.removeItem(menuItem, 10);
    assertEquals(0, testOrder.getItems().size());
  }

  @Test
  public void orderTimeTest() {
    Table testTable = new Table(1);
    Order testOrder = new Order(2, testTable);
    
    // TEST 1 : Initial state check
    // This ensures the orderTime starts as null before being set
    assertEquals(null, testOrder.getOrderTime());

    // TEST 2 : Setting and getting a specific time
    LocalDateTime now = LocalDateTime.now();
    testOrder.setOrderTime(now);
    assertEquals(now, testOrder.getOrderTime());
    
    // TEST 3 : Overwriting with a new time
    LocalDateTime later = now.plusHours(1);
    testOrder.setOrderTime(later);
    assertEquals(later, testOrder.getOrderTime());
  }

  @Test
  public void sendOrderTest() {
    // IMPORT WHEN WAITERSTAFF EXISTS
    /*
     * Table testTable = new Table(1); Order testOrder = new Order(2, testTable); MenuItem menuItem1
     * = new MenuItem("HUGE burger", 9999, 10.99, 1);
     * 
     * Waiter waiter = new Waiter(); testOrder.addItem(menuItem1, 2);
     * 
     * testOrder.submitOrder(); assertEquals(1, waiter.getReadyOrders().size());
     */
  }
}
