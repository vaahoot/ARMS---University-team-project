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
    
  }
  
  @Test
  public void waiterWhenTableIsNull() {
    
  }
  
  @Test
  public void waiterWhenWaiterIsNull() {
    
  }
  
  
  // placeOrder tests
  @Test
  public void setTableAndOrderAlert() {

  }

  @Test 
  public void whenOrderIsNull() {

  }

  @Test
  public void orderWhenTableIsNull() {

  }

  @Test
  public void orderWhenWaiterIsNull() {

  }
}
