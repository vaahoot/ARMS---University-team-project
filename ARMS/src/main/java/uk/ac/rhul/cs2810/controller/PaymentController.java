package uk.ac.rhul.cs2810.controller;

import com.stripe.Stripe;
import com.stripe.model.checkout.Session;
import com.stripe.net.RequestOptions;
import com.stripe.param.checkout.SessionCreateParams;
import com.stripe.param.checkout.SessionExpireParams;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.BasketItem;
import uk.ac.rhul.cs2810.model.Ingredient;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.repository.MenuItemRepository;

/**
 * Controller for handling Stripe payment and making checkout sessions.
 */
@RestController
@RequestMapping("/checkout")
public class PaymentController {

  @Value("${stripe.api.key}")
  private String stripeApiKey;

  private final OrderController orderController;
  private final MenuItemRepository itemRepo;

  /**
   * Constructor for PaymentController.
   *
   * @param orderController the OrderController used to fetch order info/items
   * @param itemRepo the MenuItemRepository
   */
  public PaymentController(OrderController orderController, MenuItemRepository itemRepo) {
    this.orderController = orderController;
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

        float price = (float) menuItem.getPrice();
        String description = null;

        // parse the edited text if present
        Pattern pattern = Pattern.compile("^(.+?)\\s*\\(Edited:\\s*(.+)\\)$");
        Matcher matcher = pattern.matcher(item.getName());

        if (matcher.matches()) {
          String modifications = matcher.group(2); // second side of edited name
          description = modifications;
          // calculate extra cost by matching parsed quantities against default ingredients
          for (String splitModifications : modifications.split(",")) {
            splitModifications = splitModifications.trim(); // keep splitting until only values
            String[] parts = splitModifications.split(" ", 2);
            if (parts.length < 2) { // skips if unable to split properly
              continue;
            }

            int savedQty = Integer.parseInt(parts[0]);
            String ingName = parts[1].trim();

            Ingredient ingredientsStream = menuItem.getIngredients().stream()
                .filter(items -> items.getName().equalsIgnoreCase(ingName)).findFirst()
                .orElse(null);

            // add prices of each additional ingredient from the filter
            if (ingredientsStream != null && savedQty > ingredientsStream.getQuantity()) {
              price += (savedQty - ingredientsStream.getQuantity())
                  * ingredientsStream.getPricePerUnit();
            }
          }
        }

        long priceInPence = (long) (price * 100);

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
}
