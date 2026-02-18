package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
    Staff test1 = new Staff(nameTest1, isWorking1);
    assertEquals(test1.getName(), nameTest1);
    assertEquals(test1.isWorking(), isWorking1);
  }

  @Test
  public void markOrderReadyTest() {
    KitchenStaff staff = new KitchenStaff("Alice", true);

    Order order = new Order();
    staff.markOrderReady(order);

    assertEquals(OrderStatus.READY, order.getStatus());
  }


}
