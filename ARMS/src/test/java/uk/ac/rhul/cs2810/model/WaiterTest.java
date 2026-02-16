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
  private Menu menu1;

  @BeforeEach
  void setUp() {
    waiter1 = new Waiter("First Last", false);
    item1 = new MenuItem(1, "test", "main", 20, 5.00, 5);
    menu1 = new Menu();
    menu1.addItem(item1);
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
  public void getMenuItem() {
    // Test 3
    assertEquals(waiter1.getMenuItem(menu1, 1), item1);
  }

  @Test
  public void updateMenuItem() {
    // Test 4
    MenuItem test1 = new MenuItem(0, "test", "main", 50, 1.00, 2);
    waiter1.updateMenuItem(test1, item1);
    assertEquals(test1, item1);
  }

}