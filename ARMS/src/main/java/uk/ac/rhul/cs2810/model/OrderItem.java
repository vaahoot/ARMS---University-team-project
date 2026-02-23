package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.Duration;

/**
 * public class for the OrderItem.
 */
@Entity
@Table(name = "order_item")
public class OrderItem {
  @Id
  @GeneratedValue
  long id;

  @ManyToOne
  @JoinColumn(name = "order_id")
  private Order order;

  @OneToOne
  @JoinColumn(name = "menu_item")
  MenuItem item;

  int quantity;

  private Duration timeToMake;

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

    timeToMake = Duration.ofSeconds(item.getPrepTime());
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
   * Getter method for the order orderitem exists to.
   *
   * @return order class
   */
  public Order getOrder() {
    return order;
  }

  /**
   * Setter method for Order parent class.
   *
   * @param order which orderitem belongs to
   */
  public void setOrder(Order order) {
    this.order = order;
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

