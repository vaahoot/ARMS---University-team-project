package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

/**
 * Unit tests for class Table
 */
public class TableTest {
  // Initialisation test.
  @Test
  void initTest() {
    Waiter waiter = new Waiter();
    Table table = new Table(1, waiter);

    assertEquals(1, table.getId());
  }
}

