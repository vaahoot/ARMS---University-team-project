package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class which contains customer information.
 */
public class Customer {

  String name;
  // Table table;
  private List<Order> orders;


  // Empty constructor.
  public Customer() {}

  //
  public Customer(String name) {
    this.name = name;
    this.orders = new ArrayList<>();
  }



  // Getters and setters.
  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public List<Order> getOrders() {
    return orders;
  }

  public void setOrders(List<Order> orders) {
    this.orders = orders;
  }
}
