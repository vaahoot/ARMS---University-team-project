package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * Tests for WaiterStaff class.
 */
public class WaiterTest {
  private Waiter waiter1;
  private MenuItem item1;
  private MenuItem item2;
  private Menu menu1;
  private RestaurantTable table1;
  private Order order1;
  private Order order2;
  private Alert alert1;
  private Alert alert2;

  @BeforeEach
  void setUp() {
    waiter1 = new Waiter("First Last", false);
    item1 = new MenuItem(1l, "test", "main", 20, 5.00, 5);
    item2 = new MenuItem(0l, "sigma sigma", "main", 50, 1.00, 2);
    menu1 = new Menu();
    menu1.addItem(item2);
    menu1.addItem(item1);
    table1 = new RestaurantTable();
    order1 = new Order(1, table1);
    order2 = new Order(2, table1);
    alert1 = new Alert(AlertType.CALL_WAITER, table1);
    alert2 = new Alert(AlertType.ORDER, table1);
  }

  @Test
  public void constructorTest() {
    // Test 1
    assertEquals(waiter1.getName(), "First Last");
    assertEquals(waiter1.isWorking(), false);
  }

  @Test
  public void updateAvailabilityTest() {
    // Test 2
    item1.setAvailable(true);
    waiter1.updateAvailability(false, item1);
    assertEquals(item1.isAvailable(), false);
  }

  @Test
  public void getMenuItemTest() {
    // Test 3
    assertEquals(waiter1.getMenuItem(menu1, 1), item1);
  }

  @Test
  public void getMenuItemTest2() {
    // Test 4
    // Alternate case for getMenuItem()
    Menu test1 = new Menu();
    assertEquals(waiter1.getMenuItem(test1, 1), null);
  }

  /*
  @Test
  public void updateMenuItemTest() {
    // Test 5
    item1.addAllergen("test1");
    item1.addIngredient("test2");
    item1.addDietaryTag("test3");

    MenuItem test1 = new MenuItem(0, "sigma sigma", "main", 50, 1.00, 2);

    test1.addAllergen("test1");
    test1.addIngredient("test2");
    test1.addDietaryTag("test3");

    waiter1.updateMenuItem(test1, item1);

    assertEquals(test1.getId(), item1.getId());
    assertEquals(test1.getName(), item1.getName());
    assertEquals(test1.getCategory(), item1.getCategory());
    assertEquals(test1.getCalories(), item1.getCalories());
    assertEquals(test1.getPrice(), item1.getPrice());
    assertEquals(test1.isAvailable(), item1.isAvailable());
    assertEquals(test1.getPrepTime(), item1.getPrepTime());
    assertEquals(test1.getIngredients(), item1.getIngredients());
    assertEquals(test1.getAllergens(), item1.getAllergens());
    assertEquals(test1.getDietaryTags(), item1.getDietaryTags());
  }
  */

  @Test
  public void updateOrderStatusTest() {
    // Test 6
    waiter1.updateOrderStatus(order1, OrderStatus.CANCELLED);
    assertEquals(order1.getStatus(), OrderStatus.CANCELLED);
  }

  @Test
  public void confirmOrderTest() {
    // Test 7
    waiter1.confirmOrder(order1);
    assertEquals(order1.getStatus(), OrderStatus.SENT);
  }

  @Test
  public void readyOrdersTest() {
    // Test 8
    waiter1.addReadyOrder(order1);
    assertEquals(waiter1.getReadyOrders().get(0), order1);
    waiter1.addReadyOrder(order2);
    waiter1.removeReadyOrder(order1);
    assertEquals(waiter1.getReadyOrders().get(0), order2);
    waiter1.setReadyOrders(new ArrayList<Order>());
    assertEquals(waiter1.getReadyOrders().size(), 0);
  }

  @Test
  public void alertsTest() {
    // Test 9
    waiter1.addAlert(alert1);
    assertEquals(waiter1.getAlerts().get(0), alert1);
    waiter1.addAlert(alert2);
    waiter1.removeAlert(alert1);
    assertEquals(waiter1.getAlerts().get(0), alert2);
    waiter1.setAlerts(new ArrayList<Alert>());
    assertEquals(waiter1.getAlerts().size(), 0);
  }
}
