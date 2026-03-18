package uk.ac.rhul.cs2810.controller;

import java.time.LocalDateTime;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertType;
import uk.ac.rhul.cs2810.model.OrderStatus;
import uk.ac.rhul.cs2810.model.RestaurantTable;
import uk.ac.rhul.cs2810.repository.AlertRepository;
import uk.ac.rhul.cs2810.repository.RestaurantTableRepository;

/**
 * Controller for /alert endpoint to add alerts.
 */
@RestController
@RequestMapping("/alert")
public class AlertController {

  private final AlertRepository alertRepo;
  private final RestaurantTableRepository tableRepo;

  /**
   * Constructor for the controller.
   *
   * @param alertRepo alert repository
   */
  public AlertController(AlertRepository alertRepo, RestaurantTableRepository tableRepo) {
    this.alertRepo = alertRepo;
    this.tableRepo = tableRepo;
  }


  /**
   * Method to add an ORDER based alert to the system.
   *
   * @param tableId of the table which the order is from
   * @return alertRepo with a new entity
   */
  @PutMapping("/{tableId}/makeOrderAlert")
  public Alert createOrderAlert(@PathVariable long tableId) {
    RestaurantTable restaurantTable =
        tableRepo.findById(tableId).orElseThrow(() -> new RuntimeException("Table not found"));
    Alert alert = new Alert(AlertType.ORDER, restaurantTable);
    LocalDateTime alertTime = LocalDateTime.now();

    alert.setTime(alertTime);
    alert.setWaiter(restaurantTable.getWaiter());
    return alertRepo.save(alert);
  }
}
