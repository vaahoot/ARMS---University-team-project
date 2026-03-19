package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;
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
    waiter1 = new Waiter(0L, "First Last", false);
    item1 = new MenuItem(1L, "test", "main", 20, 5.00, 5);
    item2 = new MenuItem(0L, "sigma sigma", "main", 50, 1.00, 2);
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
    // Test 1 - named constructor
    assertEquals(waiter1.getName(), "First Last");
    assertEquals(waiter1.isWorking(), false);
  }

  @Test
  public void defaultConstructorTest() {
    // Test 1b - default constructor initialises empty lists
    Waiter defaultWaiter = new Waiter();
    assertEquals(defaultWaiter.getReadyOrders().size(), 0);
    assertEquals(defaultWaiter.getAlerts().size(), 0);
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
    // Test 4 - Alternate case for getMenuItem(), item not found returns null
    Menu test1 = new Menu();
    assertEquals(waiter1.getMenuItem(test1, 1), null);
  }

  @Test
  public void updateMenuItemTest() {
    // Test 5
    MenuItem test1 = new MenuItem(0L, "sigma sigma", "main", 50, 1.00, 2);
    menu1.addItem(item1);
    waiter1.updateMenuItem(item1, test1, menu1);
    MenuItem output = menu1.getItems().get(0);
    assertEquals(test1.getId(), output.getId());
    assertEquals(test1.getName(), output.getName());
    assertEquals(test1.getCategory(), output.getCategory());
    assertEquals(test1.getCalories(), output.getCalories());
    assertEquals(test1.getPrice(), output.getPrice());
    assertEquals(test1.isAvailable(), output.isAvailable());
    assertEquals(test1.getPrepTime(), output.getPrepTime());
  }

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

  @Test
  public void getOrderTimeTest() {
    // Test 10
    LocalDateTime out = waiter1.getOrderTime(order1);
    assertEquals(out, null);
  }

  @Test
  public void updateItemNameTest() {
    // Test 11
    waiter1.updateItemName(item1, "Updated Name");
    assertEquals(item1.getName(), "Updated Name");
  }

  @Test
  public void updateItemPriceTest() {
    // Test 12
    waiter1.updateItemPrice(item1, 9.99);
    assertEquals(item1.getPrice(), 9.99);
  }

  @Test
  public void updateItemCategoryTest() {
    // Test 13
    waiter1.updateItemCategory(item1, "dessert");
    assertEquals(item1.getCategory(), "dessert");
  }

  @Test
  public void updateItemCaloriesTest() {
    // Test 14
    waiter1.updateItemCalories(item1, 500);
    assertEquals(item1.getCalories(), 500);
  }

  @Test
  public void updateItemPrepTimeTest() {
    // Test 15
    waiter1.updateItemPrepTime(item1, 15);
    assertEquals(item1.getPrepTime(), 15);
  }

  @Test
  public void addItemAllergenTest() {
    // Test 16
    Allergen allergen = new Allergen(1L, "Gluten");
    waiter1.addItemAllergen(item1, allergen);
    assertTrue(item1.getAllergens().contains(allergen));
  }

  @Test
  public void addItemDietaryTagTest() {
    // Test 17
    DietaryTag tag = new DietaryTag(1L, "Vegan");
    waiter1.addItemDietaryTag(item1, tag);
    assertTrue(item1.getDietaryTags().contains(tag));
  }

  @Test
  public void cancelOrderTest() {
    // Test 18
    waiter1.cancelOrder(order1);
    assertEquals(order1.getStatus(), OrderStatus.CANCELLED);
  }

  @Test
  public void cancelOrderTest2() {
    // Test 19 (cancelling an already confirmed order)
    waiter1.confirmOrder(order1);
    waiter1.cancelOrder(order1);
    assertEquals(order1.getStatus(), OrderStatus.CANCELLED);
  }
}
