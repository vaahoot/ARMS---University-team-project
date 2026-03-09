package uk.ac.rhul.cs2810.controller;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.exception.NoMenuItemAvailable;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.model.OrderItemId;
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
   * Endpoint to add an orderItem.
   *
   * @param itemId item to add an menuItem to
   * @throws NoMenuItemAvailable if menuItem doesnt exist
   */
  @PutMapping("/{orderId}/addItem/{itemId}/{quantity}")
  public Order addItem(@PathVariable long orderId, @PathVariable long itemId,
      @PathVariable int quantity) throws NoMenuItemAvailable {

    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
    MenuItem item =
        itemRepo.findById(itemId).orElseThrow(() -> new RuntimeException("MenuItem not found"));

    if (order.getId() == 0L) {
      orderRepo.save(order);
    }

    order.addItem(item, quantity);

    return orderRepo.save(order);
  }
}
