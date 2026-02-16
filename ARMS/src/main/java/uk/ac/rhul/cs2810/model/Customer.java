package uk.ac.rhul.cs2810.model;

import java.util.List;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;
import uk.ac.rhul.cs2810.exception.NoOrderAvailable;

/**
 * Class which contains customer information.
 */
public class Customer {

  private int id;
  private String name;
  private Table table;



  /** Empty constructor. **/
  public Customer() {}

  /**
   * Customer constructor.
   *
   * @param id of the customer
   * @param name of the customer
   * @param table they are sat at
   */
  public Customer(int id, String name, Table table) {
    this.id = id;
    this.name = name;
    this.table = table;
  }



  /**
   * Methods from the UML.
   *
   * @param menu which is wished to be viewed
   * @return MenuItem list corresponding to menu
   */
  public List<MenuItem> viewMenu(Menu menu) throws NoMenuItemAvailable {
    if (menu != null) {
      return menu.listAvailableItems();
    }
    throw new NoMenuItemAvailable("No Menu Items within this list!");
  }

  /**
   * Place order.
   *
   * @param order which is being placed
   */
  public void placeOrder(Order order) throws NoOrderAvailable {
    if (table != null) {
      if (order == null) {
        throw new NoOrderAvailable("No Order specified!");
      }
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
