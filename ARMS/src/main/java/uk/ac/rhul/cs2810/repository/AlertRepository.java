package uk.ac.rhul.cs2810.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.AlertStatus;

/**
 * WaiterRepository interface.
 */
@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

  /**
   * Finds all alerts with a given status whose resolveTime is before the given cutoff.
   *
   * @param status the alert status to filter by
   * @param cutoff the cutoff time that decides if the alert is kept or deleted
   * @return list of matching alerts
   */
  List<Alert> findByStatusAndResolveTimeBefore(AlertStatus status, LocalDateTime cutoff);
}
