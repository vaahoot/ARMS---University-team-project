package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

/**
 * Tests for Alert class.
 */
public class AlertTest {

  @Test
  void defaultConstructorTest() {
    Alert alert = new Alert();

    assertNull(alert.getId());
    assertNull(alert.getType());
    assertNull(alert.getTable());
    assertEquals("Pending", alert.getStatus());
    assertNull(alert.getTime());
  }

  @Test
  void constructorTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);

    Alert alert = new Alert(AlertType.ORDER, table);

    assertEquals(AlertType.ORDER, alert.getType());
    assertSame(table, alert.getTable());
    assertEquals("Pending", alert.getStatus());
    assertNull(alert.getTime());
  }

  @Test
  void setterTests() {
    Alert alert = new Alert();
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(2, waiter);

    alert.setType(AlertType.CALL_WAITER);
    alert.setTable(table);
    alert.setStatus("Resolved");

    assertEquals(AlertType.CALL_WAITER, alert.getType());
    assertSame(table, alert.getTable());
    assertEquals("Resolved", alert.getStatus());
  }
}