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

  @BeforeEach
  void setUp() {
    soup = new MenuItem(1, "soup", "main", 1000, 10.99, 20);
    salad = new MenuItem(1, "salad", "side", 300, 7.99, 10);

    menu = new Menu();
    menu.addItem(soup);
    menu.addItem(salad);
  }

  @Test
  void initTest() {
    assertEquals(2, menu.getItems().size());
  }

  // FILTERING OPTIONS TESTS.
  @Test
  void filterByAllergenTest() {
    soup.addAllergen("allergen");

    List<String> allergensFilter = new ArrayList<>();
    allergensFilter.add("allergen");

    menu.filterItemsByAllergens(allergensFilter);

    assertEquals(salad.getName(), menu.filterItemsByAllergens(allergensFilter).get(0).getName());
  }

  @Test
  void filterByDietaryTagTest() {
    salad.addDietaryTag("tag");

    List<String> tagFilter = new ArrayList<>();
    tagFilter.add("tag");

    menu.filterItemsByAllergens(tagFilter);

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
}
