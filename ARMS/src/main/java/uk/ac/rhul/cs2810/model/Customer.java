package uk.ac.rhul.cs2810.model;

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
  public MenuItem[] viewMenu(Menu menu) {

    // return menu.listAvailableItems; --> needed in menu
    return null;
  }

  /** Place order. **/
  public void placeOrder(Order order) {
    if (table != null) {
      // table.addOrder(order);
      return;
    }
  }

  /** Call waiter. **/
  public void callWaiter() {
    // will finish later because of table/waiter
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
