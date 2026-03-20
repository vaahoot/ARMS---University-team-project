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

  @ManyToOne
  @JoinColumn(name = "table_id", nullable = false)
  private RestaurantTable table;

  @Column(name = "status", length = 50)
  private String status = "Pending";

  @CreationTimestamp
  @Column(name = "time", updatable = false)
  private LocalDateTime time;

  @Column(name = "resolve_time")
  private LocalDateTime resolveTime;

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

  /**
   * Method to return the WaiterId from the table link.
   *
   * @return Long waiterId
   */
  public Long getWaiterId() {
    if (table != null && table.getWaiter() != null) {
      return table.getWaiter().getId();
    }
    return null;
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
   * Setter method for isResolved. Also sets the resolved time to know when to delete old alerts.
   *
   * @param resolved status to update
   */
  public void setResolved(boolean resolved) {
    this.resolved = resolved;
    setResolveTime(LocalDateTime.now());
  }

  public void setResolveTime(LocalDateTime time) {
    this.resolveTime = time;
  }

  public LocalDateTime getResolveTime() {
    return resolveTime;
  }
}
