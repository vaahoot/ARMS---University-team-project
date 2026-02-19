package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

/**
 * Tests for {@link Customer}.
 */
public class CustomerTest {

  @Test
  public void emptyConstructorTest() {
    Customer customer = new Customer();

    assertEquals(0, customer.getId());
    assertNull(customer.getName());
    assertNull(customer.getTable());
  }

  @Test
  public void constructorTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    Customer customer = new Customer(1, "Juno Ferraro", table);

    assertEquals(1, customer.getId());
    assertEquals("Juno Ferraro", customer.getName());
    assertSame(table, customer.getTable());
  }

  @Test
  public void updatingFields() {
    Customer customer = new Customer();

    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(2, waiter);

    customer.setId(67);
    customer.setName("Juno");
    customer.setTable(table);

    assertEquals(67, customer.getId());
    assertEquals("Juno", customer.getName());
    assertSame(table, customer.getTable());
  }
  
  
  
  
  // callWaiter tests
  @Test
  public void addsAlertToWaiter() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    table.setWaiter(waiter); // remove after table is fixed
    Customer customer = new Customer(1, "Juno", table);

    customer.callWaiter();

    assertEquals(1, waiter.getAlerts().size());
    Alert a = waiter.getAlerts().get(0);
    assertEquals(AlertType.CALL_WAITER, a.getType());
    assertSame(table, a.getTable());
  }
  
  @Test
  public void waiterWhenTableIsNull() {
    Customer customer = new Customer(1, "Juno", null);

    customer.callWaiter();
  }
  
  @Test
  public void waiterWhenWaiterIsNull() {
    RestaurantTable table = new RestaurantTable();
    table.setId(1);
    table.setWaiter(null);

    Customer customer = new Customer(1, "Juno", table);

    customer.callWaiter();
  }
  
  
  // placeOrder tests
  @Test
  public void setTableAndOrderAlert() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    table.setWaiter(waiter); // remove after table is fixed

    Customer customer = new Customer(1, "Juno", table);

    Order order = new Order(10, null); // table will be set by placeOrder

    customer.placeOrder(order);

    assertSame(table, order.getTable());
    assertEquals(OrderStatus.PENDING, order.getStatus());

    assertEquals(1, waiter.getAlerts().size());
    Alert a = waiter.getAlerts().get(0);
    assertEquals(AlertType.ORDER, a.getType());
    assertSame(table, a.getTable());
  }

  @Test 
  public void whenOrderIsNull() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);
    Customer customer = new Customer(1, "Juno", table);

    customer.placeOrder(null);

    assertTrue(waiter.getAlerts().isEmpty());
  }

  @Test
  public void orderWhenTableIsNull() {
    Customer customer = new Customer(1, "Juno", null);
    Order order = new Order(10, null);

    customer.placeOrder(order);

    assertNull(order.getTable());
    // assertTrue(order.getStatus() == OrderStatus.PENDING || true);
  }

  @Test
  public void orderWhenWaiterIsNull() {
    RestaurantTable table = new RestaurantTable();
    table.setId(1);
    table.setWaiter(null);

    Customer customer = new Customer(1, "Juno", table);
    Order order = new Order(10, null);

    customer.placeOrder(order);

    assertSame(table, order.getTable());
    assertEquals(OrderStatus.PENDING, order.getStatus());
  }
}
