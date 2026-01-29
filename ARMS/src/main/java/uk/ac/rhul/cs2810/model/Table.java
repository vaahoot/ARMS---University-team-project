package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class for a table in the restaurant.
 */
public class Table {
  private int id; // Table number
  private List<Order> orders;

  /**
   * Empty constuctor.
   */
  public Table() {}

  /**
   * Constructor for Table object.
   *
   * @param id Table number.
   */
  public Table(int id) {
    this.id = id;
    this.orders = new ArrayList<>();
  }

  /**
   * Add an Order to the table.
   *
   * @param order Order added.
   * @throws DuplicateOrderException if order is already in the list.
   */
  public void addOrder(Order order) {
    this.orders.add(order);
  }

  // Getters and Setters.
  public int getId() {
    return id;
  }

  public void setId(int id) {
    this.id = id;
  }

  public List<Order> getOrders() {
    return orders;
  }
}
