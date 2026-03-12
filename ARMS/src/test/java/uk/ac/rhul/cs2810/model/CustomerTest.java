package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

/**
 * Tests for Customer.
 */
public class CustomerTest {

  @Test
  public void emptyConstructorTest() {
    // Test 1
    Customer test = new Customer();
    assertEquals(test.getPermissions(), UserStatus.CUSTOMER);

  }
}
