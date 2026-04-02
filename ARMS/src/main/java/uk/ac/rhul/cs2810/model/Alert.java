package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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

  /**
   * Setter method to set the waiter.
   *
   * @param waiter Waiter object to set.
   */
  public void setWaiter(Waiter waiter) {
    this.waiter = waiter;
  }

  /**
   * Getter method to return the WaiterId from the table link.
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
   * @return Long waiter id, if found, else null.
   */
  public Long getAdditionalWaiterId() {
    return this.waiter != null ? this.waiter.getId() : null;
  }

  /**
   * Getter method to get the waiter name from the table link.
   *
   * @return String name of the waiter as a string.
   */
  public String getTableWaiterName() {
    if (table != null && table.getWaiter() != null) {
      return table.getWaiter().getName();
    }
    return null;
  }

  /**
   * Getter method for the alert ID.
   *
   * @return the id
   */
  public Long getId() {
    return id;
  }

  /**
   * Getter method for the alert type.
   *
   * @return AlertType type.
   */
  public AlertType getType() {
    return type;
  }

  /**
   * Sets the alert type.
   *
   * @param type AlertType to set to.
   */
  public void setType(AlertType type) {
    this.type = type;
  }

  /**
   * Returns the restaurant table.
   *
   * @return RestaurantTable table.
   */
  public RestaurantTable getTable() {
    return table;
  }

  /**
   * Setter method for the restaurant table.
   *
   * @param table RestaurantTable object to set.
   */
  public void setTable(RestaurantTable table) {
    this.table = table;
  }

  /**
   * Getter method for the alert status.
   *
   * @return AlertStatus status.
   */
  public AlertStatus getStatus() {
    return status;
  }

  /**
   * Setter method for the alert status.
   *
   * @param status AlertStatus to set to.
   */
  public void setStatus(AlertStatus status) {
    this.status = status;
  }

  /**
   * Getter method the alert time.
   *
   * @return LocalDateTime timestamp.
   */
  public LocalDateTime getTime() {
    return time;
  }

  /**
   * Setter method for the time.
   *
   * @param time LocalDateTime timestamp to use.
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

  /**
   * Setter method to set the resolveTime to the timestamp passed.
   *
   * @param time LocalDateTime timestamp to set.
   */
  public void setResolveTime(LocalDateTime time) {
    this.resolveTime = time;
  }

  /**
   * Getter method to get the resolveTime timestamp.
   *
   * @return LocalDateTime timestamp.
   */
  public LocalDateTime getResolveTime() {
    return resolveTime;
  }

  /**
   * Getter method to return the Order object.
   *
   * @return Order object.
   */
  public Order getOrder() {
    return order;
  }

  /**
   * Setter method to set the Order.
   *
   * @param order Order object.
   */
  public void setOrder(Order order) {
    this.order = order;
  }
}
