package uk.ac.rhul.cs2810.model;

/*
 * exception class for when no order is available
 */
public class NoOrderAvaliable extends Exception {

  public NoOrderAvaliable(String message, Throwable cause) {
    super(message, cause);
  }
}
