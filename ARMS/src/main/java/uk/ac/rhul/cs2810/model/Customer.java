package uk.ac.rhul.cs2810.model;

import java.util.List;

/**
 * Class which contains customer information.
 */
public class Customer {

  private int id;
  private String name;
  private RestaurantTable table;



  /** Empty constructor. **/
  public Customer() {}

  /** Constructor. **/
  public Customer(int id, String name, RestaurantTable table) {
    this.id = id;
    this.name = name;
    this.table = table;
  }




  // Methods from the UML.
  /** View Menu Items. **/
  public List<MenuItem> viewMenu(Menu menu) {
    return menu.listAvailableItems();
  }

  /** Place order. **/
  public void placeOrder(Order order) {
    if (order == null || table == null) {
      return;
    }

    order.setTable(table);
    order.setStatus(OrderStatus.PENDING);

    // TODO: table.addOrder(order); --> in table class??

    Waiter waiter = table.getWaiter();
    if (waiter == null) {
      return;
    }

    waiter.addAlert(new Alert(AlertType.ORDER, table));
    // TODO: waiter.confirmOrder()
  }

  /** Call waiter. **/
  public void callWaiter() {
    // TODO: will finish later because of waiter class
    if (table == null) {
      return;
    }

    Waiter waiter = table.getWaiter();
    if (waiter == null) {
      return;
    }

    Alert alert = new Alert(AlertType.CALL_WAITER, table);
    waiter.addAlert(alert);
  }




  // Getters and setters.
  public int getId() {
    return id;
  }

  public void setId(int id) {
    this.id = id;
  }

  public RestaurantTable getTable() {
    return table;
  }

  public void setTable(RestaurantTable table) {
    this.table = table;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

}
