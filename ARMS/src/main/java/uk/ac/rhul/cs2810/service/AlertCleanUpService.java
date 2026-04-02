package uk.ac.rhul.cs2810.service;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertStatus;
import uk.ac.rhul.cs2810.repository.AlertRepository;

/**
 * Service that periodically removes resolved alerts which have been resolved for more than 5
 * minutes, preventing the database from accumulating stale entries over time.
 */
@Service
public class AlertCleanUpService {

  private final AlertRepository alertRepo;

  /**
   * Constructor for AlertCleanupService.
   *
   * @param alertRepo the alert repository 
   */
  public AlertCleanUpService(AlertRepository alertRepo) {
    this.alertRepo = alertRepo;
  }

  /**
   * Scheduled task that runs every 30 seconds. This method will run and find all alerts with the
   * AlertStatus.RESOLVED Enumerator, where resolveTime is now - 15 minutes, e.g. the alerts have
   * been resolved for the past 15 minutes. All alerts that match this property, are promptly
   * deleted from the database to not clog the database with completed alerts.
   */
  @Scheduled(fixedRate = 30_000)
  public void deleteExpiredResolvedAlerts() {
    LocalDateTime cutoff = LocalDateTime.now().minusMinutes(15);

    List<Alert> expired = alertRepo.findByStatusAndResolveTimeBefore(AlertStatus.RESOLVED, cutoff);

    if (!expired.isEmpty()) {
      alertRepo.deleteAll(expired);
      System.out
          .println("[AlertCleanup] Deleted " + expired.size() + " expired resolved alert(s).");
    }
  }
}