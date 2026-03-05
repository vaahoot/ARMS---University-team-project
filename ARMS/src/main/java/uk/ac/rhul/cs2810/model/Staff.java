package uk.ac.rhul.cs2810.model;

/**
 * Parent class for staff.
 */
public class Staff {
  private String name;
  private boolean isWorking;
  private UserStatus status;

  /**
   * Default constructor for Staff with no parameters.
   */
  public Staff() {}

  /**
   * Constructor that creates a new Staff object with parameters.
   *
   * @param name The string name of the Staff.
   * @param isWorking The boolean object if the Staff is working.
   */
  public Staff(String name, boolean isWorking) {
    this.name = name;
    this.isWorking = isWorking;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public boolean isWorking() {
    return isWorking;
  }

  public void setWorking(boolean isWorking) {
    this.isWorking = isWorking;
  }

  public void setStatus(UserStatus status) {
    this.status = status;
  }

  public UserStatus getStatus() {
    return status;
  }
}
