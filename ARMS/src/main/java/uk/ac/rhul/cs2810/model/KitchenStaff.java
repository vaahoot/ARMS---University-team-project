package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

/**
 * Staff inherited class for kitchen staff.
 */
@Entity
@Table(name = "kitchen_staff")
@PrimaryKeyJoinColumn(name = "staff_id")
public class KitchenStaff extends Staff {

  @ManyToOne
  @JoinColumn(name = "current_order_id")
  private Order currentOrder;

  /**
   * Default Constructor for Kitchen Staff.
   */

  public KitchenStaff() {
    super();
  }

  /**
   * Constructor for Kitchen Staff.
   *
   * @param name the name of the kitchen staff member
   * @param isWorking whether the kitchen staff member is working
   */
  public KitchenStaff(String name, boolean isWorking) {
    super(name, isWorking);
  }

  /**
   * Notifies given waiter that the current order is ready by adding it to waiter's list of ready
   * order.
   *
   * @param waiter the waiter to notify
   */
  public void notifyOrderReady(Waiter waiter) {
    waiter.addReadyOrder(currentOrder);
  }

  /**
   * Updates the status of current order.
   *
   * @param status the new status to set the current order to.
   */
  public void updateStatus(OrderStatus status) {
    currentOrder.setStatus(status);
  }

  /**
   * Returns the time an order is given.
   *
   * @param order the order to retrieve the time for
   * @return the LocalDateTime the order was placed
   */
  public LocalDateTime getOrderTime(Order order) {
    return order.getOrderTime();
  }

  /**
   * Confirms the given order by setting it as the current order and updating its order status to
   * PREPARING.
   *
   * @param order the order to be confirmed
   */
  public void confirmOrder(Order order) {
    this.currentOrder = order;
    order.setStatus(OrderStatus.PREPARING);
  }


  /**
   * Returns the current order assigned to a kitchen staff member.
   *
   * @return the current order
   */
  public Order getCurrentOrder() {
    return currentOrder;
  }

  /**
   * Sets the current order assigned to a kitchen staff member.
   *
   * @param currentOrder the order to assign
   */

  public void setCurrentOrder(Order currentOrder) {
    this.currentOrder = currentOrder;
  }

}
