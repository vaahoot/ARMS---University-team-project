package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;

/**
 * Parent class for staff.
 */
@Entity
@Table(name = "staff")
@Inheritance(strategy = InheritanceType.JOINED)

public class Staff {

  @Id
  @GeneratedValue
  private Long id;

  @Column(name = "name", nullable = false)
  private String name;

  @Column(name = "is_working", nullable = false)
  private boolean isWorking;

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
}
