package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for WaiterStaff class.
 */
public class WaiterTest {
  @Test
  public void constructorTest() {
    Waiter test1 = new Waiter();
    assertEquals(test1, test1);
  }

}