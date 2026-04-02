package uk.ac.rhul.cs2810.model;

import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * Helper class to store a refund request.
 */
public class RefundRequest {
  @NotNull(message = "Session ID required")
  private String sessionId;

  @NotNull(message = "User ID required")
  private Long userId;

  @NotNull(message = "Order ID required")
  private Long orderId;

  // These can be nullable since they might use default values.
  private Long amount;
  private String reason;
  private List<RefundItem> items;

  /**
   * Helper class for singular refund items.
   */
  public static class RefundItem {
    private long itemId;
    private String itemName;

    /**
     * Default constructor.
     */
    public RefundItem() {}

    /**
     * Getter method for item id.
     *
     * @return Long of the itemid
     */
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
  }

  /**
   * Empty constructor.
   */
  public RefundRequest() {}

  /**
   * Constructor.
   *
   * @param sessionId String of the stripe sessionId
   * @param userId Long of the users id
   * @param orderId Long of the orders id
   * @param amount Long of the price to refund
   * @param reason String containing an enum of a refund reason
   */
  public RefundRequest(String sessionId, Long userId, Long orderId, Long amount, String reason) {
    this.sessionId = sessionId;
    this.userId = userId;
    this.orderId = orderId;
    this.amount = amount;
    this.reason = reason;
  }

  public String getSessionId() {
    return sessionId;
  }

  public void setSessionId(String sessionId) {
    this.sessionId = sessionId;
  }

  public Long getUserId() {
    return userId;
  }

  public void setUserId(Long userId) {
    this.userId = userId;
  }

  public Long getOrderId() {
    return orderId;
  }

  public void setOrderId(Long orderId) {
    this.orderId = orderId;
  }

  public Long getAmount() {
    return amount;
  }

  public void setAmount(Long amount) {
    this.amount = amount;
  }

  public String getReason() {
    return reason;
  }

  public void setReason(String reason) {
    this.reason = reason;
  }

  public List<RefundItem> getItems() {
    return items;
  }

  public void setItems(List<RefundItem> items) {
    this.items = items;
  }

}
