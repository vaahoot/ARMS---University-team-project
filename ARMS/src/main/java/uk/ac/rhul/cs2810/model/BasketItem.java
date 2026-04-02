package uk.ac.rhul.cs2810.model;

/**
 * Simple class to store basket details which are fetched from server.
 */
public class BasketItem {

  private long id;
  private String name;
  private double price;
  private int quantity;

  /**
   * Default constructor.
   */
  public BasketItem() {}

  /**
   * Constructor for BasketItem class that represents the orderItem object.
   *
   * @param id Id of the orderItem that it is representing.
   * @param name Name of the orderItem that it is representing.
   * @param price Price of the orderItem that it is representing.
   * @param quantity Quantity of the orderItem that it is representing.
   */
  public BasketItem(long id, String name, double price, int quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }

  public long getId() {
    return id;
  }

  public void setId(long id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }

  public double getPrice() {
    return price;
  }

  public void setPrice(double price) {
    this.price = price;
  }

  public int getQuantity() {
    return quantity;
  }

  public void setQuantity(int quantity) {
    this.quantity = quantity;
  }
}