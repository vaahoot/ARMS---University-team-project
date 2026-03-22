package uk.ac.rhul.cs2810.controller;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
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
   * Creates a CALL_WAITER alert for a given table.
   * Called when a customer requests assistance from the menu page.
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
   * Returns all unresolved alerts ordered oldest first.
   * Polled by the waiter dashboard every 15 seconds.
   *
   * @return list of unresolved Alert entities
   */
  @GetMapping("/pending")
  public List<Alert> getPendingAlerts() {
    return alertRepo.findByResolvedFalseOrderByTimeAsc();
  }

  /**
   * Marks an alert as resolved.
   *
   * @param alertId the ID of the alert to resolve
   * @return 200 OK, or 404 if not found
   */
  @PutMapping("/{alertId}/resolve")
  public ResponseEntity<?> resolveAlert(@PathVariable long alertId) {
    return alertRepo.findById(alertId)
        .map(alert -> {
          alert.setResolved(true);
          alert.setStatus("Resolved");
          return ResponseEntity.ok(alertRepo.save(alert));
        })
        .orElse(ResponseEntity.notFound().build());
  }
}