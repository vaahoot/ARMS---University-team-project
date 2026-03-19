package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Class for an ingredient.
 */
@Entity
@Table(name = "ingredient")
public class Ingredient {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;
  private String unit;
  private float quantity;
  private float stockQuantity;
  private boolean is_allergen;

  public Ingredient() {}

  public Ingredient(Long id, String name, String unit, float quantity, float stockQuantity,
      boolean isAllergen) {
    this.id = id;
    this.name = name;
    this.unit = unit;
    this.stockQuantity = stockQuantity;
    this.quantity = quantity;
    this.is_allergen = isAllergen;
  }

  /**
   * Getter method for the ingredients id.
   *
   * @return ingredient of type long
   */
  public Long getId() {
    return id;
  }

  /**
   * Setter method for the ingredients id.
   *
   * @param id to chnage the ingredient to
   */
  public void setId(Long id) {
    this.id = id;
  }

  /**
   * Getter method for the ingredients name.
   *
   * @return name a string of the name
   */
  public String getName() {
    return name;
  }

  /**
   * Setter method for the ingredients name.
   *
   * @param name to change the ingredient to
   */
  public void setName(String name) {
    this.name = name;
  }

  /**
   * Getter method for the unit of the ingredient.
   *
   * @return unit of type string
   */
  public String getUnit() {
    return unit;
  }

  /**
   * Setter method for the ingredients unit
   *
   * @param unit of type String
   */
  public void setUnit(String unit) {
    this.unit = unit;
  }

  /**
   * Getter method for ingredients stock quantity.
   *
   * @return stockQuantity of type float
   */
  public float getStockQuantity() {
    return stockQuantity;
  }

  /**
   * Setter method for the ingredients stockQuantity.
   *
   * @param stockQuantity to change to of type float
   */
  public void setStockQuantity(float stockQuantity) {
    this.stockQuantity = stockQuantity;
  }

  /**
   * Getter method for the bool if ingredient is an allergen.
   *
   * @return is_allergen of type boolean
   */
  public boolean getIsAllergen() {
    return is_allergen;
  }

  /**
   * Setter method for if the ingredient is an allergen.
   *
   * @param is_allergen of type boolean
   */
  public void setIsAllergen(boolean is_allergen) {
    this.is_allergen = is_allergen;
  }

  public float getQuantity() {
    return quantity;
  }

  public void setQuantity(float quantity) {
    this.quantity = quantity;
  }


}
