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

/**
 * Controller for handling Stripe payment and making checkout sessions.
 */
@RestController
@RequestMapping("/checkout")
public class PaymentController {

  @Value("${stripe.api.key}")
  private String stripeApiKey;

  private final OrderController orderController;

  /**
   * Constructor for PaymentController.
   *
   * @param orderController the OrderController used to fetch order info/items
   */
  public PaymentController(OrderController orderController) {
    this.orderController = orderController;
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
        long priceInPence = (long) (item.getPrice() * 100);

        String fullItemName = item.getName();
        String name;
        String modifications;

        Pattern p = Pattern.compile("^(.+?)\\s*\\((.+)\\)$");
        Matcher m = p.matcher(fullItemName);

        if (m.matches()) {
          name = m.group(1);
          modifications = m.group(2);
        } else {
          name = fullItemName;
          modifications = null;
        }

        System.out.println(name);
        stripeLineItems
            .add(SessionCreateParams.LineItem.builder().setQuantity((long) item.getQuantity())
                .setPriceData(SessionCreateParams.LineItem.PriceData.builder().setCurrency("gbp")
                    .setUnitAmount(priceInPence)
                    .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                        .setName(name).setDescription(modifications).build())
                    .build())
                .build());
      }

      long thirtyMinutes = Instant.now().plus(30, ChronoUnit.MINUTES).getEpochSecond();

      SessionCreateParams params =
          SessionCreateParams.builder().setMode(SessionCreateParams.Mode.PAYMENT)
              .setExpiresAt(thirtyMinutes)
              .setSuccessUrl("http://localhost:2810/success.html?session_id={CHECKOUT_SESSION_ID}")
              .setCancelUrl("http://localhost:2810/cancel.html?session_id={CHECKOUT_SESSION_ID}")
              .putMetadata("order_id", String.valueOf(orderId))
              .addAllLineItem(stripeLineItems)
              .build();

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
      RequestOptions requestOptions = RequestOptions.builder()
          .setApiKey(stripeApiKey)
          .build();

      Session session = Session.retrieve(sessionId, requestOptions);

      if ("paid".equals(session.getPaymentStatus())) {
        String orderIdStr = session.getMetadata().get("order_id");
        long orderId = Long.parseLong(orderIdStr);

        boolean isSuccessful = orderController.pay(orderId);

        if (!isSuccessful) {
          return ResponseEntity.internalServerError().body("Error with Order");
        }

        String transactionId = session.getPaymentIntent();

        return ResponseEntity.ok(Map.of(
          "message", "Payment verified successfully!",
          "transactionId", transactionId,
          "orderId", orderId
        ));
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
      RequestOptions requestOptions = RequestOptions.builder()
          .setApiKey(stripeApiKey)
          .build();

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
