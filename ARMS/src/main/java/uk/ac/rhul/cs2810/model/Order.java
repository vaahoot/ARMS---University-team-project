package uk.ac.rhul.cs2810.model;

import java.time.LocalDateTime;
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
  LocalDateTime orderTime;
  // DateTime deliveryTime

  /**
   * Empty constructor class.
   */
  public Order() {}

  /**
   * Constructor method.
   *
   * @param id of table
   * @param table The pointer to the tables Table class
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
   * @param MenuItem to add to order
   * @param int of quantity
   */
  void addItem(MenuItem item, int quantity) {
    if (item == null || quantity <= 0) {
      return;
    }
    for (OrderItem orderItem : items) {
      if (orderItem.getItem().equals(item)) {
        orderItem.setQuantity(orderItem.getQuantity() + 1);
        return;
      }
    }

    OrderItem orderItemToAdd = new OrderItem(item, quantity);
    items.add(orderItemToAdd);
  }

  /**
   * Method to remove item from orders.
   *
   * @param MenuItem to remove
   * @param int of quantity
   */
  void removeItem(MenuItem item, int quantity) {
    if (item != null) {
      for (OrderItem itemToRemove : items) {
        if (itemToRemove.getItem().equals(item)) {
          if (quantity >= itemToRemove.getQuantity()) {
            items.remove(itemToRemove);
            return;
          }
          itemToRemove.setQuantity(itemToRemove.getQuantity() - quantity);
          return;
        }
      }
    }

  }

  /**
   * Method to calculate total of items in order.
   *
   * @return float of total price
   */
  double calculateTotal() {
    double total = 0.0;
    for (OrderItem item : items) {
      if (item.getQuantity() <= 0) {
        total += 0;
      } else {
        total += (item.getItem().getPrice() * item.getQuantity());
      }
    }

    // force 2dp
    total = Math.round(total * 100.0f) / 100.0f;

    return total;
  }

  /**
   * Method to submit an order.
   */
  void submitOrder() {
    // UNCOMMENT WHEN WAITERSTAFF EXISTS
    /*
     * Waiter waiterToSend = table.getAssignedWaiter(); waiterToSend.getReadyOrders().add(this);
     * setStatus(OrderStatus.PENDING);
     */
  }

  // GETTERS & SETTERS
  /**
   * Get method for table Number.
   *
   * @return id of the table number.
   */
  public int getId() {
    return id;
  }

  /**
   * Setter method for the table's number.
   *
   * @param id to change to
   */
  public void setId(int id) {
    this.id = id;
  }

  /**
   * Getter method for the order time.
   *
   * @return LocalDateTime of when the order was placed
   */
  public LocalDateTime getOrderTime() {
    return orderTime;
  }

  /**
   * Setter method for the order time.
   *
   * @param orderTime to set the time to
   */
  public void setOrderTime(LocalDateTime orderTime) {
    this.orderTime = orderTime;
  }

  /**
   * Getter method for the tables class.
   *
   * @return table class the table's assigned to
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
   * @return items in order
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
   * @return status of order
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
