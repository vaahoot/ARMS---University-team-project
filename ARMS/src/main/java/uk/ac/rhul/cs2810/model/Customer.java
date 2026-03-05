package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.util.List;

/**
 * Class which contains customer information.
 */
@Entity
@Table(name = "customer")
public class Customer {

  @Id
  @GeneratedValue
  private int id;

  private String name;

  @ManyToOne
  @JoinColumn(name = "table_id")
  private RestaurantTable table;

  private UserStatus status;

  /** Empty constructor. **/
  public Customer() {
    this.status = UserStatus.CUSTOMER;
  }

  /** Constructor. **/
  public Customer(int id, String name, RestaurantTable table) {
    this.id = id;
    this.name = name;
    this.table = table;
    this.status = UserStatus.CUSTOMER;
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

  /**
   * Method to obtain the order status for a specific order.
   *
   * @param order to get order status from
   * @return status of the order
   */
  public OrderStatus requestOrderStatus(Order order) {
    OrderStatus status = order.getStatus();
    return status;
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

  public UserStatus getStatus() {
    return status;
  }

  public void setStatus(UserStatus status) {
    this.status = status;
  }

}
