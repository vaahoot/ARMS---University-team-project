package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

/**
 * Parent class for staff.
 */
@Entity
@Table(name = "Staff")
@PrimaryKeyJoinColumn(name = "user_id")
public class Staff extends User{
  private String name;
  private boolean isWorking;

  /**
   * Default constructor for Staff with no parameters.
   */
  public Staff() {}

  /**
   * TODO: REMOVE THIS AFTER KITCHEN STAFF ENTITIES ARE DONE. Constructor that creates a new Staff
   * object with parameters.
   *
   * @param name The string name of the Staff.
   * @param isWorking The boolean object if the Staff is working.
   */
  public Staff(String name, boolean isWorking) {
    this.name = name;
    this.isWorking = isWorking;
  }

  /**
   * Constructor that creates a new Staff object with id parameters.
   *
   * @param id The long id of the Staff.
   * @param name The string name of the Staff.
   * @param isWorking The boolean object if the Staff is working.
   */
  public Staff(Long id, String name, boolean isWorking) {
    this.id = id;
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
