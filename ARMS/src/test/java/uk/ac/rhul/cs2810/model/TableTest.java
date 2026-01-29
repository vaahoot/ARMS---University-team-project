package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for class Table
 */
public class TableTest {
  private Order order;

  @BeforeEach
  void setUp() {
    order = new Order();
  }

  // Initialisation test.
  @Test
  void initTest() {
    Table table = new Table(1);

    assertEquals(1, table.getId());
  }

  // Test for addOrder.
  @Test
  void addOrderTest() {
    Table table = new Table(1);

    table.addOrder(order);
    assertEquals(1, table.getOrders().size());
  }
}

