package uk.ac.rhul.cs2810.model;

/**
 * Simple class to store basket details which are fetched from server.
 */
public class BasketItem {
  public long id;
  public String name;
  public double price;
  public int quantity;

  /**
   * Constructor for BasketItem class.
   *
   * @param id orderitem pointer
   * @param name orderitem name
   * @param price orderitem price
   * @param quantity of orderitem
   */
  public BasketItem(long id, String name, double price, int quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }
}
