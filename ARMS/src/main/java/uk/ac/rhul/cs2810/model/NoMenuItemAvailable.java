package uk.ac.rhul.cs2810.model;

/*
 * exception class for when a Menu Item is not available 
 */
public class NoMenuItemAvailable extends Exception {

  public NoMenuItemAvailable(String message, Throwable cause) {
    super(message, cause);
  }
}
