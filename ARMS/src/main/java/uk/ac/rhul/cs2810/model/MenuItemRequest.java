package uk.ac.rhul.cs2810.model;

import java.util.Map;

/**
 * Class to store menuItem requests.
 */
public class MenuItemRequest {
  private String name;
  private String category;
  private int calories;
  private double price;
  private double cost;
  private boolean available;
  private int prepTime;
  private Map<Long, Integer> ingredientIds;

  /**
   * Empty constructor.
   */
  public MenuItemRequest() {

  }

  /**
   * Constructor for MenuItemRequest.
   *
   * @param name String of the item name
   * @param category String of the items category
   * @param calories int of its calories
   * @param price double of the item price
   * @param cost double of the items cost to make
   * @param available boolean of the items availability
   * @param prepTime int of the items time to prepare
   * @param ingredientIds a set of longs containing all ingredient ids
   */
  public MenuItemRequest(String name, String category, int calories, double price, double cost,
      boolean available, int prepTime, Map<Long, Integer> ingredientIds) {
    this.name = name;
    this.category = category;
    this.calories = calories;
    this.price = price;
    this.cost = cost;
    this.available = available;
    this.prepTime = prepTime;
    this.ingredientIds = ingredientIds;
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
    return price;
  }

  public void setPrice(double price) {
    this.price = price;
  }

  public double getCost() {
    return cost;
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

  public void setPrepTime(int prepTime) {
    this.prepTime = prepTime;
  }

  public Map<Long, Integer> getIngredientIds() {
    return ingredientIds;
  }

  public void setIngredientIds(Map<Long, Integer> ingredientIds) {
    this.ingredientIds = ingredientIds;
  }


}
