package uk.ac.rhul.cs2810.controller;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.model.OrderItemId;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.OrderItemRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;

/**
 * OrderItemController class.
 */
@RestController
@RequestMapping("/orderItem")
public class OrderItemController {

  private final OrderItemRepository orderItemRepo;
  private final OrderRepository orderRepo;
  private final MenuItemRepository itemRepo;

  /**
   * OrderItemController constructor.
   *
   * @param orderItemRepo orderitem repository
   * @param orderRepo order repository
   * @param itemRepo menuitem repository
   */
  public OrderItemController(OrderItemRepository orderItemRepo, OrderRepository orderRepo,
      MenuItemRepository itemRepo) {
    this.orderItemRepo = orderItemRepo;
    this.orderRepo = orderRepo;
    this.itemRepo = itemRepo;
  }

  /**
   * Endpoint to add a note to an orderitem.
   *
   * @param note string which contains details
   * @param orderId id of the Order
   * @param itemId id of the MenuItem
   * @return Orderitem repoistory with an updated note
   */
  @PostMapping("/{orderId}/{itemId}/{itemName}/setNote/{note}")
  public OrderItem addNote(@PathVariable String note, @PathVariable long orderId,
      @PathVariable long itemId, @PathVariable String itemName) {

    OrderItemId id = new OrderItemId(orderId, itemId, itemName);

    OrderItem orderItem =
        orderItemRepo.findById(id).orElseThrow(() -> new RuntimeException("orderItem not found"));

    if (orderItem.getNotes().equals("none")) {
      orderItem.setNotes(note);
    } else {
      orderItem.setNotes(orderItem.getNotes() + ", " + note);
    }

    return orderItemRepo.save(orderItem);
  }

}
