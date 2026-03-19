package uk.ac.rhul.cs2810.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;
import uk.ac.rhul.cs2810.model.BasketItem;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.model.OrderStatus;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;

/**
 * Controller for /order endpoint to add menuItem and Order.
 */
@RestController
@RequestMapping("/order")
public class OrderController {

  private final MenuItemRepository itemRepo;
  private final OrderRepository orderRepo;

  /**
   * Constructor for the controller.
   *
   * @param itemRepo menuItem repository
   * @param orderRepo order repository
   */
  public OrderController(MenuItemRepository itemRepo, OrderRepository orderRepo) {
    this.itemRepo = itemRepo;
    this.orderRepo = orderRepo;
  }

  /**
   * Gets the current order, if none exists make one.
   *
   * @return Order
   */
  @GetMapping("/current")
  public Order getCurrentOrder() {
    for (Order order : orderRepo.findAll()) {
      return order; // return first existing order
    }
    // no orders exist, create one
    return orderRepo.save(new Order());
  }

  /**
   * Method to obtain items in order.
   *
   * @param orderId of order to get items from
   * @return Collection of the items id to use in JS
   */
  @GetMapping("/{orderId}/items")
  public List<BasketItem> getOrderItems(@PathVariable long orderId) {
    List<BasketItem> result = new ArrayList<>();
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));

    List<OrderItem> items = order.getItems();
    for (OrderItem orderItem : items) {
      BasketItem basketitem = new BasketItem(orderItem.getItem().getId(),
          orderItem.getItem().getName(), orderItem.getItem().getPrice(), orderItem.getQuantity());
      result.add(basketitem);
    }
    return result;
  }

  /**
   * Endpoint to add an orderItem.
   *
   * @param itemId item to add an menuItem to
   * @throws NoMenuItemAvailable if menuItem doesnt exist
   */
  @PutMapping("/{orderId}/addItem/{itemId}/{quantity}")
  public Order addItem(@PathVariable long orderId, @PathVariable long itemId,
      @PathVariable int quantity) throws NoMenuItemAvailable {

    Order order = orderRepo.findById(orderId).orElseGet(() -> {
      Order newOrder = new Order();
      return orderRepo.save(newOrder);
    });

    if (order == null) {
      order = new Order();
      order = orderRepo.save(order);
    }

    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("MenuItem not found"));

    order.addItem(item, quantity);

    return orderRepo.save(order);
  }

  /**
   * Endpoint to remove an orderitem from order.
   *
   * @param orderId id or order to access
   * @param itemId of item to remove
   * @param quantity how much to remove
   * @return order with removed item
   */
  @PutMapping("/{orderId}/removeItem/{itemId}/{quantity}")
  public Order removeItem(@PathVariable long orderId, @PathVariable long itemId,
      @PathVariable int quantity) throws NoMenuItemAvailable {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("OrderItem not found"));
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("MenuItem not found"));

    order.removeItem(item, quantity);
    return orderRepo.save(order);
  }

  /**
   * Endpoint to clear order items list.
   *
   * @param orderId of order to clear items from
   * @return order with an empty item list
   */
  @PutMapping("/{orderId}/removeAll")
  public Order removeAllItems(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("OrderItem not found"));
    order.getItems().clear();

    return orderRepo.save(order);
  }

  /**
   * Endpoint to fetch the total price of basket items.
   *
   * @param orderId to fetch total price from
   * @return float of total price
   */
  @GetMapping("/{orderId}/getTotalPrice")
  public float calculateTotal(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("OrderItem not found"));

    return (float) order.calculateTotal();
  }

  /**
   * Returns all orders with PENDING or SENT status for the kitchen confirmation view. Orders are
   * sorted oldest-first so the most urgent orders appear at the top.
   *
   * @return list of pending and sent orders sorted by time placed
   */
  @GetMapping("/pending")
  public List<Order> getPendingOrders() {
    List<Order> pending = new ArrayList<>();

    for (Order order : orderRepo.findAll()) {
      if (order.getStatus() == null || order.getStatus() == OrderStatus.PENDING
          || order.getStatus() == OrderStatus.SENT) {
        pending.add(order);
      }
    }

    pending.sort((a, b) -> {
      if (a.getOrderTime() == null) {
        return 1;
      }
      if (b.getOrderTime() == null) {
        return -1;
      }
      return a.getOrderTime().compareTo(b.getOrderTime());
    });

    return pending;
  }

  /**
   * Confirms an order by setting its status to PREPARING. Called by kitchen staff when they begin
   * preparing the order.
   *
   * @param orderId the id of the order to confirm
   * @return the updated Order
   * @throws RuntimeException if no order is found with the given id
   */
  @PutMapping("/{orderId}/confirm")
  public Order confirmOrder(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));

    order.setStatus(OrderStatus.PREPARING);
    return orderRepo.save(order);
  }

  /**
   * Marks an order as CANCELLED when one or more items are unavailable. Called by kitchen staff
   * when they cannot fulfil the order.
   *
   * @param orderId the id of the order to mark as unavailable
   * @return the updated Order
   * @throws RuntimeException if no order is found with the given id
   */
  @PutMapping("/{orderId}/unavailable")
  public Order markOrderUnavailable(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));

    order.setStatus(OrderStatus.CANCELLED);
    return orderRepo.save(order);
  }


}
