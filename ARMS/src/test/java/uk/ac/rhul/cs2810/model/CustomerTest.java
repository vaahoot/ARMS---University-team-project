package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for Customer class.
 */
public class CustomerTest {

  @Test
  public void defaultConstructorTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    Customer customer = new Customer(1, "Steve Johnson", table);

    assertEquals(1, customer.getId());
    assertEquals("Steve Johnson", customer.getName());

    assertEquals(table, customer.getTable());

    customer.setTable(null);
    customer.setName("blank");
    customer.setId(2);

    assertEquals(2, customer.getId());
    assertEquals("blank", customer.getName());

    assertEquals(null, customer.getTable());
  }
}
