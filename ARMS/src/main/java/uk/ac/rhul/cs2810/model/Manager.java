package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Represents a Manager member of staff.
 */
@Entity
@Table(name = "Manager")
public class Manager extends Staff {

  /**
   * Default constructor for Manager.
   */
  public Manager() {
    super();
  }

  /**
   * Constructor for Manager with name and working status.
   *
   * @param name the name of the manager
   * @param isWorking whether the manager is currently working
   */
  public Manager(String name, boolean isWorking) {
    super(name, isWorking);
  }

  /**
   * Constructor for Manager with id, name and working status.
   *
   * @param id        the unique identifier of the manager
   * @param name      the name of the manager
   * @param isWorking whether the manager is currently working
   */
  public Manager(Long id, String name, boolean isWorking) {
    super(id, name, isWorking);
  }

  /**
   * Add new item to menu.
   *
   * @param menu the menu to add the item to
   * @param item the menu item to add
   */
  public void addMenuItem(Menu menu, MenuItem item) {
    menu.addItem(item);
  }

  /**
   * Remove existing item from menu.
   *
   * @param menu the menu to remove the item from
   * @param item the menu item to remove
   * @return true if the item was removed, false otherwise
   */
  public boolean removeMenuItem(Menu menu, MenuItem item) {
    return menu.removeItem(item);
  }

  /**
   * Update availability of menu item.
   *
   * @param item      the menu item to update
   * @param available the new availability status
   */
  public void setMenuItemAvailability(MenuItem item, boolean available) {
    item.setAvailable(available);
  }

  /**
   * Update price of menu item.
   *
   * @param item     the menu item to update
   * @param newPrice the new price to set
   */
  public void setMenuItemPrice(MenuItem item, double newPrice) {
    item.setPrice(newPrice);
  }

  /**
   * Update name of menu item.
   *
   * @param item    the menu item to update
   * @param newName the new name to set
   */
  public void setMenuItemName(MenuItem item, String newName) {
    item.setName(newName);
  }

  /**
   * Update calories of menu item.
   *
   * @param item     the menu item to update
   * @param calories the new calorie count to set
   */
  public void setMenuItemCalories(MenuItem item, int calories) {
    item.setCalories(calories);
  }

  /**
   * Update preparation time of menu item.
   *
   * @param item     the menu item to update
   * @param prepTime the new preparation time in minutes
   */
  public void setMenuItemPrepTime(MenuItem item, int prepTime) {
    item.setPrepTime(prepTime);
  }

  /**
   * Updates category of menu item.
   *
   * @param item     the menu item to update
   * @param category the new category to set
   */
  public void setMenuItemCategory(MenuItem item, String category) {
    item.setCategory(category);
  }

  /**
   * Add allergen to menu item.
   *
   * @param item     the menu item to update
   * @param allergen the allergen to add
   */
  public void addAllergenToMenuItem(MenuItem item, Allergen allergen) {
    item.addAllergen(allergen);
  }

  /**
   * Add dietary tag to a menu item.
   *
   * @param item the menu item to update
   * @param tag  the dietary tag to add
   */
  public void addDietaryTagToMenuItem(MenuItem item, DietaryTag tag) {
    item.addDietaryTag(tag);
  }

  // USER STORY ISSUE 83:

  /**
   * Returns all waiters currently working from a list of staff.
   *
   * @param allStaff The full list of staff members.
   * @return A list of Waiter objects who are currently working.
   */
  public List<Waiter> getWorkingWaiters(List<Staff> allStaff) {
    return allStaff.stream()
      .filter(s -> s instanceof Waiter && s.isWorking())
      .map(s -> (Waiter) s)
      .collect(Collectors.toList());
  }

  /**
   * Returns all kitchen staff currently working from a list of staff.
   *
   * @param allStaff The full list of staff members.
   * @return A list of KitchenStaff objects who are currently working.
   */
  public List<KitchenStaff> getWorkingKitchenStaff(List<Staff> allStaff) {
    return allStaff.stream()
      .filter(s -> s instanceof KitchenStaff && s.isWorking())
      .map(s -> (KitchenStaff) s)
      .collect(Collectors.toList());
  }

  /**
   * Calculates the total value from a list of orders.
   *
   * @param orders The list of orders to sum.
   * @return The total sales as a double.
   */
  public double getTotalSales(List<Order> orders) {
    return orders.stream()
      .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
      .flatMap(o -> o.getItems().stream())
      .mapToDouble(i -> i.getItem().getPrice() * i.getQuantity())
      .sum();
  }

  /**
   * Return all orders handled by a specific waiter's table assignments.
   *
   * @param waiter    The waiter to retrieve sales for.
   * @param allOrders The full list of orders.
   * @return A list of delivered orders associated with the waiter.
   */
  public List<Order> getOrdersByWaiter(Waiter waiter, List<Order> allOrders) {
    return allOrders.stream()
      .filter(o -> o.getStatus() == OrderStatus.DELIVERED // Only consider delivered orders
          && o.getTable() != null
          && waiter.equals(o.getTable().getWaiter()))
      .collect(Collectors.toList());
  }

  /**
   * Calculates the total sales attributed to a specific waiter.
   *
   * @param waiter    The waiter to calculate sales for.
   * @param allOrders The full list of orders.
   * @return The total sales value for that waiter.
   */
  public double getWaiterSales(Waiter waiter, List<Order> allOrders) {
    return getTotalSales(getOrdersByWaiter(waiter, allOrders));
  }

}