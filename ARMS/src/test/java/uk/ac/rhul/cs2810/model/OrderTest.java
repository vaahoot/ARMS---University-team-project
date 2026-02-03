package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tester class for the Order class.
 */
public class OrderTest {

  @Test
  public void constructorTest() {
    Order testOrder = new Order(2, null);

    // Test 1 : basic constructor functionality
    assertEquals(2, testOrder.getNumber());
    assertEquals(null, testOrder.getItems());

    // Test 2 : testing the set method.
    testOrder.setStatus(OrderStatus.CANCELLED);
    assertEquals(OrderStatus.CANCELLED, testOrder.getStatus());
    Table testTable = new Table(1);
    testOrder.setNumber(5);
    testOrder.setTable(testTable);
    assertEquals(5, testOrder.getNumber());
    assertEquals(testTable, testOrder.getTable());
  }

  @Test
  public void test() {
    return; // TODO
  }
}
