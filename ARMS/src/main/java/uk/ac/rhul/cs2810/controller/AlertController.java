package uk.ac.rhul.cs2810.controller;

import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertType;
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
    return alertRepo.save(alert);
  }

  /**
   * Method to call setResolved for an alert by its id.
   *
   * @param id alertId of the alert to resolve.
   * @return ok response
   */
  @PostMapping("/{id}/resolve")
  public ResponseEntity<?> resolveAlert(@PathVariable Long id) {

    Optional<Alert> optionalAlert = alertRepo.findById(id);

    if (optionalAlert.isEmpty()) {
      return ResponseEntity.notFound().build();
    }

    Alert alert = optionalAlert.get();

    // testing only
    // System.out.println("BEFORE: " + alert.getStatus());

    alert.setResolved();

    // testing only
    // System.out.println("AFTER: " + alert.getStatus());

    alertRepo.save(alert);



    return ResponseEntity.ok(alert);
  }

  /**
   * Method to call setReopen for an alert by its id.
   *
   * @param id Alert id.
   * @return ok response.
   */
  @PostMapping("/{id}/reopen")
  public ResponseEntity<?> reopenAlert(@PathVariable Long id) {

    Optional<Alert> optionalAlert = alertRepo.findById(id);

    if (optionalAlert.isEmpty()) {
      return ResponseEntity.notFound().build();
    }

    Alert alert = optionalAlert.get();

    alert.setPending();
    alertRepo.save(alert);

    return ResponseEntity.ok(alert);
  }
}
