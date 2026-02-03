package uk.ac.rhul.cs2810.model;

/**
 * exception class for when no order is available
 */
public class NoOrderAvailable extends Exception {

  /**
   * Constructs a new NoOrderAvailable exception with the specified detail message and cause.
   *
   * @param message the detail message
   */
  public NoOrderAvailable(String message) {
    super(message);
  }
}
