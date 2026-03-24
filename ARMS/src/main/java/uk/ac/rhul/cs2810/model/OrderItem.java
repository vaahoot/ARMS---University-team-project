package uk.ac.rhul.cs2810.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.time.Duration;

/**
 * public class for the OrderItem.
 */
@Entity
@Table(name = "order_item")
public class OrderItem {

  @EmbeddedId
  private OrderItemId id;

  @MapsId("orderId")
  @ManyToOne
  @JsonBackReference
  @JoinColumn(name = "order_id", nullable = false)
  private Order order;

  @ManyToOne
  @MapsId("itemId")
  @JoinColumn(name = "item_id", nullable = false)
  MenuItem item;

  int quantity = 1;
  private String notes = "none";

  @Transient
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
  public OrderItem(Order order, MenuItem item, int quantity) {
    this.order = order;
    this.item = item;
    this.quantity = quantity;
    this.id = new OrderItemId(order.getId(), item.getId(), item.getName());
    this.timeToMake = Duration.ofSeconds(item.getPrepTime());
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

  /**
   * Setter method for orderitem id.
   *
   * @param id to change to
   */
  public void setId(OrderItemId id) {
    this.id = id;
  }

  /**
   * Getter method for id.
   *
   * @return id
   */
  public OrderItemId getId() {
    return this.id;
  }

  public String getNotes() {
    return notes;
  }

  public void setNotes(String notes) {
    this.notes = notes;
  }

}

