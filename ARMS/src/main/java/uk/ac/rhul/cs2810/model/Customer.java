package uk.ac.rhul.cs2810.model;

import java.util.List;

/**
 * Class which contains customer information.
 */
public class Customer {

  private int id;
  private String name;
  private Table table;



  /** Empty constructor. **/
  public Customer() {}

  /** Constructor. **/
  public Customer(int id, String name, Table table) {
    this.id = id;
    this.name = name;
    this.table = table;
  }



  /** Methods from the UML. **/
  public List<MenuItem> viewMenu(Menu menu) {
    if (menu != null) {
      return menu.listAvailableItems();
    }
    return null;
  }

  /** Place order. **/
  public void placeOrder(Order order) {
    if (table != null) {
      order.setTable(this.getTable());
      order.submitOrder();
      return;
    }
  }

  /** Call waiter. **/
  public void callWaiter() {
    Alert newAlert = new Alert(AlertType.CALL_WAITER, this.getTable());
    if (!(table.getWaiter().getAlerts().contains(newAlert))) {
      table.getWaiter().getAlerts().add(newAlert);
    }
    return;
  }



  // Getters and setters.
  public int getId() {
    return id;
  }

  public void setId(int id) {
    this.id = id;
  }

  public Table getTable() {
    return table;
  }

  public void setTable(Table table) {
    this.table = table;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

}
