package uk.ac.rhul.cs2810.model;

/**
 * Class for Alert systems.
 */
public class Alert {

  private AlertType type;
  private int id;
  private RestaurantTable table;
  // private final LocalDateTime time;

  private static int nextId = 1;

  /** Constructor. **/
  public Alert(AlertType type, RestaurantTable table) {
    this.type = type;
    this.id = nextId;
    this.table = table;
    // this.time = LocalDateTime.now()
  }

  public AlertType getType() {
    return type;
  }

  public int getId() {
    return id;
  }

  public RestaurantTable getTable() {
    return table;
  }

}
