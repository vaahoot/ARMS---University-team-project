package uk.ac.rhul.cs2810.exception;

/**
 * Exception thrown when a duplicate order is detected in the system.
 */
public class DuplicateOrderException extends Exception {

  /**
   * Constructs a new DuplicateOrderException exception with the specified detail message.
   *
   * @param message the detail message
   */
  public DuplicateOrderException(String message) {
    super(message);
  }
}