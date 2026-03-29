package uk.ac.rhul.cs2810.controller;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertStatus;
import uk.ac.rhul.cs2810.model.AlertType;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.RestaurantTable;
import uk.ac.rhul.cs2810.model.Waiter;
import uk.ac.rhul.cs2810.repository.AlertRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;
import uk.ac.rhul.cs2810.repository.RestaurantTableRepository;
import uk.ac.rhul.cs2810.repository.WaiterRepository;

/**
 * Controller for /alert endpoint to manage alerts.
 */
@RestController
@RequestMapping("/alert")
public class AlertController {

  private final AlertRepository alertRepo;
  private final RestaurantTableRepository tableRepo;
  private final WaiterRepository waiterRepo;
  private final OrderRepository orderRepo;

  /**
   * Constructor for the controller.
   *
   * @param alertRepo alert repository
   * @param tableRepo table repository
   * @param waiterRepo waiter repository
   * @param orderRepo order repository
   */
  public AlertController(AlertRepository alertRepo, RestaurantTableRepository tableRepo,
      OrderRepository orderRepo, WaiterRepository waiterRepo) {
    this.alertRepo = alertRepo;
    this.tableRepo = tableRepo;
    this.waiterRepo = waiterRepo;
    this.orderRepo = orderRepo;
  }

  /**
   * Creates an ORDER alert for a given table.
   *
   * @param tableId the table which the order is from
   * @return the saved Alert entity
   */
  @PutMapping("/{tableId}/makeOrderAlert/{orderId}")
  public Alert createOrderAlert(@PathVariable long tableId, @PathVariable long orderId) {
    RestaurantTable restaurantTable =
        tableRepo.findById(tableId).orElseThrow(() -> new RuntimeException("Table not found"));

    Order order =
        orderRepo.findById(orderId).orElseThrow(() -> new RuntimeException("Order not found"));

    Alert alert = new Alert(AlertType.ORDER, restaurantTable);
    alert.setOrder(order);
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
    return tableRepo.findById(tableId).map(table -> {
      Alert alert = new Alert(AlertType.CALL_WAITER, table);
      alert.setTime(LocalDateTime.now());
      return ResponseEntity.ok(alertRepo.save(alert));
    }).orElse(ResponseEntity.notFound().build());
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

  /**
   * Creates an alert with ORDER_READY with the AlertStatus enum for a given table. Should be
   * created by kitchen staff when orders are ready.
   *
   *
   * @param tableId the table where the order is ready to be delivered to
   * @return response, 200 OK or 404 if table not found
   */
  @PostMapping("/{tableId}/orderReady/{orderId}")
  public ResponseEntity<?> orderReady(@PathVariable long tableId, @PathVariable long orderId) {
    Optional<RestaurantTable> optionalTable = tableRepo.findById(tableId);
    Optional<Order> optionalOrder = orderRepo.findById(orderId);
    if (optionalTable.isEmpty() || optionalOrder.isEmpty()) {
      return ResponseEntity.notFound().build();
    }
    Alert alert = new Alert(AlertType.ORDER_READY, optionalTable.get());
    alert.setOrder(optionalOrder.get());
    alert.setTime(LocalDateTime.now());
    return ResponseEntity.ok(alertRepo.save(alert));
  }

  /**
   * Creates a WAITER_ASSISTANCE alert for a given table, assigned to a specific waiter. Called when
   * a waiter needs assistance from another waiter.
   *
   * @param tableId the table requiring assistance
   * @param waiterId the waiter requesting assistance
   * @return 200 OK with the saved Alert, or 404 if table or waiter not found
   */
  @PostMapping("/{tableId}/waiterAssistance/{waiterId}")
  public ResponseEntity<?> waiterAssistance(@PathVariable long tableId,
      @PathVariable long waiterId) {
    Optional<RestaurantTable> optionalTable = tableRepo.findById(tableId);
    Optional<Waiter> optionalWaiter = waiterRepo.findById(waiterId);

    if (optionalTable.isEmpty() || optionalWaiter.isEmpty()) {
      return ResponseEntity.notFound().build();
    }

    Alert alert = new Alert(AlertType.WAITER_ASSISTANCE, optionalTable.get(), optionalWaiter.get());
    alert.setTime(LocalDateTime.now());
    return ResponseEntity.ok(alertRepo.save(alert));
  }

  /**
   * Assigns an additional waiter to an existing alert.
   *
   * @param alertId the alert to update
   * @param waiterId the waiter to assign
   * @return 200 OK with updated alert, or 404 if not found
   */
  @PutMapping("/{alertId}/assignWaiter/{waiterId}")
  public ResponseEntity<?> assignWaiter(@PathVariable Long alertId, @PathVariable Long waiterId) {
    Optional<Alert> optionalAlert = alertRepo.findById(alertId);
    Optional<Waiter> optionalWaiter = waiterRepo.findById(waiterId);

    if (optionalAlert.isEmpty() || optionalWaiter.isEmpty()) {
      return ResponseEntity.notFound().build();
    }

    Alert alert = optionalAlert.get();
    alert.setWaiter(optionalWaiter.get());
    alertRepo.save(alert);

    return ResponseEntity.ok(alert);
  }

  /**
   * Mapping that gets all alerts for a specific table.
   *
   * @param tableId tableId to get the alerts by.
   * @return all alerts that match the tableId asked for.
   */
  @GetMapping("/table/{tableId}")
  public List<Alert> getAlertsByTable(@PathVariable long tableId) {
    List<Alert> result = new ArrayList<>();
    for (Alert alert : alertRepo.findAll()) {
      if (alert.getTable() != null && alert.getTable().getId() == tableId
          && alert.getStatus() == AlertStatus.PENDING) {
        result.add(alert);
      }
    }
    return result;
  }
}
