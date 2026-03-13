package uk.ac.rhul.cs2810.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

/**
 * Tests for User.
 */
public class UserTest {

  @Test
  public void getterSetter() {
    // Test 1
    User test1 = new User();
    test1.setId(1L);
    test1.setName("test");
    test1.setEmail("testtest@test.com");
    test1.setPasswordHash("a6b7");
    test1.setPermissions(UserStatus.CUSTOMER);
    assertEquals(test1.getId(), 1L);
    assertEquals(test1.getName(), "test");
    assertEquals(test1.getEmail(), "testtest@test.com");
    assertEquals(test1.getPasswordHash(), "a6b7");
    assertEquals(test1.getPermissions(), UserStatus.CUSTOMER);
  }
}