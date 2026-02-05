package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Inherited staff class which is for Waiters.
 */
public class Waiter extends Staff {
  private List<Order> readyOrders;
  private List<Alert> alerts;

  /**
   * Default Constructor for Waiter. Initialises empty ArrayList for readyOrders and alerts.
   */
  public Waiter() {
    this.readyOrders = new ArrayList<Order>();
    this.alerts = new ArrayList<Alert>();
  }

  /**
   * Method to update the availability of an item in the menu.
   *
   * @param availability The availability boolean to change.
   * @param item The MenuItem object to update.
   */
  public void updateAvailability(boolean availability, MenuItem item) {
    item.setAvailable(availability);
  }
  /*
   * METHOD TO BE COMPLETED AFTER MENU ITEM HAS AN GET ID FUNCTION. /** Method to retrieve MenuItem
   * from a Menu object and a id.
   * 
   * @param menu
   * 
   * @param id
   * 
   * public MenuItem getMenuItem(Menu menu, int id) { List<MenuItem> menuItems = new
   * ArrayList<MenuItem>(); menuItems = menu.getItems(); for (MenuItem x: menuItems) { if x.getId()
   * } }
   * 
   * ANOTHER METHOD TO BE COMPLETED public void updateMenuItem(MenuItem oldItem, MenuItem newItem)
   * {}
   */

  /**
   * Method to order the status of the order.
   *
   * @param order Order object to update.
   * @param status OrderStatus enum to update item to.
   */
  public void updateOrderStatus(Order order, OrderStatus status) {
    order.setStatus(status);
  }

  /**
   * Method to confirm the order.
   *
   * @param order The Order object to confirm.
   */
  public void confirmOrder(Order order) {
    order.setStatus(OrderStatus.SENT);
  }
  /*
   * public orderTime getOrderTime(Order order) { order.get }
   */

  public List<Order> getReadyOrders() {
    return readyOrders;
  }

  public void setReadyOrders(List<Order> readyOrders) {
    this.readyOrders = readyOrders;
  }

  public List<Alert> getAlerts() {
    return alerts;
  }

  public void setAlerts(List<Alert> alerts) {
    this.alerts = alerts;
  }
}
