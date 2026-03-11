package uk.ac.rhul.cs2810.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;
import java.util.ArrayList;
import java.util.List;

public class MenuTest {
  MenuItem soup;
  MenuItem salad;
  Menu menu;
  Allergen allergen;
  DietaryTag tag;

  @BeforeEach
  void setUp() {
    soup = new MenuItem(1l, "soup", "main", 1000, 10.99, 20);
    salad = new MenuItem(2l, "salad", "side", 300, 7.99, 10);

    menu = new Menu();
    menu.addItem(soup);
    menu.addItem(salad);

    allergen = new Allergen(1l, "fish");
    tag = new DietaryTag(1l, "no gluten");
  }

  @Test
  void initTest() {
    assertEquals(2, menu.getItems().size());
  }

  // FILTERING OPTIONS TESTS.
  @Test
  void filterByAllergenTest() {
    soup.addAllergen(allergen);

    List<Allergen> allergensFilter = new ArrayList<>();
    allergensFilter.add(allergen);

    List<MenuItem> filteredItems = menu.filterItemsByAllergens(allergensFilter);

    assertEquals(1, filteredItems.size());
    assertEquals(salad.getName(), filteredItems.get(0).getName());
  }

  @Test
  void filterByDietaryTagTest() {
    salad.addDietaryTag(tag);

    List<DietaryTag> tagFilter = new ArrayList<>();
    tagFilter.add(tag);

    menu.filterItemsByDietaryTags(tagFilter);

    assertEquals(salad.getName(), menu.filterItemsByDietaryTags(tagFilter).get(0).getName());
  }

  // LIST AVAILABLE ITEMS.
  @Test
  void listAvailableItemsTest() {
    soup.setAvailable(false);

    assertEquals(salad.getName(), menu.listAvailableItems().get(0).getName());
  }

  // REMOVE ITEMS.
  @Test
  void removeItemTest() {
    menu.removeItem(soup);
    assertEquals(1, menu.getItems().size());
  }

  // Constructor test
  @Test
  void constructorTestWithItems() {
    List<MenuItem> items = new ArrayList<>();
    items.add(soup);
    items.add(salad);

    Menu testMenu = new Menu(items);

    assertEquals(2, testMenu.getItems().size());
    assertEquals("soup", testMenu.getItems().get(0).getName());
    assertEquals("salad", testMenu.getItems().get(1).getName());
  }

  // Empty constructor test
  @Test
  void emptyConstructorTest() {
    Menu testMenu = new Menu();
    assertEquals(0, testMenu.getItems().size());
  }
}
