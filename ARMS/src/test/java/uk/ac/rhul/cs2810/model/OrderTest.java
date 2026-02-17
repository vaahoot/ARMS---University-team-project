package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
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
    assertEquals(null, emptyOrder.getItems());

    Customer testCustomer = new Customer(1, "Mark", testTable);
    emptyOrder.setCustomer(testCustomer);
    assertEquals(testCustomer, emptyOrder.getCustomer());
  }

  @Test
  public void addRemoveItemsTest() throws NoMenuItemAvailable {
    RestaurantTable testTable = new RestaurantTable(1, null);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem(1, "HUGE burger", "main", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem(2, "Test", "side", 10, 1.40, 2);

    // TEST 1 : empty item list
    assertEquals(0, testOrder.getItems().size());

    testOrder.addItem(menuItem1, 2);

    // TEST 2 : adding order item changes orderitems pointer correctly to original order
    assertEquals(testOrder, testOrder.getItems().get(0).getOrder());

    testOrder.addItem(menuItem2, 1);

    // TEST 3: adding items work
    assertEquals(2, testOrder.getItems().size());


    // TEST 4 : removing items funcitonality
    testOrder.removeItem(menuItem2, 1);
    assertEquals(1, testOrder.getItems().size());

    // Test 5 : Exceptions
    NoMenuItemAvailable exception = assertThrows(NoMenuItemAvailable.class, () -> {
      testOrder.addItem(null, 0);
    });
    assertEquals("No Menu Item Specified!", exception.getMessage());

    exception = assertThrows(NoMenuItemAvailable.class, () -> {
      testOrder.removeItem(null, 0);
    });
    assertEquals("Menu Item not found!", exception.getMessage());

    // Test 6 : quantity <= 0
    RestaurantTable testTable2 = new RestaurantTable(1, null);
    Order quantityOrder = new Order(2, testTable2);
    MenuItem menuItem3 = new MenuItem(1, "yum", "main", 100, 10.99, 1);

    quantityOrder.addItem(menuItem3, -1);
    assertEquals(0, quantityOrder.getItems().size());

    // Test 7 : increasing/decreasing quantity for existing items

    quantityOrder.addItem(menuItem3, 1);
    quantityOrder.addItem(menuItem3, 2);
    assertEquals(3, quantityOrder.getItems().get(0).getQuantity());

    quantityOrder.removeItem(menuItem3, 1);
    assertEquals(2, quantityOrder.getItems().get(0).getQuantity());


  }

  @Test
  public void calculateTotalTest() throws NoMenuItemAvailable {
    RestaurantTable testTable = new RestaurantTable(1, null);
    Order testOrder = new Order(2, testTable);
    MenuItem menuItem1 = new MenuItem(1, "HUGE burger", "main", 9999, 10.99, 1);
    MenuItem menuItem2 = new MenuItem(2, "Test", "side", 10, 1.40, 2);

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
    MenuItem menuItem1 = new MenuItem(1, "HUGE burger", "main", 9999, 10.99, 1);

    testOrder.addItem(menuItem1, 2);

    testOrder.submitOrder();
    assertEquals(1, waiter.getReadyOrders().size());
  }
}
