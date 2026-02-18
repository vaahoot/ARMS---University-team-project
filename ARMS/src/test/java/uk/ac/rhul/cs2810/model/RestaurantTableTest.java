package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for class Table
 */
public class RestaurantTableTest {
  // Initialisation test.
  @Test
  void initTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);

    assertEquals(1, table.getId());
  }
}

