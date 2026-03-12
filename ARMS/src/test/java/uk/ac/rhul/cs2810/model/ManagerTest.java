package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.*;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

public class ManagerTest {

  private Manager manager;
  private MenuItem itemA;
  private MenuItem itemB;
  private Menu menu;
  private Waiter waiter;
  private RestaurantTable table;

  @BeforeEach
  void setUp() {
    manager = new Manager("Alice", true);
    itemA = new MenuItem(1L, "Burger", "Main", 500, 10.0, 4.0, 10);
    itemB = new MenuItem(2L, "Salad", "Starter", 200, 8.0, 2.0, 5);
    menu = new Menu();
    menu.addItem(itemA);
    menu.addItem(itemB);
    waiter = new Waiter(1L, "Bob", true);
    table = new RestaurantTable(1, waiter);
  }

  @Test
  void testDefaultConstructor() {
    Manager m = new Manager();
    assertNotNull(m);
  }

  @Test
  void testNameWorkingConstructor() {
    Manager m = new Manager("Dave", false);
    assertEquals("Dave", m.getName());
    assertFalse(m.isWorking());
  }

  @Test
  void testIdNameWorkingConstructor() {
    Manager m = new Manager(99L, "Eve", true);
    assertEquals("Eve", m.getName());
    assertTrue(m.isWorking());
  }

  @Test
  void testAddMenuItem() {
    MenuItem newItem = new MenuItem(3L, "Pasta", "Main", 600, 12.0, 4.0, 15);
    manager.addMenuItem(menu, newItem);
    assertTrue(menu.getItems().contains(newItem));
  }

  @Test
  void testRemoveMenuItemSuccess() {
    assertTrue(manager.removeMenuItem(menu, itemA));
    assertFalse(menu.getItems().contains(itemA));
  }

  @Test
  void testRemoveMenuItemNotFound() {
    MenuItem absent = new MenuItem(99L, "Ghost", "Main", 0, 5.0, 1.0, 0);
    assertFalse(manager.removeMenuItem(menu, absent));
  }

  @Test
  void testSetMenuItemAvailability() {
    manager.setMenuItemAvailability(itemA, false);
    assertFalse(itemA.isAvailable());
    manager.setMenuItemAvailability(itemA, true);
    assertTrue(itemA.isAvailable());
  }

  @Test
  void testSetMenuItemName() {
    manager.setMenuItemName(itemA, "Cheeseburger");
    assertEquals("Cheeseburger", itemA.getName());
  }

  @Test
  void testSetMenuItemCalories() {
    manager.setMenuItemCalories(itemA, 750);
    assertEquals(750, itemA.getCalories());
  }

  @Test
  void testSetMenuItemPrepTime() {
    manager.setMenuItemPrepTime(itemA, 20);
    assertEquals(20, itemA.getPrepTime());
  }

  @Test
  void testSetMenuItemCategory() {
    manager.setMenuItemCategory(itemA, "Dessert");
    assertEquals("Dessert", itemA.getCategory());
  }

  @Test
  void testAddAllergenToMenuItem() {
    Allergen allergen = new Allergen();
    manager.addAllergenToMenuItem(itemA, allergen);
    assertTrue(itemA.getAllergens().contains(allergen));
  }

  @Test
  void testAddDietaryTagToMenuItem() {
    DietaryTag tag = new DietaryTag();
    manager.addDietaryTagToMenuItem(itemA, tag);
    assertTrue(itemA.getDietaryTags().contains(tag));
  }

  @Test
  void testSetMenuItemPriceAboveMargin() {
    manager.setMenuItemPrice(itemA, 10.0);
    assertEquals(10.0, itemA.getPrice());
  }

  @Test
  void testSetMenuItemPriceBelowMarginThrows() {
    assertThrows(IllegalArgumentException.class, () ->
      manager.setMenuItemPrice(itemA, 9.0)
    );
  }

  @Test
  void testCalculateProfitMarginPositivePrice() {
    assertEquals(0.6, manager.calculateProfitMargin(itemA, 10.0), 0.001);
  }

  @Test
  void testCalculateProfitMarginZeroPrice() {
    assertEquals(0.0, manager.calculateProfitMargin(itemA, 0.0));
  }

  @Test
  void testCalculateProfitMarginNegativePrice() {
    assertEquals(0.0, manager.calculateProfitMargin(itemA, -1.0));
  }

  @Test
  void testGetCurrentProfitMargin() {
    assertEquals(0.6, manager.getCurrentProfitMargin(itemA), 0.001);
  }

  @Test
  void testIsPriceAboveMarginTrue() {
    assertTrue(manager.isPriceAboveMargin(itemA, 10.0));
  }

  @Test
  void testIsPriceAboveMarginFalse() {
    assertFalse(manager.isPriceAboveMargin(itemA, 9.0));
  }

  @Test
  void testGetMinimumPrice() {
    assertEquals(10.0, manager.getMinimumPrice(itemA), 0.01);
  }

  @Test
  void testGetItemsBelowMarginNone() {
    assertTrue(manager.getItemsBelowMargin(menu).isEmpty());
  }

  @Test
  void testGetItemsBelowMarginSome() {
    itemA.setPrice(9.0);
    List<MenuItem> below = manager.getItemsBelowMargin(menu);
    assertEquals(1, below.size());
    assertTrue(below.contains(itemA));
  }

  @Test
  void testGetWorkingWaiters() {
    Waiter notWorking = new Waiter(2L, "Carol", false);
    KitchenStaff ks = new KitchenStaff("Dan", true);
    List<Staff> staff = List.of(waiter, notWorking, ks);
    List<Waiter> result = manager.getWorkingWaiters(staff);
    assertEquals(1, result.size());
    assertTrue(result.contains(waiter));
  }

  @Test
  void testGetWorkingKitchenStaff() {
    KitchenStaff working = new KitchenStaff("Dan", true);
    KitchenStaff notWorking = new KitchenStaff("Ed", false);
    List<Staff> staff = List.of(waiter, working, notWorking);
    List<KitchenStaff> result = manager.getWorkingKitchenStaff(staff);
    assertEquals(1, result.size());
    assertTrue(result.contains(working));
  }

  @Test
  void testGetTotalSalesOnlyCountsDelivered() {
    Order delivered = buildOrder(OrderStatus.DELIVERED, table, 2);
    Order pending = buildOrder(OrderStatus.PENDING, table, 2);
    double total = manager.getTotalSales(List.of(delivered, pending));
    assertEquals(20.0, total, 0.01);
  }

  @Test
  void testGetTotalSalesEmptyList() {
    assertEquals(0.0, manager.getTotalSales(new ArrayList<>()), 0.01);
  }

  @Test
  void testGetOrdersByWaiter() {
    Waiter otherWaiter = new Waiter(3L, "Frank", true);
    RestaurantTable otherTable = new RestaurantTable(2, otherWaiter);

    Order forWaiter = buildOrder(OrderStatus.DELIVERED, table, 1);
    Order forOther = buildOrder(OrderStatus.DELIVERED, otherTable, 1);
    Order notDelivered = buildOrder(OrderStatus.PENDING, table, 1);

    List<Order> result = manager.getOrdersByWaiter(waiter,
        List.of(forWaiter, forOther, notDelivered));
    assertEquals(1, result.size());
    assertTrue(result.contains(forWaiter));
  }

  @Test
  void testGetOrdersByWaiterNullTable() {
    Order noTable = buildOrder(OrderStatus.DELIVERED, null, 1);
    List<Order> result = manager.getOrdersByWaiter(waiter, List.of(noTable));
    assertTrue(result.isEmpty());
  }

  @Test
  void testGetWaiterSales() {
    Order delivered = buildOrder(OrderStatus.DELIVERED, table, 1);
    double sales = manager.getWaiterSales(waiter, List.of(delivered));
    assertEquals(10.0, sales, 0.01);
  }

  private Order buildOrder(OrderStatus status, RestaurantTable table, int quantity) {
    Order order = new Order();
    order.setTable(table);
    order.setStatus(status);
    OrderItem oi = new OrderItem(itemA, quantity);
    oi.setOrder(order);
    order.setItems(new ArrayList<>(List.of(oi)));
    return order;
  }
}