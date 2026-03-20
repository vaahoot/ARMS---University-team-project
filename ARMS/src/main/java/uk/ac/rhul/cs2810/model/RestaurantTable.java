package uk.ac.rhul.cs2810.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Class for a table in the restaurant.
 */
@Entity
@Table(name = "restaurant_table")
public class RestaurantTable {
  @Id
  @GeneratedValue
  private long id; // Table number

  @ManyToOne
  @JoinColumn(name = "assigned_waiter_id")
  @JsonIgnore
  private Waiter waiter;

  /**
   * Empty constructor.
   */
  public RestaurantTable() {}

  /**
   * Constructor for Table object.
   *
   * @param id Table number.
   */
  public RestaurantTable(int id, Waiter waiter) {
    this.id = id;
    this.waiter = waiter;
  }

  // Getters and Setters.
  public long getId() {
    return id;
  }

  public void setId(long id) {
    this.id = id;
  }

  public Waiter getWaiter() {
    return waiter;
  }

  public void setWaiter(Waiter waiter) {
    this.waiter = waiter;
  }
}
