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
@Table(name = "staff")
@PrimaryKeyJoinColumn(name = "user_id")
public class Staff extends User {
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
    this.setName(name);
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
    this.setId(id);
    this.setName(name);
    this.isWorking = isWorking;
  }

  public boolean isWorking() {
    return isWorking;
  }

  public void setWorking(boolean isWorking) {
    this.isWorking = isWorking;
  }

}
