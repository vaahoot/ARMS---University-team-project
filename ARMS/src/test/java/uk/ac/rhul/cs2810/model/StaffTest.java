package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

/**
 * Tests for StaffTest class.
 */
public class StaffTest {
  @Test
  public void constructorTest() {
    Staff test1 = new Staff();
    assertEquals(test1, test1);
  }

}