package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Class which contains and holds data regarding menus.
 */
public class Menu {
  private List<MenuItem> items;

  // Constructors
  /**
   * Empty constructor.
   */
  public Menu() {
    this.items = new ArrayList<>();
  }

  /**
   * Constructor for Menu.
   *
   * @param items list of menu items.
   */
  public Menu(List<MenuItem> items) {
    this.items = items;
  }

  /**
   * Filtering menu items by an allergen.
   *
   * @param allergen the argen to filter by.
   * @return a new list with only the items following the filter.
   */
  public List<MenuItem> filterItemsByAllergen(String allergen) {
    List<MenuItem> filteredMenu = new ArrayList<>();

    return filteredMenu;
  }

  /**
   * Filtering menu items by a dietary tag.
   *
   * @param allergen the argen to filter by.
   * @return a new list with only the items following the filter.
   */
  public List<MenuItem> filterItemsByDietaryTag(String tag) {
    List<MenuItem> filteredMenu = new ArrayList<>();

    return filteredMenu;
  }

  /**
   * List items that are in stock.
   *
   * @return a list of items that are currently available.
   */
  public List<MenuItem> listAvailableItems() {
    List<MenuItem> listAvailable = new ArrayList<>();

    return listAvailable;
  }

  // GETTERS AND SETTERS.
  public List<MenuItem> getItems() {
    return items;
  }

  public void addItem(MenuItem item) {
    this.items.add(item);
  }
}
