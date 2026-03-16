package uk.ac.rhul.cs2810.controller;

import com.stripe.Stripe;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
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
    Stripe.apiKey = stripeApiKey;

    try {
      List<BasketItem> basketItems = orderController.getOrderItems(orderId);
      List<SessionCreateParams.LineItem> stripeLineItems = new ArrayList<>();

      for (BasketItem item : basketItems) {
        long priceInPence = (long) (item.price * 100);

        stripeLineItems.add(SessionCreateParams.LineItem.builder().setQuantity((long) item.quantity)
            .setPriceData(SessionCreateParams.LineItem.PriceData.builder().setCurrency("gbp")
                .setUnitAmount(priceInPence)
                .setProductData(SessionCreateParams.LineItem.PriceData.ProductData.builder()
                    .setName(item.name).build())
                .build())
            .build());
      }

      // Need to make success page, it will open when the payment goes through.
      // Probably change menu.html redirect to checkout.html later, this opens if the user presses
      // the back arrow.
      SessionCreateParams params =
          SessionCreateParams.builder().setMode(SessionCreateParams.Mode.PAYMENT)
              .setSuccessUrl("http://localhost:2810/success.html")
              .setCancelUrl("http://localhost:2810/cancel.html").addAllLineItem(stripeLineItems)
              .build();

      Session session = Session.create(params);
      return ResponseEntity.ok(Map.of("url", session.getUrl()));

    } catch (Exception e) {
      return ResponseEntity.internalServerError().body("Stripe Error: " + e.getMessage());
    }
  }
}
