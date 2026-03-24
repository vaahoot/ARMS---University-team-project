package uk.ac.rhul.cs2810.model;

/**
 * Helper class to store a refund request.
 */
public class RefundRequest {
  private String sessionId;
  private Long userId;
  private Long orderId;

  public RefundRequest() {}

  /**
   * Constructor.
   */
  public RefundRequest(String sessionId, Long userId, Long orderId) {
    this.sessionId = sessionId;
    this.userId = userId;
    this.orderId = orderId;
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

}
