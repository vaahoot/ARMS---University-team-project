package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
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
  private double cost;
  private boolean available;

  @ManyToMany()
  @JoinTable(name = "menu_item_allergen", joinColumns = @JoinColumn(name = "item_id"),
      inverseJoinColumns = @JoinColumn(name = "allergen_id"))
  private List<Allergen> allergens = new ArrayList<>();

  @ManyToMany()
  @JoinTable(name = "menu_item_dietary_tag", joinColumns = @JoinColumn(name = "item_id"),
      inverseJoinColumns = @JoinColumn(name = "tag_id"))
  private List<DietaryTag> dietaryTags = new ArrayList<>();

  @ManyToMany()
  @JoinTable(name = "menu_item_ingredient", joinColumns = @JoinColumn(name = "item_id"),
      inverseJoinColumns = @JoinColumn(name = "ingredient_id"))
  private List<Ingredient> ingredients = new ArrayList<>();

  private int prepTime;

  /**
   * Default Constructor.
   */
  public MenuItem() {}

  /**
   * Fallback constructor for MenuItem without cost (defaults cost to 0.0).
   *
   * @param id item id.
   * @param name item name.
   * @param category item category (e.g. main).
   * @param calories calories in Kcal.
   * @param price item price.
   * @param prepTime preparation time in minutes.
   */
  public MenuItem(Long id, String name, String category, int calories, double price, int prepTime) {
    this(id, name, category, calories, price, 0.0, prepTime);
  }

  /**
   * Constructor for MenuItem.
   *
   * @param id item id.
   * @param name item name.
   * @param category item category (e.g. main).
   * @param calories calories in Kcal.
   * @param price item price.
   * @param cost production cost of the item.
   * @param prepTime preparation time in minutes.
   */
  public MenuItem(Long id, String name, String category, int calories, double price, double cost,
      int prepTime) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.calories = calories;
    this.price = price;
    this.cost = cost;
    this.prepTime = prepTime;

    this.available = true;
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
        info.append(allergens.get(i).getName());
        if (i < allergens.size() - 1) {
          info.append(", ");
        }
      }
      info.append("\n");
    }

    if (dietaryTags.size() > 0) {
      info.append("Dietary Tags: ");
      for (int i = 0; i < dietaryTags.size(); i++) {
        info.append(dietaryTags.get(i).getName());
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

  public double getCost() {
    return cost;
  }

  public void setPrice(double price) {
    this.price = price;
  }

  public void setCost(double cost) {
    this.cost = cost;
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
   * @param prepTime time in seconds to make item
   */
  public void setPrepTime(int prepTime) {
    this.prepTime = prepTime;
  }

  /**
   * Method to add a new Allergen object to the item.
   *
   * @param allergen Allergen object to add.
   */
  public void addAllergen(Allergen allergen) {
    this.allergens.add(allergen);
  }

  public List<Allergen> getAllergens() {
    return this.allergens;
  }

  /**
   * Method to add a new DietaryTag object to the item.
   *
   * @param tag DietaryTag object to add.
   */
  public void addDietaryTag(DietaryTag tag) {
    this.dietaryTags.add(tag);
  }

  /**
   * Method to add an ingredient of set quantity to a menuitem.
   *
   * @param ingredient a class which contains ingredient info
   * @param quantity int of how many ingredients to add
   */
  public void addIngredient(Ingredient ingredient, int quantity) {
    if (this.getIngredients().contains(ingredient)) {
      ingredient.setQuantity(ingredient.getQuantity() + quantity);
    } else {
      ingredient.setQuantity(quantity);
      this.getIngredients().add(ingredient);
    }
  }

  public List<DietaryTag> getDietaryTags() {
    return this.dietaryTags;
  }

  public List<Ingredient> getIngredients() {
    return ingredients;
  }

  public void setIngredients(List<Ingredient> ingredients) {
    this.ingredients = ingredients;
  }
}
