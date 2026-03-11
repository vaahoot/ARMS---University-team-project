package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Represents a Manager member of staff.
 */
@Entity
@Table(name = "Manager")
public class Manager extends Staff {

  /**
   * Default constructor for Manager.
   */
  public Manager() {
    super();
  }

  /**
   * Constructor for Manager with name and working status.
   *
   * @param name     
   * @param isWorking 
   */
  public Manager(String name, boolean isWorking) {
    super(name, isWorking);
  }

  /**
   * Constructor for Manager with id, name and working status
   *
   * @param id       
   * @param name      
   * @param isWorking 
   */
  public Manager(Long id, String name, boolean isWorking) {
    super(id, name, isWorking);
  }

  /**
   * Add new item to menu.
   *
   * @param menu 
   * @param item 
   */
  public void addMenuItem(Menu menu, MenuItem item) {
    menu.addItem(item);
  }

  /**
   * Remove existing item from menu.
   *
   * @param menu 
   * @param item 
   * @return 
   */
  public boolean removeMenuItem(Menu menu, MenuItem item) {
    return menu.removeItem(item);
  }

  /**
   * Update availability of menu item.
   *
   * @param item      
   * @param available 
   */
  public void setMenuItemAvailability(MenuItem item, boolean available) {
    item.setAvailable(available);
  }

  /**
   * Update price of menu item.
   *
   * @param item     
   * @param newPrice 
   */
  public void setMenuItemPrice(MenuItem item, double newPrice) {
    item.setPrice(newPrice);
  }

  /**
   * Update name of menu item.
   *
   * @param item    
   * @param newName 
   */
  public void setMenuItemName(MenuItem item, String newName) {
    item.setName(newName);
  }

  /**
   * Update calories of menu item.
   *
   * @param item     
   * @param calories 
   */
  public void setMenuItemCalories(MenuItem item, int calories) {
    item.setCalories(calories);
  }

  /**
   * Update preparation time of menu item.
   *
   * @param item     
   * @param prepTime
   */
  public void setMenuItemPrepTime(MenuItem item, int prepTime) {
    item.setPrepTime(prepTime);
  }

  /**
   * Updates category of menu item.
   *
   * @param item     
   * @param category 
   */
  public void setMenuItemCategory(MenuItem item, String category) {
    item.setCategory(category);
  }

  /**
   * Add allergen to menu item.
   *
   * @param item   
   * @param allergen 
   */
  public void addAllergenToMenuItem(MenuItem item, Allergen allergen) {
    item.addAllergen(allergen);
  }

  /**
   * Add dietary tag to a menu item.
   *
   * @param item 
   * @param tag  
   */
  public void addDietaryTagToMenuItem(MenuItem item, DietaryTag tag) {
    item.addDietaryTag(tag);
  }
}