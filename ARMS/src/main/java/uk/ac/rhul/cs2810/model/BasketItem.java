package uk.ac.rhul.cs2810.model;

public class BasketItem {
  public long id;
  public String name;
  public double price;
  public int quantity;

  public BasketItem(long id, String name, double price, int quantity) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.quantity = quantity;
  }
}
