package uk.ac.rhul.cs2810.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertStatus;
import uk.ac.rhul.cs2810.model.Order;
import uk.ac.rhul.cs2810.model.OrderStatus;
import uk.ac.rhul.cs2810.model.RestaurantTable;
import uk.ac.rhul.cs2810.model.User;
import uk.ac.rhul.cs2810.model.UserStatus;
import uk.ac.rhul.cs2810.repository.AlertRepository;
import uk.ac.rhul.cs2810.repository.OrderRepository;
import uk.ac.rhul.cs2810.repository.RestaurantTableRepository;
import uk.ac.rhul.cs2810.repository.UserRepository;

/**
 * Controller for /manager dashboard endpoints.
 */
@RestController
@RequestMapping("/manager")
public class ManagerController {

  private final OrderRepository orderRepo;
  private final AlertRepository alertRepo;
  private final RestaurantTableRepository tableRepo;
  private final UserRepository userRepo;

  /**
   * Constructor for ManagerController.
   *
   * @param orderRepo order repository
   * @param alertRepo alert repository
   * @param tableRepo table repository
   * @param userRepo user repository
   */
  public ManagerController(OrderRepository orderRepo, AlertRepository alertRepo,
      RestaurantTableRepository tableRepo, UserRepository userRepo) {
    this.orderRepo = orderRepo;
    this.alertRepo = alertRepo;
    this.tableRepo = tableRepo;
    this.userRepo = userRepo;
  }

  /**
   * Returns a summary of all tables with their current order status and assigned waiter.
   *
   * @return list of table summary maps
   */
  @GetMapping("/tables")
  public List<Map<String, Object>> getTableSummary() {
    List<Map<String, Object>> result = new ArrayList<>();
    tableRepo.findAll().forEach(table -> {
      Map<String, Object> entry = new HashMap<>();
      entry.put("id", table.getId());
      String waiterName = "Unassigned";
      if (table.getWaiter() != null) {
        waiterName = table.getWaiter().getName();
      }
      entry.put("waiter", waiterName);

      // Find most recent active order for this table
      String orderStatus = "No Order";
      long orderId = -1;
      for (Order order : orderRepo.findAll()) {
        if (order.getTable() != null && order.getTable().getId() == table.getId()) {
          if (order.getStatus() != OrderStatus.DELIVERED
              && order.getStatus() != OrderStatus.CANCELLED) {
            orderStatus = order.getStatus().toString();
            orderId = order.getId();
          }
        }
      }
      entry.put("orderStatus", orderStatus);
      entry.put("orderId", orderId);
      result.add(entry);
    });
    return result;
  }

  /**
   * Returns all active (non-resolved) alerts.
   *
   * @return list of alert summary maps
   */
  @GetMapping("/alerts")
  public List<Map<String, Object>> getAlerts() {
    List<Map<String, Object>> result = new ArrayList<>();
    alertRepo.findAll().forEach(alert -> {
      if (AlertStatus.RESOLVED != alert.getStatus()) {
        Map<String, Object> entry = new HashMap<>();
        entry.put("id", alert.getId());
        entry.put("type", alert.getType() != null ? alert.getType().toString() : "UNKNOWN");
        entry.put("status", alert.getStatus());
        entry.put("time", alert.getTime() != null ? alert.getTime().toString() : "");
        entry.put("tableId",
            alert.getTable() != null ? alert.getTable().getId() : null);
        result.add(entry);
      }
    });
    return result;
  }

  /**
   * Returns all orders grouped by status.
   *
   * @return map of status -> count
   */
  @GetMapping("/orders/summary")
  public Map<String, Object> getOrdersSummary() {
    Map<String, Object> summary = new HashMap<>();
    Map<String, Integer> statusCounts = new HashMap<>();
    double totalRevenue = 0.0;
    int deliveredCount = 0;

    for (Order order : orderRepo.findAll()) {
      String status = order.getStatus() != null ? order.getStatus().toString() : "UNKNOWN";
      statusCounts.put(status, statusCounts.getOrDefault(status, 0) + 1);
      if (order.getStatus() == OrderStatus.DELIVERED) {
        totalRevenue += order.calculateTotal();
        deliveredCount++;
      }
    }

    summary.put("statusCounts", statusCounts);
    summary.put("totalRevenue", Math.round(totalRevenue * 100.0) / 100.0);
    summary.put("deliveredCount", deliveredCount);
    return summary;
  }

  /**
   * Returns all staff members with their working status.
   *
   * @return list of staff summary maps
   */
  @GetMapping("/staff")
  public List<Map<String, Object>> getStaffSummary() {
    List<Map<String, Object>> result = new ArrayList<>();
    userRepo.findAll().forEach(user -> {
      UserStatus perms = user.getPermissions();
      if (perms == UserStatus.WAITER || perms == UserStatus.KITCHEN) {
        Map<String, Object> entry = new HashMap<>();
        entry.put("id", user.getId());
        entry.put("name", user.getName());
        entry.put("role", perms.toString());
        result.add(entry);
      }
    });
    return result;
  }
}
