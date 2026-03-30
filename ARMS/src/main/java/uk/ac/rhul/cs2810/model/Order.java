
package uk.ac.rhul.cs2810.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.apache.catalina.Session;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;

/**
 * Class which contains Order information.
 */
@Entity
@Table(name = "restaurant_order")
public class Order {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private long id;

  @ManyToOne
  @JoinColumn(name = "table_id")
  private RestaurantTable table;

  @ManyToOne
  @JoinColumn(name = "customer_id")
  private Customer customer;

  @JsonManagedReference
  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<OrderItem> items = new ArrayList<>();

  @Enumerated(EnumType.STRING)
  private OrderStatus status;

  @Column(nullable = false)
  private boolean isPaid = false;

  private LocalDateTime createdAt;
  private LocalDateTime deliveredAt;

  @Column(name = "session_id", nullable = true)
  private String sessionId;

  @JsonIgnore
  @ManyToOne
  @JoinColumn(name = "waiter_id")
  private Waiter waiter;

  /**
   * Empty constructor class.
   */
  public Order() {}

  /**
   * Constructor method.
   *
   * @param id of table
   * @param table The pointer to the tables Table class
   */
  public Order(long id, RestaurantTable table) {
    this.id = id;
    this.table = table;
    this.items = new ArrayList<OrderItem>();
    status = OrderStatus.PENDING;
    setSessionId(null);

  }

  // METHODS

  /**
   * Method to add an item to the orderlist.
   *
   * @param item to add to order
   * @param quantity of quantity
   * @throws NoMenuItemAvailable if menuItem doesnt exist
   */
  public void addItem(MenuItem item, int quantity) throws NoMenuItemAvailable {
    if (item == null) {
      throw new NoMenuItemAvailable("No Menu Item Specified!");
    }
    if (quantity <= 0) {
      return;
    }
    for (OrderItem orderItem : items) {
      if (orderItem.getItem().equals(item)) {
        orderItem.setQuantity(orderItem.getQuantity() + quantity);
        return;
      }
    }

    OrderItem newItem = new OrderItem(this, item, quantity);
    items.add(newItem);

  }

  /**
   * Method to remove item from orders.
   *
   * @param item to remove
   * @param quantity of item
   */
  public void removeItem(MenuItem item, int quantity) throws NoMenuItemAvailable {
    if (item != null) {
      for (OrderItem itemToRemove : items) {
        if (itemToRemove.getItem().equals(item)) {
          if (quantity >= itemToRemove.getQuantity()) {
            items.remove(itemToRemove);
            return;
          }
          itemToRemove.setQuantity(itemToRemove.getQuantity() - quantity);
          return;
        }
      }
    }
    throw new NoMenuItemAvailable("Menu Item not found!");
  }

  /**
   * Method to remove orderItem from orders.
   *
   * @param item to remove as OrderItem
   * @param quantity of item as int
   */
  public void removeOrderItem(OrderItem item, int quantity) throws NoMenuItemAvailable {
    if (item != null) {
      for (OrderItem itemToRemove : items) {
        if (itemToRemove.equals(item)) {
          if (quantity >= itemToRemove.getQuantity()) {
            items.remove(itemToRemove);
            return;
          }
          itemToRemove.setQuantity(itemToRemove.getQuantity() - quantity);
          return;
        }
      }
    }
    throw new NoMenuItemAvailable("Menu Item not found!");
  }

  /**
   * Method to calculate total of items in order.
   *
   * @return float of total price
   */
  public double calculateTotal() {
    double total = 0.0;
    for (OrderItem item : items) {
      total += (item.getItem().getPrice() * item.getQuantity());
    }

    // force 2dp
    total = Math.round(total * 100.0f) / 100.0f;

    return total;
  }

  /**
   * Method to submit an order.
   */
  void submitOrder() {
    Waiter waiterToSend = table.getWaiter();
    waiterToSend.getReadyOrders().add(this);
    setStatus(OrderStatus.PENDING);
    createdAt = LocalDateTime.now();

  }

  // GETTERS & SETTERS
  /**
   * Get method for table Number.
   *
   * @return id of the table number.
   */
  public long getId() {
    return id;
  }

  /**
   * Setter method for the table's number.
   *
   * @param id to change to
   */
  public void setId(long id) {
    this.id = id;
  }

  /**
   * Getter method for the tables class.
   *
   * @return table class the table's assigned to
   */
  public RestaurantTable getTable() {
    return table;
  }

  /**
   * Setter method for the Tables class.
   *
   * @param table to change the class pointer to
   */
  public void setTable(RestaurantTable table) {
    this.table = table;
  }

  /**
   * Getter method for the orders item list.
   *
   * @return items in order
   */
  public List<OrderItem> getItems() {
    return items;
  }

  /**
   * Setter method for the Order item list.
   *
   * @param items arraylist containing menuitems
   */
  public void setItems(List<OrderItem> items) {
    this.items = items;
  }

  /**
   * Getter method for the orders status.
   *
   * @return status of order
   */
  public OrderStatus getStatus() {
    return status;
  }

  /**
   * Setter method for the order status .
   *
   * @param status of the order
   */
  public void setStatus(OrderStatus status) {
    this.status = status;
  }

  /**
   * Getter method for the orders customer.
   *
   * @return customer of the order
   */
  public Customer getCustomer() {
    return customer;
  }

  /**
   * Setter method for the orders customer.
   *
   * @param customer to change to
   */
  public void setCustomer(Customer customer) {
    this.customer = customer;
  }

  /**
   * Setter method for the time of the order.
   *
   * @param time of the order
   */
  public void setOrderTime(LocalDateTime time) {
    createdAt = time;
  }


  /**
   * Getter method for the time of order.
   *
   * @return time of the order placed
   */
  public LocalDateTime getOrderTime() {
    return createdAt;
  }

  /**
   * Getter method for deliveredAtTime.
   *
   * @return deliveryTime
   */
  public LocalDateTime getDeliveredAt() {
    return deliveredAt;
  }

  /**
   * Setter method for the deliveredAt time.
   *
   * @param deliveredAt time to change to
   */
  public void setDeliveredAt(LocalDateTime deliveredAt) {
    this.deliveredAt = deliveredAt;
  }

  /**
   * Getter method for the paid boolean.
   */
  public boolean getIsPaid() {
    return isPaid;
  }

  /**
   * Setter method for the paid boolean.
   *
   * @param isPaid condition
   */
  public void setIsPaid(boolean isPaid) {
    this.isPaid = isPaid;
  }

  public String getSessionId() {
    return sessionId;
  }

  public void setSessionId(String sessionId) {
    this.sessionId = sessionId;
  }
}
