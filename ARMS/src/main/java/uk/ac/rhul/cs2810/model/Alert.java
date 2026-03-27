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
  private Long id;

  @Enumerated(EnumType.STRING)
  @Column(name = "type", length = 50)
  private AlertType type;

  @ManyToOne
  @JoinColumn(name = "table_id", nullable = false)
  private RestaurantTable table;

  @ManyToOne
  @JoinColumn(name = "order_id", nullable = true)
  private Order order;

  @Enumerated(EnumType.STRING)
  @Column(name = "status", length = 50)
  private AlertStatus status = AlertStatus.PENDING;

  @CreationTimestamp
  @Column(name = "time", updatable = false)
  private LocalDateTime time;

  @Column(name = "resolve_time")
  private LocalDateTime resolveTime;

  @ManyToOne
  @JoinColumn(name = "waiter_id")
  private Waiter waiter;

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
    this.status = AlertStatus.PENDING;
  }

  /**
   * Constructs an Alert with the given type, table and waiter.
   *
   * @param type the alert type
   * @param table the restaurant table
   * @param waiter the waiter
   */
  public Alert(AlertType type, RestaurantTable table, Waiter waiter) {
    this.type = type;
    this.table = table;
    this.waiter = waiter;
    this.status = AlertStatus.PENDING;
  }

  /**
   * Return the waiter linked to the alert, else return null.
   *
   * @return Waiter object if present, else null.
   */
  public Waiter getWaiter() {
    if (this.waiter != null) {
      return this.waiter;
    } else {
      return null;
    }
  }

  public void setWaiter(Waiter waiter) {
    this.waiter = waiter;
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

  /**
   * Getter method for order id.
   *
   * @return Long of orderid
   */
  public Long getOrderId() {
    if (order != null) {
      return order.getId();
    }
    return null;
  }

  /**
   * Getter method to return the waiter id of the additional waiter set through the waiter field.
   *
   * @return waiter id, if found, else null.
   */
  public Long getAdditionalWaiterId() {
    return this.waiter != null ? this.waiter.getId() : null;
  }

  /**
   * Getter method to get the waiter name from the table link.
   *
   * @return name of the waiter as a string.
   */
  public String getTableWaiterName() {
    if (table != null && table.getWaiter() != null) {
      return table.getWaiter().getName();
    }
    return null;
  }

  // Getters and Setters

  /**
   * Returns the alert ID.
   *
   * @return the id
   */
  public Long getId() {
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
  public AlertStatus getStatus() {
    return status;
  }

  /**
   * Sets the alert status.
   *
   * @param status the status to set
   */
  public void setStatus(AlertStatus status) {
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
   * Setter method to set the status to Resolved and start the resolve timer.
   */
  public void setResolved() {
    setStatus(AlertStatus.RESOLVED);
    setResolveTime(LocalDateTime.now());
  }

  /**
   * Setter method to set the status to Pending and cancel the resolve timer if applicable.
   */
  public void setPending() {
    setStatus(AlertStatus.PENDING);
    if (this.resolveTime != null) {
      setResolveTime(null);
    }
  }

  public void setResolveTime(LocalDateTime time) {
    this.resolveTime = time;
  }

  public LocalDateTime getResolveTime() {
    return resolveTime;
  }

  public Order getOrder() {
    return order;
  }

  public void setOrder(Order order) {
    this.order = order;
  }
}
