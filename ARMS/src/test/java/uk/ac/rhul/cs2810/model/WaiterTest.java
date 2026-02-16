package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
  private Order order1;
  private Table table1;

  @BeforeEach
  void setUp() {
    waiter1 = new Waiter("First Last", false);
    item1 = new MenuItem(1, "test", "main", 20, 5.00, 5);
    item2 = new MenuItem(0, "sigma sigma", "main", 50, 1.00, 2);
    menu1 = new Menu();
    menu1.addItem(item2);
    menu1.addItem(item1);
    table1 = new Table();
    order1 = new Order(1, table1);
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
}