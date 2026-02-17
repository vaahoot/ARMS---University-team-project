package uk.ac.rhul.cs2810.model;

/**
 * Class for a table in the restaurant.
 */
public class Table {
  private int id; // Table number
  private Waiter waiter;

  /**
   * Empty constuctor.
   */
  public Table() {}

  /**
   * Constructor for Table object.
   *
   * @param id Table number.
   */
  public Table(int id, Waiter waiter) {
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
