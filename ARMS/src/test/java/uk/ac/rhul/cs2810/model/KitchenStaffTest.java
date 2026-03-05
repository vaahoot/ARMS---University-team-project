package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

/**
 * Tests for KitchenStaff class.
 */
public class KitchenStaffTest {
  @Test
  public void defaultConstructorTest() {
    String nameTest1 = "test1";
    boolean isWorking1 = true;
    Staff test1 = new Staff();
    test1.setName(nameTest1);
    test1.setWorking(isWorking1);
    assertEquals(test1.getName(), nameTest1);
    assertEquals(test1.isWorking(), isWorking1);
  }

  @Test
  public void constructorTest() {
    String nameTest1 = "test1";
    boolean isWorking1 = true;
    Staff test1 = new Staff(0L, nameTest1, isWorking1);
    assertEquals(test1.getName(), nameTest1);
    assertEquals(test1.isWorking(), isWorking1);
  }


  @Test
  public void notifyOrderReadyTest() {
    KitchenStaff staff = new KitchenStaff("test1", true);

    Order order = new Order();
    staff.setCurrentOrder(order);

    Waiter waiter = new Waiter(0L, "waiter1", true);

    staff.notifyOrderReady(waiter);

    assertEquals(1, waiter.getReadyOrders().size());
    assertEquals(order, waiter.getReadyOrders().get(0));
  }

  @Test
  public void updateStatusTest() {
    KitchenStaff staff = new KitchenStaff("test1", true);

    Order order = new Order();
    staff.setCurrentOrder(order);
    staff.updateStatus(OrderStatus.READY);

    assertEquals(OrderStatus.READY, order.getStatus());
  }

  @Test
  public void confirmOrderTest() {
    KitchenStaff staff = new KitchenStaff("test1", true);
    Order order = new Order();

    staff.confirmOrder(order);

    assertEquals(order, staff.getCurrentOrder());
    assertEquals(OrderStatus.PREPARING, order.getStatus());
  }

  @Test
  public void getOrderTimeTest() {
    KitchenStaff staff = new KitchenStaff();
    Order order = new Order();

    LocalDateTime now = LocalDateTime.now();
    order.setOrderTime(now);

    assertEquals(now, staff.getOrderTime(order));
  }
}


