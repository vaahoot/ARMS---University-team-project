package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class which contains Order information.
 */
public class Order {
  int number;
  Table table;
  private List<OrderItem> items;
  OrderStatus status;
  // DateTime orderTime;
  // DateTime deliveryTime

  /**
   * Empty constructor class
   */
  public Order() {}

  /**
   * Constructor method.
   *
   * @param number Table number
   * @param table The pointer to the tables Table class
   * @param items Order items
   */
  public Order(int number, Table table) {
    this.number = number;
    this.table = table;
    this.items = new ArrayList<OrderItem>();
    status = OrderStatus.SENT;

    // ordertime stuff
  }

  /**
   * Get method for table Number.
   *
   * @return the table number.
   */
  public int getNumber() {
    return number;
  }

  /**
   * Setter method for the table's number.
   *
   * @param number to change the table to
   */
  public void setNumber(int number) {
    this.number = number;
  }

  /**
   * Getter method for the tables class.
   *
   * @return the Table class the table's assigned to
   */
  public Table getTable() {
    return table;
  }

  /**
   * Setter method for the Tables class.
   *
   * @param table to change the class pointer to
   */
  public void setTable(Table table) {
    this.table = table;
  }

  /**
   * Getter method for the orders item list.
   *
   * @return order items
   */
  public List<OrderItem> getItems() {
    return items;
  }

  /**
   * Setter method for the Order item list.
   *
   * @param items arraylist containing menuitems
   */
  public void setItems(List<OrderItem> items) {
    this.items = items;
  }

  /**
   * Getter method for the orders status.
   *
   * @return order status
   */
  public OrderStatus getStatus() {
    return status;
  }

  /**
   * Setter method for the order status .
   *
   * @param status of the order
   */
  public void setStatus(OrderStatus status) {
    this.status = status;
  }



}
