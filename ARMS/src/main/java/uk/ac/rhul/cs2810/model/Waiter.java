package uk.ac.rhul.cs2810.model;

// import jakarta.persistence.Entity;
// import jakarta.persistence.OneToMany;
// import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;


/**
 * Inherited staff class which is for Waiters.
 */
// @Entity
// @Table(name = "waiter")
public class Waiter extends Staff {
  private List<Order> readyOrders;
  // @OneToMany
  private List<Alert> alerts;



  /**
   * Default Constructor for Waiter. Initialises empty ArrayList for readyOrders and alerts.
   */
  public Waiter() {
    this.readyOrders = new ArrayList<Order>();
    this.alerts = new ArrayList<Alert>();
    this.setStatus(UserStatus.WAITER);
  }

  /**
   * Empty test.
   *
   * @param name test.
   * @param isWorking test.
   */
  public Waiter(String name, boolean isWorking) {
    super(name, isWorking);
    this.readyOrders = new ArrayList<Order>();
    this.alerts = new ArrayList<Alert>();
  }

  /**
   * Constructor for Waiter using the inherited staff class parameters.
   *
   * @param name String for the Waiter's name.
   * @param isWorking Availability of the Waiter.
   */
  public Waiter(Long id, String name, boolean isWorking) {
    super(id, name, isWorking);
    this.readyOrders = new ArrayList<Order>();
    this.alerts = new ArrayList<Alert>();
    this.setStatus(UserStatus.WAITER);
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

  /**
   * Method to retrieve MenuItem from a Menu object and a id.
   *
   * @param menu Menu object to find the MenuItem from.
   * @param id Id object of the MenuItem to find.
   */
  public MenuItem getMenuItem(Menu menu, int id) {
    List<MenuItem> menuItems = new ArrayList<MenuItem>();
    menuItems = menu.getItems();
    MenuItem endItem = null;
    for (MenuItem x : menuItems) {
      if (x.getId() == id) {
        endItem = x;
        break;
      }
    }
    return endItem;
  }

  /**
   * Method to set the old item to the new item.
   *
   * @param oldItem old MenuItem object to update.
   * 
   * @param newItem new MenuItem object to update in place.
   */
  public void updateMenuItem(MenuItem oldItem, MenuItem newItem, Menu currMenu) {
    currMenu.removeItem(oldItem);
    currMenu.addItem(newItem);
  }

  /**
   * Method to order the status of the order.
   *
   * @param order Order object to update.
   * 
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

  /**
   * Method to return the time of an order.
   *
   * @param order Order object to find the time of.
   * @return LocalDateTime containing the time of the order.
   */
  public LocalDateTime getOrderTime(Order order) {
    return order.getOrderTime();
  }


  public List<Order> getReadyOrders() {
    return readyOrders;
  }

  public void setReadyOrders(List<Order> readyOrders) {
    this.readyOrders = readyOrders;
  }

  /**
   * Method to add a order object to readyOrders list.
   *
   * @param order Order object to add.
   */
  public void addReadyOrder(Order order) {
    readyOrders.add(order);
  }

  /**
   * Method to remove a specific order object from readyOrders list.
   *
   * @param order Order object to remove.
   */
  public void removeReadyOrder(Order order) {
    readyOrders.remove(order);
  }

  public List<Alert> getAlerts() {
    return alerts;
  }

  public void setAlerts(List<Alert> alerts) {
    this.alerts = alerts;
  }

  /**
   * Method to add a alert object to alerts list.
   *
   * @param alert Alert object to add.
   */
  public void addAlert(Alert alert) {
    alerts.add(alert);
  }

  /**
   * Method to update the name of a menu item.
   *
   * @param item The MenuItem object to update.
   * @param name The new name for the item.
   */
  public void updateItemName(MenuItem item, String name) {
    item.setName(name);
  }

  /**
   * Method to update the price of a menu item.
   *
   * @param item The MenuItem object to update.
   * @param price The new price for the item.
   */
  public void updateItemPrice(MenuItem item, double price) {
    item.setPrice(price);
  }

  /**
   * Method to update the category of a menu item.
   *
   * @param item The MenuItem object to update.
   * @param category The new category for the item.
   */
  public void updateItemCategory(MenuItem item, String category) {
    item.setCategory(category);
  }

  /**
   * Method to update the calorie count of a menu item.
   *
   * @param item The MenuItem object to update.
   * @param calories The new calorie count for the item.
   */
  public void updateItemCalories(MenuItem item, int calories) {
    item.setCalories(calories);
  }

  /**
   * Method to update the preparation time of a menu item.
   *
   * @param item The MenuItem object to update.
   * @param prepTime The new preparation time in minutes.
   */
  public void updateItemPrepTime(MenuItem item, int prepTime) {
    item.setPrepTime(prepTime);
  }

  /**
   * Method to add an allergen to a menu item.
   *
   * @param item The MenuItem object to update.
   * @param allergen The Allergen object to add.
   */
  public void addItemAllergen(MenuItem item, Allergen allergen) {
    item.addAllergen(allergen);
  }

  /**
   * Method to add a dietary tag to a menu item.
   *
   * @param item The MenuItem object to update.
   * @param tag The DietaryTag object to add.
   */
  public void addItemDietaryTag(MenuItem item, DietaryTag tag) {
    item.addDietaryTag(tag);
  }

  /**
   * Method to cancel an order.
   *
   * @param order The Order object to cancel.
   */
  public void cancelOrder(Order order) {
    order.setStatus(OrderStatus.CANCELLED);
  }

  

  /**
   * Method to remove a specific alert object from alerts list.
   *
   * @param alert Alert object to remove.
   */
  public void removeAlert(Alert alert) {
    alerts.remove(alert);
  }
}