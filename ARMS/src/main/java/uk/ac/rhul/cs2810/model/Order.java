package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class which contains Order information.
 */
public class Order {
  int number;
  Table table;
  private List<MenuItem> items = new ArrayList<MenuItem>();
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
    status = OrderStatus.SENT;

    // ordertime stuff
  }

}
