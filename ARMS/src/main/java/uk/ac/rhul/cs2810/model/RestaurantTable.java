package uk.ac.rhul.cs2810.model;

/**
 * Class for a table in the restaurant.
 */
public class RestaurantTable {
  private int id; // Table number
  private Waiter waiter;

  /**
   * Empty constuctor.
   */
  public RestaurantTable() {}

  /**
   * Constructor for Table object.
   *
   * @param id Table number.
   */
  public RestaurantTable(int id, Waiter waiter) {
    this.id = id;
    this.waiter = waiter;
  }

  // Getters and Setters.
  public int getId() {
    return id;
  }

  public void setId(int id) {
    this.id = id;
  }

  public Waiter getWaiter() {
    return waiter;
  }

  public void setWaiter(Waiter waiter) {
    this.waiter = waiter;
  }
}
