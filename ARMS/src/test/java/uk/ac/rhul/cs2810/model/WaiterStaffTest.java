package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for WaiterStaff class.
 */
public class WaiterStaffTest {
  @Test
  public void constructorTest() {
    WaiterStaff test1 = new WaiterStaff();
    assertEquals(test1, test1);
  }

}