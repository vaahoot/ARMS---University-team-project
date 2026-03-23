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
 * Controller for /alert endpoint to manage alerts.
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
   * @param tableRepo table repository
   */
  public AlertController(AlertRepository alertRepo, RestaurantTableRepository tableRepo) {
    this.alertRepo = alertRepo;
    this.tableRepo = tableRepo;
  }

  /**
   * Creates an ORDER alert for a given table.
   *
   * @param tableId the table which the order is from
   * @return the saved Alert entity
   */
  @PutMapping("/{tableId}/makeOrderAlert")
  public Alert createOrderAlert(@PathVariable long tableId) {
    RestaurantTable restaurantTable =
        tableRepo.findById(tableId).orElseThrow(() -> new RuntimeException("Table not found"));
    Alert alert = new Alert(AlertType.ORDER, restaurantTable);
    alert.setTime(LocalDateTime.now());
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

  /**
   * Creates a CALL_WAITER alert for a given table. Called when a customer requests assistance from
   * the menu page.
   *
   * @param tableId the table requesting the waiter
   * @return 200 OK with the saved Alert, or 404 if table not found
   */
  @PostMapping("/{tableId}/callWaiter")
  public ResponseEntity<?> callWaiter(@PathVariable long tableId) {
    return tableRepo.findById(tableId)
        .map(table -> {
          Alert alert = new Alert(AlertType.CALL_WAITER, table);
          alert.setTime(LocalDateTime.now());
          return ResponseEntity.ok(alertRepo.save(alert));
        })
        .orElse(ResponseEntity.notFound().build());
  }

  /**
   * Creates a EMERGENCY alert for a given table. Can be called only by a Waiter or above when they
   * need to alert other waiters of an emergency.
   *
   * @param tableId the table requesting the waiter
   * @return 200 OK with the saved Alert, or 404 if table not found
   */
  @PostMapping("/{tableId}/emergency")
  public ResponseEntity<?> callEmergency(@PathVariable long tableId) {
    return tableRepo.findById(tableId).map(table -> {
      Alert alert = new Alert(AlertType.EMERGENCY, table);
      alert.setTime(LocalDateTime.now());
      return ResponseEntity.ok(alertRepo.save(alert));
    }).orElse(ResponseEntity.notFound().build());
  }
}
