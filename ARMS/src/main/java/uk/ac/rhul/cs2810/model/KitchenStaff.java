package uk.ac.rhul.cs2810.model;

/**
 * Staff inherited class for kitchen staff.
 */
public class KitchenStaff extends Staff {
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
