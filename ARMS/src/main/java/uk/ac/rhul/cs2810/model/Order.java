package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class which contains Order information.
 */
public class Order {
  int id;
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
  public Order(int id, Table table) {
    this.id = id;
    this.table = table;
    this.items = new ArrayList<OrderItem>();
    status = OrderStatus.PENDING;

    // ordertime stuff
  }

  // METHODS

  /**
   * Method to add an item to the orderlist.
   *
   * @param item to add to order
   */
  void addItem(MenuItem item, int quantity) {
    boolean exists = false;
    if (item != null) {
    }
    for (OrderItem orderItem : items) {
      if (items.contains(orderItem.getItem()) && !exists) {
        orderItem.setQuantity(orderItem.getQuantity() + 1);
        exists = true;
      }
      if (!exists) {
        OrderItem orderItemToAdd = new OrderItem(item, quantity);
        items.add(orderItemToAdd);
      }
    }
  }

  /**
   * Method to remove item from orders.
   *
   * @param item to remove
   */
  void removeItem(MenuItem item, int quantity) {
    for (OrderItem itemToRemove : items) {
      if (items.contains(item)) {
        if (quantity >= itemToRemove.getQuantity())
          items.remove(itemToRemove);
        else {
          itemToRemove.setQuantity(itemToRemove.getQuantity() - quantity);
        }
      }
    }
  }

  /**
   * Method to calculate total of items in order.
   *
   * @return float of total price
   */
  float calculateTotal() {
    float total = 0;
    for (OrderItem item : items) {
      if (item.getQuantity() <= 0) {
        total += 0;
      } else {
        total += (item.getItem().getPrice() * item.getQuantity());
      }
    }
    return total;
  }

  /**
   * Method to submit an order.
   */
  void submitOrder() {
    // TODO
  }

  // GETTERS & SETTERS
  /**
   * Get method for table Number.
   *
   * @return the table number.
   */
  public int getNumber() {
    return id;
  }

  /**
   * Setter method for the table's number.
   *
   * @param number to change the table to
   */
  public void setNumber(int id) {
    this.id = id;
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
