package uk.ac.rhul.cs2810.controller;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;
import uk.ac.rhul.cs2810.model.BasketItem;
import uk.ac.rhul.cs2810.model.Customer;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.model.OrderItemId;
import uk.ac.rhul.cs2810.model.OrderStatus;
import uk.ac.rhul.cs2810.model.RestaurantTable;
import uk.ac.rhul.cs2810.repository.CustomerRepository;
import uk.ac.rhul.cs2810.repository.IngredientRepository;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.OrderItemRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;
import uk.ac.rhul.cs2810.repository.RestaurantTableRepository;

/**
 * Controller for /order endpoint to add menuItem and Order.
 */
@RestController
@RequestMapping("/order")
public class OrderController {

  private final MenuItemRepository itemRepo;
  private final OrderItemRepository orderItemRepo;
  private final OrderRepository orderRepo;
  private final RestaurantTableRepository tableRepo;
  private final CustomerRepository customerRepo;
  private final IngredientRepository ingredientRepo;

  /**
   * Constructor for the controller.
   *
   * @param itemRepo menuItem repository
   * @param orderRepo order repository
   * @param tableRepo table repository
   * @param customerRepo customer repository
   * @param ingredientRepo ingredient repository
   * @param orderItemRepo order item repository
   */
  public OrderController(MenuItemRepository itemRepo, OrderRepository orderRepo,
      RestaurantTableRepository tableRepo, CustomerRepository customerRepo,
      IngredientRepository ingredientRepo, OrderItemRepository orderItemRepo) {
    this.itemRepo = itemRepo;
    this.orderRepo = orderRepo;
    this.tableRepo = tableRepo;
    this.customerRepo = customerRepo;
    this.ingredientRepo = ingredientRepo;
    this.orderItemRepo = orderItemRepo;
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
   * Method to correctly add an order.
   *
   * @param request body sent from frontend.
   */
  @PostMapping("/createOrder")
  public ResponseEntity<?> createOrder(@RequestBody Map<String, Long> request) {
    Long tableId = request.get("table_id");
    if (tableId == null || tableId <= 0) {
      return ResponseEntity.badRequest().body("Table ID is required!");
    }

    RestaurantTable table = tableRepo.findById(tableId).orElse(null);
    if (table == null) {
      return ResponseEntity.badRequest().body("Table doesn't exist");
    }

    Long customerId = request.get("customer_id");
    Customer customer = null;

    if (customerId != null && customerId > 0) {
      customer = customerRepo.findById(customerId).orElse(null);
      if (customer == null) {
        return ResponseEntity.badRequest().body("Customer doesn't exist");
      }
    }

    Order order = new Order();
    LocalDateTime orderTime = LocalDateTime.now();
    OrderStatus status = OrderStatus.PENDING;

    order.setTable(table);
    order.setCustomer(customer);
    order.setOrderTime(orderTime);
    order.setStatus(status);
    orderRepo.save(order);

    return ResponseEntity.ok(order);
  }

  /**
   * Internal method to mark order as paid.
   *
   * @param orderId id of the order.
   */
  public boolean pay(long orderId) {
    Order order = orderRepo.findById(orderId).orElse(null);

    if (order == null) {
      return false;
    }

    order.setStatus(OrderStatus.SENT);
    order.setIsPaid(true);
    orderRepo.save(order);

    return true;
  }

  /**
   * Endpoint to remove incomplete orders from the database.
   *
   * @param orderId for order to check
   * @return a repo with a pending order entry removed
   */
  @PutMapping("/{orderId}/cancel")
  public ResponseEntity<?> cancelOrder(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));

    LocalDateTime now = LocalDateTime.now();
    LocalDateTime orderTime = order.getOrderTime();

    if (orderTime == null) {
      orderRepo.delete(order);
    }

    Duration duration = Duration.between(orderTime, now);

    if (duration.toMinutes() > 30 && !order.getIsPaid()) {
      orderRepo.delete(order);
    }
    return ResponseEntity.ok(Map.of("message", "Order cancelled"));
  }

  /**
   * Endpoint to obtain all orders which have a certain customerId.
   *
   * @param customerId to fetch orders containing
   * @return a list of type Long containing all orderIds which include said customer
   */
  @GetMapping("/{customerId}/getorders")
  public List<Long> getOrdersByCustomer(@PathVariable long customerId) {
    List<Long> orderIds = new ArrayList<>();
    for (Order order : orderRepo.findAll()) {
      if (order.getCustomer() != null && order.getCustomer().getId() == customerId) {
        orderIds.add(order.getId());
      }
    }
    return orderIds;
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
      BasketItem basketitem = new BasketItem(orderItem.getId().getItemId(),
          orderItem.getId().getItemName(), orderItem.getItem().getPrice(), orderItem.getQuantity());
      result.add(basketitem);
    }
    return result;
  }

  /**
   * Endpoint to add an orderItem.
   *
   * @param orderId order item to add item into
   * @param itemId item to add an menuItem to
   * @param itemName the name of the item being added, to check against
   * @throws NoMenuItemAvailable if menuItem doesnt exist
   */
  @PutMapping("/{orderId}/{itemName}/addItem/{itemId}/{quantity}")
  public Order addItem(@PathVariable long orderId, @PathVariable String itemName,
      @PathVariable long itemId, @PathVariable int quantity) throws NoMenuItemAvailable {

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
    if (itemName.equals(item.getName())) {
      order.addItem(item, quantity);
    } else {
      MenuItem customItem = new MenuItem();
      customItem.setId(item.getId());
      customItem.setName(itemName);
      customItem.setCategory(item.getCategory());
      customItem.setCalories(item.getCalories());
      customItem.setPrice(item.getPrice());
      customItem.setCost(item.getCost());
      customItem.setPrepTime(item.getPrepTime());
      customItem.setAvailable(item.isAvailable());
      order.addItem(customItem, quantity);

    }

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
  @PutMapping("/{orderId}/removeItem/{itemId}/{quantity}/{name}")
  public Order removeItem(@PathVariable long orderId, @PathVariable long itemId,
      @PathVariable int quantity, @PathVariable String name) throws NoMenuItemAvailable {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("MenuItem not found"));

    OrderItemId id = new OrderItemId(orderId, itemId, name);
    OrderItem orderItem =
        orderItemRepo.findById(id).orElseThrow(() -> new RuntimeException("OrderItem not found"));

    order.removeOrderItem(orderItem, quantity);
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
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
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
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("order not found"));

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
      if (order.getStatus() == null || order.getStatus() == OrderStatus.PREPARING
          || order.getStatus() == OrderStatus.SENT
          || order.getStatus() == OrderStatus.PENDING)  {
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
   * Returns all orders with PREPARING status for the kitchen to see. The order life cycle is
   * designed to have Preparing orders only visible to Kitchen, while Pending is the orders that are
   * in process of payment in stripe, Sent is the orders that are waiting to be confirmed by
   * Waiters, Ready is orders that are ready to be delivered by waiters.
   *
   * @return list of orders with status preparing sorted by time.
   */
  @GetMapping("/preparing")
  public List<Order> getPreparingOrders() {
    List<Order> preparing = new ArrayList<>();

    for (Order order : orderRepo.findAll()) {
      if (order.getStatus() == OrderStatus.PREPARING) {
        preparing.add(order);
      }
    }

    preparing.sort((a, b) -> {
      if (a.getOrderTime() == null) {
        return 1;
      }
      if (b.getOrderTime() == null) {
        return -1;
      }
      return a.getOrderTime().compareTo(b.getOrderTime());
    });

    return preparing;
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

  /**
   * Gets all orders that have a table of tableId.
   *
   * @param tableId the tableId to sort orders by.
   * @return all orders that have a tableId that was specified.
   */
  @GetMapping("/table/{tableId}")
  public List<Order> getOrdersByTable(@PathVariable long tableId) {
    List<Order> result = new ArrayList<>();
    for (Order order : orderRepo.findAll()) {
      if (order.getTable() != null && order.getTable().getId() == tableId) {
        result.add(order);
      }
    }
    return result;
  }

  /**
   * Sets an order to the status passed through in the endpoint request. To set an order to
   * delivered, use "/{orderId}/deliver" instead. If the status is attempted to be DELIVERED, an
   * error will be thrown as this function does not correctly do to the requirements for setting the
   * order to delivered.
   *
   * @param orderId the id of the order to update the status of.
   * @param body the status to set the order to.
   * @return 200 OK if status is correctly set, 404 error if invalid status requested or order not
   *         found.
   */
  @PutMapping("/{orderId}/status")
  public ResponseEntity<?> updateOrderStatus(@PathVariable long orderId,
      @RequestBody Map<String, String> body) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
    String newStatus = body.get("status");
    try {
      OrderStatus tempStatus = OrderStatus.valueOf(newStatus);
      if (tempStatus == OrderStatus.DELIVERED) {
        throw new IllegalArgumentException();
      }
      order.setStatus(tempStatus);
      orderRepo.save(order);
      return ResponseEntity.ok(order);
    } catch (IllegalArgumentException e) {
      return ResponseEntity.badRequest().body("Invalid status: " + newStatus);
    }
  }

  /**
   * Sets an order to delivered, correctly starting its deliveredAt time. End point is split this
   * way as this /deliver is used a lot, having it separate to the above is better to not have
   * errors occurring with endpoint calls.
   *
   * @param orderId the id of the order to set to delivered.
   * @return 200 OK if the status is correctly set, 404 error if order not found.
   */
  @PutMapping("/{orderId}/deliver")
  public ResponseEntity<?> deliverOrder(@PathVariable long orderId) {
    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
    order.setStatus(OrderStatus.DELIVERED);
    order.setDeliveredAt(LocalDateTime.now());
    orderRepo.save(order);
    return ResponseEntity.ok(order);
  }


}


