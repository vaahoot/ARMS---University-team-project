package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Represents a Manager member of staff.
 * Managers can adjust the menu to keep it updated (SP4).
 * Managers can view employee data including sales (SP4).
 * Managers can manage prices to maintain a 60% profit margin (SP4).
 */
@Entity
@Table(name = "Manager")
public class Manager extends Staff {

  private static final double MINIMUM_PROFIT_MARGIN = 0.60;

  /**
   * Default constructor for Manager.
   */
  public Manager() {
    super();
    this.setPermissions(UserStatus.MANAGER);
  }

  /**
   * Constructor for Manager with name and working status.
   *
   * @param name      The name of the manager.
   * @param isWorking Whether the manager is currently working.
   */
  public Manager(String name, boolean isWorking) {
    super(name, isWorking);
    this.setPermissions(UserStatus.MANAGER);
  }

  /**
   * Constructor for Manager with id, name and working status.
   *
   * @param id        The id of the manager.
   * @param name      The name of the manager.
   * @param isWorking Whether the manager is currently working.
   */
  public Manager(Long id, String name, boolean isWorking) {
    super(id, name, isWorking);
    this.setPermissions(UserStatus.MANAGER);
  }

  // ── Menu management ────────────────────────────────────────────────────────

  /**
   * Adds a new item to the menu.
   *
   * @param menu The menu to update.
   * @param item The item to add.
   */
  public void addMenuItem(Menu menu, MenuItem item) {
    menu.addItem(item);
  }

  /**
   * Removes an existing item from the menu.
   *
   * @param menu The menu to update.
   * @param item The item to remove.
   * @return true if removed successfully, false if item was not found.
   */
  public boolean removeMenuItem(Menu menu, MenuItem item) {
    return menu.removeItem(item);
  }

  /**
   * Updates the availability of a menu item.
   *
   * @param item      The menu item to update.
   * @param available The new availability status.
   */
  public void setMenuItemAvailability(MenuItem item, boolean available) {
    item.setAvailable(available);
  }

  /**
   * Updates the price of a menu item if it satisfies the minimum profit margin.
   * Throws an IllegalArgumentException if the price would breach the 60% margin.
   *
   * @param item     The menu item to update.
   * @param newPrice The proposed new price.
   * @throws IllegalArgumentException if the price falls below the minimum profit margin.
   */
  public void setMenuItemPrice(MenuItem item, double newPrice) {
    if (!isPriceAboveMargin(item, newPrice)) {
      throw new IllegalArgumentException(
        "Price of " + newPrice + " for item '" + item.getName()
        + "' does not meet the minimum 60% profit margin. "
        + "Minimum price required: " + getMinimumPrice(item)
      );
    }
    item.setPrice(newPrice);
  }

  /**
   * Updates the name of a menu item.
   *
   * @param item    The menu item to update.
   * @param newName The new name.
   */
  public void setMenuItemName(MenuItem item, String newName) {
    item.setName(newName);
  }

  /**
   * Updates the calories of a menu item.
   *
   * @param item     The menu item to update.
   * @param calories The new calorie count.
   */
  public void setMenuItemCalories(MenuItem item, int calories) {
    item.setCalories(calories);
  }

  /**
   * Updates the preparation time of a menu item.
   *
   * @param item     The menu item to update.
   * @param prepTime The new prep time in minutes.
   */
  public void setMenuItemPrepTime(MenuItem item, int prepTime) {
    item.setPrepTime(prepTime);
  }

  /**
   * Updates the category of a menu item.
   *
   * @param item     The menu item to update.
   * @param category The new category (e.g. "main", "dessert").
   */
  public void setMenuItemCategory(MenuItem item, String category) {
    item.setCategory(category);
  }

  /**
   * Adds an allergen to a menu item.
   *
   * @param item     The menu item to update.
   * @param allergen The allergen to add.
   */
  public void addAllergenToMenuItem(MenuItem item, Allergen allergen) {
    item.addAllergen(allergen);
  }

  /**
   * Adds a dietary tag to a menu item.
   *
   * @param item The menu item to update.
   * @param tag  The dietary tag to add.
   */
  public void addDietaryTagToMenuItem(MenuItem item, DietaryTag tag) {
    item.addDietaryTag(tag);
  }

  /**
   * Calculates the profit margin for a menu item at a given price.
   * Profit margin = (price - cost) / price.
   *
   * @param item  The menu item to evaluate.
   * @param price The price to evaluate against.
   * @return The profit margin as a value between 0 and 1.
   */
  public double calculateProfitMargin(MenuItem item, double price) {
    if (price <= 0) {
      return 0;
    }
    return (price - item.getCost()) / price;
  }

  /**
   * Returns the current profit margin of a menu item at its existing price.
   *
   * @param item The menu item to evaluate.
   * @return The profit margin as a value between 0 and 1.
   */
  public double getCurrentProfitMargin(MenuItem item) {
    return calculateProfitMargin(item, item.getPrice());
  }

  /**
   * Checks whether a given price satisfies the minimum 60% profit margin for an item.
   *
   * @param item  The menu item to check.
   * @param price The price to check.
   * @return true if the margin is met, false otherwise.
   */
  public boolean isPriceAboveMargin(MenuItem item, double price) {
    return calculateProfitMargin(item, price) >= MINIMUM_PROFIT_MARGIN;
  }

  /**
   * Calculates the minimum price required to meet the 60% profit margin for an item.
   * Margin = (price - cost) / price => price = cost / (1 - margin).
   *
   * @param item The menu item to evaluate.
   * @return The minimum price as a double, rounded to 2 dp.
   */
  public double getMinimumPrice(MenuItem item) {
    double minPrice = item.getCost() / (1 - MINIMUM_PROFIT_MARGIN);
    return Math.round(minPrice * 100.0) / 100.0;
  }

  /**
   * Returns all menu items whose current price does not meet the 60% profit margin.
   *
   * @param menu The menu to audit.
   * @return A list of menu items that are priced below the minimum margin.
   */
  public List<MenuItem> getItemsBelowMargin(Menu menu) {
    return menu.getItems().stream()
      .filter(item -> !isPriceAboveMargin(item, item.getPrice()))
      .collect(Collectors.toList());
  }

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
   * Calculates the total sales value from a list of orders.
   * Only considers orders that have been delivered.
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
   * Returns all orders handled by a specific waiter's table assignments.
   * Only considers orders that have been delivered.
   *
   * @param waiter    The waiter to retrieve sales for.
   * @param allOrders The full list of orders.
   * @return A list of delivered orders associated with the waiter.
   */
  public List<Order> getOrdersByWaiter(Waiter waiter, List<Order> allOrders) {
    return allOrders.stream()
      .filter(o -> o.getStatus() == OrderStatus.DELIVERED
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