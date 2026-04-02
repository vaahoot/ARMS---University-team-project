package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Class for a dietary tag.
 */
@Entity
@Table(name = "dietary_tag")
public class DietaryTag {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private String name;

  /**
   * Default Constructor.
   */
  public DietaryTag() {}

  /**
   * Constructor to create a new DietaryTag object.
   *
   * @param id Long id of the new object.
   * @param name String name of the new object.
   */
  public DietaryTag(Long id, String name) {
    this.id = id;
    this.name = name;
  }

  public Long getId() {
    return id;
  }

  public void setId(Long id) {
    this.id = id;
  }

  public String getName() {
    return name;
  }

  public void setName(String name) {
    this.name = name;
  }
}
