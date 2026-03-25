package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.*;
import java.time.LocalDateTime;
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
    assertEquals(AlertStatus.PENDING, alert.getStatus());
    assertNull(alert.getTime());
  }

  @Test
  void constructorTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(1, waiter);

    Alert alert = new Alert(AlertType.ORDER, table);

    assertEquals(AlertType.ORDER, alert.getType());
    assertSame(table, alert.getTable());
    assertEquals(AlertStatus.PENDING, alert.getStatus());
    assertNull(alert.getTime());
  }

  @Test
  void setterTests() {
    Alert alert = new Alert();
    Waiter waiter = new Waiter();
    RestaurantTable table = new RestaurantTable(2, waiter);
    Order order = new Order();

    alert.setType(AlertType.CALL_WAITER);
    alert.setTable(table);
    alert.setStatus(AlertStatus.PENDING);
    alert.setTime(LocalDateTime.now());
    alert.setOrder(order);
    alert.setWaiter(waiter);

    assertEquals(AlertType.CALL_WAITER, alert.getType());
    assertSame(table, alert.getTable());
    assertEquals(AlertStatus.PENDING, alert.getStatus());
    assertNotEquals(null, alert.getTime());


    alert.setResolved();
    assertEquals(AlertStatus.RESOLVED, alert.getStatus());
    alert.setResolveTime(LocalDateTime.now());
    alert.setPending();
    assertEquals(AlertStatus.PENDING, alert.getStatus());
    alert.setResolveTime(null);
    assertEquals(alert.getResolveTime(), null);
    assertEquals(waiter, alert.getWaiter());
    assertEquals(order, alert.getOrder());

  }

  @Test
  void getWaiterIdTest() {
    Waiter waiter = new Waiter();
    RestaurantTable table1 = new RestaurantTable(2, waiter);
    Alert alert1 = new Alert(AlertType.CALL_WAITER, table1);

    RestaurantTable table2 = new RestaurantTable();
    Alert alert2 = new Alert(AlertType.CALL_WAITER, table2);

    Alert alert3 = new Alert();

    assertEquals(waiter.getId(), alert1.getWaiterId());
    assertEquals(null, alert2.getWaiterId());
    assertEquals(null, alert3.getWaiterId());

  }
}
