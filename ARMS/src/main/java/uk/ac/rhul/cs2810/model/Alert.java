package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

/**
 * Represents an alert entity in the restaurant management system.
 */
@Entity
@Table(name = "alert")
public class Alert {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Integer id;

  @Enumerated(EnumType.STRING)
  @Column(name = "type", length = 50)
  private AlertType type;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "table_id", nullable = false)
  private RestaurantTable table;

  @Column(name = "status", length = 50)
  private String status = "Pending";

  @CreationTimestamp
  @Column(name = "time", updatable = false)
  private LocalDateTime time;

  @ManyToOne
  @JoinColumn(name = "waiter_id")
  private Waiter waiter;

  @Column(nullable = false)
  private boolean resolved = false;

  /** Default constructor. */
  public Alert() {}

  /**
   * Constructs an Alert with the given type and table.
   *
   * @param type the alert type
   * @param table the restaurant table
   */
  public Alert(AlertType type, RestaurantTable table) {
    this.type = type;
    this.table = table;
    this.status = "Pending";
  }

  // Getters and Setters

  /**
   * Returns the alert ID.
   *
   * @return the id
   */
  public Integer getId() {
    return id;
  }

  /**
   * Returns the alert type.
   *
   * @return the type
   */
  public AlertType getType() {
    return type;
  }

  /**
   * Sets the alert type.
   *
   * @param type the type to set
   */
  public void setType(AlertType type) {
    this.type = type;
  }

  /**
   * Returns the restaurant table.
   *
   * @return the table
   */
  public RestaurantTable getTable() {
    return table;
  }

  /**
   * Sets the restaurant table.
   *
   * @param table the table to set
   */
  public void setTable(RestaurantTable table) {
    this.table = table;
  }

  /**
   * Returns the alert status.
   *
   * @return the status
   */
  public String getStatus() {
    return status;
  }

  /**
   * Sets the alert status.
   *
   * @param status the status to set
   */
  public void setStatus(String status) {
    this.status = status;
  }

  /**
   * Returns the alert time.
   *
   * @return the time
   */
  public LocalDateTime getTime() {
    return time;
  }

  /**
   * Setter method for the time.
   *
   * @param time to change the alert creation to
   */
  public void setTime(LocalDateTime time) {
    this.time = time;
  }

  /**
   * Getter method for if the alert is resolved.
   *
   * @return resolved of type boolean
   */
  public boolean isResolved() {
    return resolved;
  }

  /**
   * Setter method for isResolved.
   *
   * @param resolved status to update
   */
  public void setResolved(boolean resolved) {
    this.resolved = resolved;
  }

  /**
   * Getter method for the alerts designated waiter.
   *
   * @return waiter which the alert will be sent to
   */
  public Waiter getWaiter() {
    return waiter;
  }

  /**
   * Setter method for what waiter the alert is sent to.
   *
   * @param waiter to update to
   */
  public void setWaiter(Waiter waiter) {
    this.waiter = waiter;
  }
}
