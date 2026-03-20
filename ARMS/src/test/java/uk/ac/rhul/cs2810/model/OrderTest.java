package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;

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
    RestaurantTable testTable = new RestaurantTable(1, null);
    testOrder.setId(5);
    testOrder.setTable(testTable);
    assertEquals(5, testOrder.getId());
    assertEquals(testTable, testOrder.getTable());

    testOrder.setItems(null);
    assertEquals(null, testOrder.getItems());

    // Test 3 : empty constructor test
    Order emptyOrder = new Order();
    assertEquals(0, emptyOrder.getItems().size());

    Customer testCustomer = new Customer();
    emptyOrder.setCustomer(testCustomer);
    assertEquals(testCustomer, emptyOrder.getCustomer());

    emptyOrder.setIsPaid(true);
    assertEquals(true, emptyOrder.getIsPaid());
  }

  @Test
  public void addRemoveItemsTest() throws NoMenuItemAvailable {
    RestaurantTable testTable = new RestaurantTable(1, null);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem(1L, "HUGE burger", "main", 9999, 10.99, 1);

    // TEST 1 : empty item list
    assertEquals(0, testOrder.getItems().size());

    testOrder.addItem(menuItem1, 2);

    // TEST 2 : adding order item changes orderitems pointer correctly to original order
    assertEquals(testOrder, testOrder.getItems().get(0).getOrder());

    MenuItem menuItem2 = new MenuItem(2L, "Test", "side", 10, 1.40, 2);

    testOrder.addItem(menuItem2, 1);

    // TEST 3: adding items work
    assertEquals(2, testOrder.getItems().size());


    // TEST 4 : removing items functionality
    testOrder.removeItem(menuItem2, 1);
    assertEquals(1, testOrder.getItems().size());
  }

  @Test
  public void calculateTotalTest() throws NoMenuItemAvailable {
    RestaurantTable testTable = new RestaurantTable(1, null);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem(1l, "HUGE burger", "main", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem(2l, "Test", "side", 10, 1.40, 2);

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
  public void sendOrderTest() throws NoMenuItemAvailable {
    Waiter waiter = new Waiter();
    RestaurantTable testTable = new RestaurantTable(1, waiter);
    testTable.setWaiter(waiter);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem(1l, "HUGE burger", "main", 9999, 10.99, 1);

    testOrder.addItem(menuItem1, 2);

    testOrder.submitOrder();
    assertEquals(1, waiter.getReadyOrders().size());
  }

  // Added tests
  @Test
  void addNullItemThrowsTest() {
    Order order = new Order(1, null);

    assertThrows(NoMenuItemAvailable.class, () -> order.addItem(null, 1));
  }

  @Test
  void itemWithNoQuantity() throws NoMenuItemAvailable {
    Order order = new Order(1, null);
    MenuItem item = new MenuItem(1L, "HUMUNGOUS MEGA ULTRA BURGER", "Main", 9999999, 1.90, 30);

    order.addItem(item, 0);

    assertEquals(0, order.getItems().size());
  }

  @Test
  void increaseAndDecreaseQuantityTest() throws NoMenuItemAvailable {
    Order order = new Order(1, null);
    MenuItem item = new MenuItem(1L, "Slop", "Main", 1, 5.99, 10);

    // Increases the quantity
    order.addItem(item, 2);
    order.addItem(item, 3);

    assertEquals(1, order.getItems().size());
    assertEquals(5, order.getItems().get(0).getQuantity());

    // decreases the quantity
    order.removeItem(item, 2);

    assertEquals(1, order.getItems().size());
    assertEquals(3, order.getItems().get(0).getQuantity());
  }
  
  @Test
  void removeMissingItemThrowsTest() {
    Order order = new Order(1, null);
    MenuItem item = new MenuItem(1L, "Soup", "Main", 100, 5.99, 10);

    assertThrows(NoMenuItemAvailable.class, () -> order.removeItem(item, 1));
  }
  
  @Test
  void removeNullItemThrowsTest() {
    Order order = new Order(1, null);

    assertThrows(NoMenuItemAvailable.class, () -> order.removeItem(null, 1));
  }
  
  @Test
  void submitOrderSetsStatusAndTimeTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    table.setWaiter(waiter);

    Order order = new Order(1, table);
    order.setStatus(OrderStatus.CANCELLED);

    order.submitOrder();

    assertEquals(OrderStatus.PENDING, order.getStatus());
    assertEquals(1, waiter.getReadyOrders().size());
    assertEquals(order, waiter.getReadyOrders().get(0));
    assertNotNull(order.getOrderTime());
  }
  
  @Test
  void setOrderTimeTest() {
    Order order = new Order();
    LocalDateTime time = LocalDateTime.of(2026, 3, 9, 12, 0);

    order.setOrderTime(time);

    assertEquals(time, order.getOrderTime());
  }

  @Test
  void delieveredAtTest() {
    Order order = new Order();
    LocalDateTime time = LocalDateTime.of(2026, 3, 9, 12, 0);
    order.setDeliveredAt(time);
    assertEquals(time, order.getDeliveredAt());
  }
}
