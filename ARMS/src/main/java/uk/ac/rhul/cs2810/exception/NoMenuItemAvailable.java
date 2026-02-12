package uk.ac.rhul.cs2810.exception;

/**
 * Exception thrown when no menu item is available.
 */
public class NoMenuItemAvailable extends Exception {

  /**
   * Constructs a new NoMenuItemAvailable exception with the specified detail message.
   *
   * @param message the detail message
   */
  public NoMenuItemAvailable(String message) {
    super(message);
  }
}