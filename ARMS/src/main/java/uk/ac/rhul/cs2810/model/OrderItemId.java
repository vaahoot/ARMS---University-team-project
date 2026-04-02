package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

/**
 * Class which contains the ID definitions for Order and OrderItem.
 */
@Embeddable
public class OrderItemId implements Serializable {

  @Column(name = "order_id")
  private long orderId;

  @Column(name = "item_id")
  private long itemId;

  private String itemName;

  /**
   * Default constructor.
   */
  public OrderItemId() {}

  /**
   * Constructor to create an OrderItemId object.
   *
   * @param orderId long OrderID to use.
   * @param itemId long ItemID to use.
   */
  public OrderItemId(long orderId, long itemId, String itemName) {
    this.orderId = orderId;
    this.itemId = itemId;
    this.setItemName(itemName);
  }


  // getters and setters
  public long getOrderId() {
    return orderId;
  }

  public void setOrderId(long orderId) {
    this.orderId = orderId;
  }

  public long getItemId() {
    return itemId;
  }

  public void setItemId(long itemId) {
    this.itemId = itemId;
  }

  public String getItemName() {
    return itemName;
  }

  public void setItemName(String itemName) {
    this.itemName = itemName;
  }

  @Override
  public boolean equals(Object o) {
    if (this == o) {
      return true;
    }
    if (!(o instanceof OrderItemId)) {
      return false;
    }
    OrderItemId that = (OrderItemId) o;
    return (this.orderId == that.orderId && this.itemId == that.itemId)
        && (Objects.equals(this.getItemName(), that.getItemName()));
  }

  @Override
  public int hashCode() {
    return Objects.hash(orderId, itemId, getItemName());
  }

}
