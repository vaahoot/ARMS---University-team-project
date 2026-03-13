package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for StaffTest class.
 */
public class StaffTest {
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
  public void finalConstructorTestWithId() {
    Long id = 1L;
    String name = "test1";
    boolean isWorking = true;

    Staff test1 = new Staff(id, name, isWorking);

    assertEquals(name, test1.getName());
    assertEquals(isWorking, test1.isWorking());
  }

  @Test
  public void userStatusTest() {
    Staff test1 = new Staff();
    UserStatus status = UserStatus.WAITER;
    test1.setPermissions(status);
    assertEquals(status, test1.getPermissions());
  }
}
