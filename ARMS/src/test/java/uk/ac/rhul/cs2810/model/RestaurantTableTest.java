package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for class Table.
 */
public class RestaurantTableTest {

  @Test
  void constructorTest() {
    // Test 1
    Waiter waiter1 = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter1);
    assertEquals(1, table.getId());
    assertEquals(waiter1, table.getWaiter());

    Waiter waiter2 = new Waiter();
    table.setWaiter(waiter2);
    table.setId(2);
    assertEquals(2, table.getId());
    assertEquals(waiter2, table.getWaiter());
  }
}

