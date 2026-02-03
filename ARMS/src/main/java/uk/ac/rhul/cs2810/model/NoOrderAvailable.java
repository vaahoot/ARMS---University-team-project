package uk.ac.rhul.cs2810.model;

/*
 * exception class for when no order is available
 */
public class NoOrderAvailable extends Exception {

  /**
   * Constructs a new NoOrderAvailable exception with the specified detail message and cause.
   *
   * @param message the detail message
   * @param cause the cause of the exception
   */
  public NoOrderAvailable(String message, Throwable cause) {
    super(message, cause);
  }
}
