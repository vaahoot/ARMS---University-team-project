package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for KitchenStaff class.
 */
public class KitchenStaffTest {
  @Test
  public void constructorTest() {
    KitchenStaff test1 = new KitchenStaff();
    assertEquals(test1, test1);
  }

}
