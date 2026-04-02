package uk.ac.rhul.cs2810.model;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Class which contains and holds data regarding menus.
 */
public class Menu {
  private List<MenuItem> items;

  // Constructors
  /**
   * Default constructor.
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
   * @param allergens to filter by.
   * @return a new list with only the items following the filter.
   */
  public List<MenuItem> filterItemsByAllergens(List<Allergen> allergens) {
    return items.stream()
        .filter(item -> item.getAllergens().stream().noneMatch(allergens::contains))
        .collect(Collectors.toList());
  }

  /**
   * Filtering menu items by a dietary tag.
   *
   * @param tags to filter by.
   * @return a new list with only the items following the filter.
   */
  public List<MenuItem> filterItemsByDietaryTags(List<DietaryTag> tags) {
    return items.stream()
        .filter(item -> item.getDietaryTags().containsAll(tags))
        .collect(Collectors.toList());
  }

  /**
   * List items that are in stock.
   *
   * @return a list of items that are currently available.
   */
  public List<MenuItem> listAvailableItems() {
    return items.stream().filter(MenuItem::isAvailable).collect(Collectors.toList());
  }

  // GETTERS AND SETTERS.
  public List<MenuItem> getItems() {
    return items;
  }

  /**
   * Method to add a MenuItem to the Menu object.
   *
   * @param item MenuItem object to add.
   */
  public void addItem(MenuItem item) {
    this.items.add(item);
  }

  /**
   * Remove an item from the menu.
   *
   * @param item the item to be removed.
   * @return true if the item was removed successfuly, false if the item wasn't found.
   */
  public boolean removeItem(MenuItem item) {
    return items.remove(item);
  }
}
