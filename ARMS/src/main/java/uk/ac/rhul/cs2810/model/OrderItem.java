package uk.ac.rhul.cs2810.model;

/**
 * public class for the OrderItem.
 */
public class OrderItem {
  MenuItem item;
  int quantity;

  /**
   * Empty constructor.
   */
  public OrderItem() {

  }

  /**
   * Constructor for the OrderItem class.
   *
   * @param item which is being ordered
   * @param quantity of item
   */
  public OrderItem(MenuItem item, int quantity) {
    this.item = item;
    this.quantity = quantity;
  }

  /**
   * Getter method for the order item.
   *
   * @return item that orderitem corresponds to
   */
  public MenuItem getItem() {
    return item;
  }

  /**
   * Setter method for the order item.
   *
   * @param item to replace previous
   */
  public void setItem(MenuItem item) {
    this.item = item;
  }

  /**
   * Getter method for the quantity of item.
   *
   * @return quantity of item
   */
  public int getQuantity() {
    return quantity;
  }

  /**
   * Setter method for the items quantity.
   *
   * @param quantity to update the orderitem to
   */
  public void setQuantity(int quantity) {
    this.quantity = quantity;
  }


}

