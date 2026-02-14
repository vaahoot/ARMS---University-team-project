package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

/**
 * Class used for items on the menu.
 */
@Entity
@Table(name = "menu_item")
public class MenuItem {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;
  private String category;
  private int calories;
  private double price;
  private boolean available;

  private List<String> ingredients;
  private List<String> allergens;
  private List<String> dietaryTags;

  private int prepTime;

  /**
   * Empty Constructor.
   */
  public MenuItem() {}

  /**
   * Constructor for MenuItem.
   *
   * @param id           item id.
   * @param name         item name.
   * @param category     item category (e.g. main).
   * @param calories     calories in Kcal.
   * @param price        item price.
   * @param prepTime     preparation time in minutes.
   */
  public MenuItem(Long id, String name, String category, int calories, double price, int prepTime) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.calories = calories;
    this.price = price;
    this.prepTime = prepTime;

    this.available = true;

    this.ingredients = new ArrayList<>();
    this.allergens = new ArrayList<>();
    this.dietaryTags = new ArrayList<>();
  }

  /**
   * Returns the nutritional info of an Item.
   *
   * @return Nutritional info as a String.
   */
  public String getNutritionalInfo() {
    StringBuilder info = new StringBuilder();
    info.append("Calories: ").append(calories).append("\n");

    if (allergens.size() > 0) {
      info.append("Allergens: ");
      for (int i = 0; i < allergens.size(); i++) {
        info.append(allergens.get(i));
        if (i < allergens.size() - 1) {
          info.append(", ");
        }
      }
      info.append("\n");
    }

    if (ingredients.size() > 0) {
      info.append("Ingredients: ");
      for (int i = 0; i < ingredients.size(); i++) {
        info.append(ingredients.get(i));
        if (i < ingredients.size() - 1) {
          info.append(", ");
        }
      }
      info.append("\n");
    }

    if (dietaryTags.size() > 0) {
      info.append("Dietary Tags: ");
      for (int i = 0; i < dietaryTags.size(); i++) {
        info.append(dietaryTags.get(i));
        if (i < dietaryTags.size() - 1) {
          info.append(", ");
        }
      }
    }

    return info.toString();
  }

  // GETTERS AND SETTERS.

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

  public String getCategory() {
    return category;
  }

  public void setCategory(String category) {
    this.category = category;
  }

  public int getCalories() {
    return calories;
  }

  public void setCalories(int calories) {
    this.calories = calories;
  }

  public double getPrice() {
    return this.price;
  }

  public void setPrice(float price) {
    this.price = price;
  }

  public boolean isAvailable() {
    return available;
  }

  public void setAvailable(boolean available) {
    this.available = available;
  }

  public int getPrepTime() {
    return prepTime;
  }

  /**
   * Set preparation time.
   *
   * @param prepTime in minutes.
   */
  public void setPrepTime(int prepTime) {
    this.prepTime = prepTime;
  }

  public void addIngredient(String ingredient) {
    this.ingredients.add(ingredient);
  }

  public void addAllergen(String allergen) {
    this.allergens.add(allergen);
  }

  public void addDietaryTag(String tag) {
    this.dietaryTags.add(tag);
  }

  public List<String> getIngredients() {
    return this.ingredients;
  }

  public List<String> getAllergens() {
    return this.allergens;
  }

  public List<String> getDietaryTags() {
    return this.dietaryTags;
  }
}
