package uk.ac.rhul.cs2810.model;

/*
 * exception class for when no order is available
 */
public class NoOrderAvailable extends Exception {

  public NoOrderAvailable(String message, Throwable cause) {
    super(message, cause);
  }
}
