package uk.ac.rhul.cs2810.controller;

import com.stripe.model.Charge;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Refund;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.RefundCreateParams;
import com.stripe.param.RefundCreateParams.Reason;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.checkout.SessionExpireParams;
import jakarta.validation.Valid;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import uk.ac.rhul.cs2810.model.BasketItem;
import uk.ac.rhul.cs2810.model.Ingredient;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderItem;
import uk.ac.rhul.cs2810.model.OrderStatus;
import uk.ac.rhul.cs2810.model.RefundRequest;
import uk.ac.rhul.cs2810.model.User;
import uk.ac.rhul.cs2810.model.UserStatus;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;
import uk.ac.rhul.cs2810.repository.UserRepository;

/**
 * Controller for handling Stripe payment and making checkout sessions.
 */
@RestController
@RequestMapping("/checkout")
public class PaymentController {

  @Value("${stripe.api.key}")
  private String stripeApiKey;

  private final OrderController orderController;

  private final OrderRepository orderRepo;
  private final UserRepository userRepo;
  private final MenuItemRepository itemRepo;

  /**
   * Constructor for PaymentController.
   *
   * @param orderController the OrderController used to fetch order info/items
   * @param itemRepo the MenuItemRepository
   * @param userRepo the User Repository
   * @param orderRepo OrderRepository
   */

  public PaymentController(OrderController orderController, OrderRepository orderRepo,
      UserRepository userRepo, MenuItemRepository itemRepo) {
    this.orderController = orderController;
    this.orderRepo = orderRepo;
    this.userRepo = userRepo;
    this.itemRepo = itemRepo;
  }

  /**
   * Creates a stripe checkout session for a given order id.
   *
   * @param orderId to create session
   * @return ResponseEntity containing stripe session url
   */
  @PostMapping("/createSession/{orderId}")
  public ResponseEntity<?> createCheckoutSession(@PathVariable long orderId) {
    try {
      List<BasketItem> basketItems = orderController.getOrderItems(orderId);
      List<SessionCreateParams.LineItem> stripeLineItems = new ArrayList<>();

      for (BasketItem item : basketItems) {
        MenuItem menuItem = itemRepo.findById(item.getId())
            .orElseThrow(() -> new RuntimeException("MenuItem not found"));

        long priceInPence = calculateItemPriceInPence(menuItem, item.getName(), 1);

        // get description for Stripe display
        String description = null;
        Pattern pattern = Pattern.compile("^(.+?)\\s*\\(Edited:\\s*(.+)\\)$");
        Matcher matcher = pattern.matcher(item.getName());
        if (matcher.matches()) {
          description = matcher.group(2);
        }

        stripeLineItems
            .add(SessionCreateParams.LineItem.builder().setQuantity((long) item.getQuantity())
                .setPriceData(SessionCreateParams.LineItem.PriceData.builder().setCurrency("gbp")
                    .setUnitAmount(priceInPence)
                    .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                        .setName(matcher.matches() ? matcher.group(1) : item.getName())
                        .setDescription(description).build())
                    .build())
                .build());
      }

      long thirtyMinutes = Instant.now().plus(30, ChronoUnit.MINUTES).getEpochSecond();

      SessionCreateParams params = SessionCreateParams.builder()
          .setMode(SessionCreateParams.Mode.PAYMENT).setExpiresAt(thirtyMinutes)
          .setSuccessUrl("http://localhost:2810/success.html?session_id={CHECKOUT_SESSION_ID}")
          .setCancelUrl("http://localhost:2810/cancel.html?session_id={CHECKOUT_SESSION_ID}")
          .putMetadata("order_id", String.valueOf(orderId)).addAllLineItem(stripeLineItems).build();

      RequestOptions requestOptions = RequestOptions.builder().setApiKey(stripeApiKey).build();

      Session session = Session.create(params, requestOptions);
      Order order =
          orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));
      order.setSessionId(session.getId());
      orderRepo.save(order);

      return ResponseEntity.ok(Map.of("url", session.getUrl()));


    } catch (Exception e) {
      return ResponseEntity.internalServerError().body("Stripe Error: " + e.getMessage());
    }
  }

  /**
   * Verifying the payment.
   *
   * @param sessionId id of the stripe session.
   */
  @GetMapping("/verify/{sessionId}")
  public ResponseEntity<?> verify(@PathVariable String sessionId) {
    try {
      RequestOptions requestOptions = RequestOptions.builder().setApiKey(stripeApiKey).build();

      Session session = Session.retrieve(sessionId, requestOptions);

      if ("paid".equals(session.getPaymentStatus())) {
        String orderIdStr = session.getMetadata().get("order_id");
        long orderId = Long.parseLong(orderIdStr);

        boolean isSuccessful = orderController.pay(orderId);

        if (!isSuccessful) {
          return ResponseEntity.internalServerError().body("Error with Order");
        }

        String transactionId = session.getPaymentIntent();

        return ResponseEntity.ok(Map.of("message", "Payment verified successfully!",
            "transactionId", transactionId, "orderId", orderId));
      } else {
        return ResponseEntity.badRequest().body(Map.of("message", "Payment not complete."));
      }

    } catch (Exception e) {
      return ResponseEntity.internalServerError()
          .body(Map.of("message", "Verification failed: " + e.getMessage()));
    }
  }

  /**
   * Expire session.
   *
   * @param sessionId id of the stripe session.
   */
  @GetMapping("/expire/{sessionId}")
  public ResponseEntity<?> expire(@PathVariable String sessionId) {
    try {
      RequestOptions requestOptions = RequestOptions.builder().setApiKey(stripeApiKey).build();

      Session session = Session.retrieve(sessionId, requestOptions);

      SessionExpireParams params = SessionExpireParams.builder().build();
      session.expire(params, requestOptions);

      return ResponseEntity.ok(Map.of("message", "Session expired successfuly"));

    } catch (Exception e) {
      return ResponseEntity.internalServerError()
          .body("Error expiring the session" + e.getMessage());
    }
  }

  /**
   * Issue a refund.
   *
   * @param request JSON body containing : {@code userId} (Long) - ID of the user initiating the
   *        refund. {@code sessionId} (String) - Stripe session ID. {@code orderId} (Long) - ID of
   *        the order to refund. {@code amount} - The amount in pennies to refund. {@code reason} -
   *        Refund Reason, one of: fraudulent, duplicate, requested_by_customer. {@code items}
   *        (List<RefundItem>) - optional list of items to remove instead.
   */
  @PostMapping("/refund")
  public ResponseEntity<?> fullRefund(@Valid @RequestBody RefundRequest request) {
    try {
      User user = userRepo.findById(request.getUserId())
          .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "User not found"));

      UserStatus permissions = user.getPermissions();
      if (permissions != UserStatus.ADMIN && permissions != UserStatus.MANAGER
          && permissions != UserStatus.WAITER) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", "Access denied"));
      }

      Long orderId = request.getOrderId();
      Order order = orderRepo.findById(orderId).orElseThrow(
          () -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Order doesn't exist"));

      if (!order.getIsPaid()) {
        return ResponseEntity.badRequest().body(
            Map.of("message", "Cannot issue refund, payment for this order has not been complete"));
      }

      if (order.getStatus() == OrderStatus.REFUNDED || order.getStatus() == OrderStatus.CANCELLED) {
        return ResponseEntity.badRequest()
            .body(Map.of("message", "Order has already been refunded"));
      }

      String sessionId = order.getSessionId();
      if (sessionId == null) {
        return ResponseEntity.badRequest()
            .body(Map.of("message", "No session found for this order"));
      }

      RequestOptions requestOptions = RequestOptions.builder().setApiKey(stripeApiKey).build();
      Session session = Session.retrieve(sessionId, requestOptions);

      String orderIdFromSession = session.getMetadata().get("order_id");
      if (!String.valueOf(orderId).equals(orderIdFromSession)) {
        return ResponseEntity.badRequest().body(Map.of("message", "Session does not match order"));
      }

      PaymentIntent paymentIntent =
          PaymentIntent.retrieve(session.getPaymentIntent(), requestOptions);
      Charge charge = Charge.retrieve(paymentIntent.getLatestCharge(), requestOptions);

      long alreadyRefunded = charge.getAmountRefunded();
      long refundable = session.getAmountTotal() - alreadyRefunded;

      // if specific items provided, calculate amount from those instead
      List<RefundRequest.RefundItem> refundItems = request.getItems();
      if (refundItems != null && !refundItems.isEmpty()) {
        long calculatedAmount = 0;
        for (OrderItem orderItem : order.getItems()) {
          boolean matched =
              refundItems.stream().anyMatch(ri -> ri.getItemId() == orderItem.getId().getItemId()
                  && ri.getItemName().equals(orderItem.getId().getItemName()));
          if (!matched) {
            continue;
          }
          MenuItem menuItem = itemRepo.findById(orderItem.getId().getItemId()).orElse(null);
          if (menuItem == null) {
            continue;
          }
          calculatedAmount += calculateItemPriceInPence(menuItem, orderItem.getId().getItemName(),
              orderItem.getQuantity());
        }
        request.setAmount(calculatedAmount);
      }

      // check refuns value
      Long amount = Optional.ofNullable(request.getAmount()).orElse(refundable);
      if (amount <= 0) {
        return ResponseEntity.badRequest()
            .body(Map.of("message", "Refund amount must be greater than zero"));
      }
      if (amount > refundable) {
        return ResponseEntity.badRequest()
            .body(Map.of("message", "Refund amount exceeds the remaining refundable amount"));
      }

      Reason reason = Optional.ofNullable(request.getReason()).map(Reason::valueOf)
          .orElse(Reason.REQUESTED_BY_CUSTOMER);

      RefundCreateParams params = RefundCreateParams.builder().setAmount(amount).setReason(reason)
          .setPaymentIntent(session.getPaymentIntent()).build();

      Refund refund = Refund.create(params, requestOptions);
      String status = refund.getStatus();

      if ("succeeded".equals(status)) {
        if (refundable == amount) {
          order.setStatus(OrderStatus.REFUNDED);
        } /**
           * else { order.setStatus(OrderStatus.PARTIALLY_REFUNDED); }
           **/
        orderRepo.save(order);

        return ResponseEntity
            .ok(Map.of("message", "Refund success", "refundId", refund.getId(), "status", status));
      } else {
        return ResponseEntity.badRequest().body("Refund Failed");
      }

    } catch (ResponseStatusException e) {
      return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason()));
    } catch (Exception e) {
      return ResponseEntity.internalServerError()
          .body(Map.of("message", "Error refunding the payment: " + e.getMessage()));
    }
  }


  private long calculateItemPriceInPence(MenuItem menuItem, String itemName, int quantity) {
    float itemPrice = (float) menuItem.getPrice();

    Pattern pattern = Pattern.compile("^(.+?)\\s*\\(Edited:\\s*(.+)\\)$");
    Matcher matcher = pattern.matcher(itemName);

    if (matcher.matches()) {
      String modifications = matcher.group(2);
      for (String mod : modifications.split(",")) {
        mod = mod.trim();
        String[] parts = mod.split(" ", 2);
        if (parts.length < 2) {
          continue;
        }

        int savedQty = Integer.parseInt(parts[0]);
        String ingName = parts[1].trim();

        Ingredient ingredient = menuItem.getIngredients().stream()
            .filter(i -> i.getName().equalsIgnoreCase(ingName)).findFirst().orElse(null);

        if (ingredient != null && savedQty > ingredient.getQuantity()) {
          itemPrice += (savedQty - ingredient.getQuantity()) * ingredient.getPricePerUnit();
        }
      }
    }

    return (long) (itemPrice * 100) * quantity;
  }
}
