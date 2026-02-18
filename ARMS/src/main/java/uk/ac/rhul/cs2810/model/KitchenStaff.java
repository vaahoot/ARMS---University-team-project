package uk.ac.rhul.cs2810.model;

/**
 * Staff inherited class for kitchen staff.
 */
public class KitchenStaff extends Staff {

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
   * Marks the given order as ready.
   *
   * @param order the order to mark as ready
   */
  public void markOrderReady(Order order) {
    order.setStatus(OrderStatus.READY);
  }

}
