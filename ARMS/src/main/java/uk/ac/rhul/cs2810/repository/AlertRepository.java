package uk.ac.rhul.cs2810.repository;

import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Alert;

/**
 * AlertRepository interface.
 */
@Repository
public interface AlertRepository extends CrudRepository<Alert, Long> {

  /**
   * Returns all unresolved alerts ordered by creation time ascending.
   * Spring Data derives the query from the method name automatically.
   *
   * @return list of unresolved alerts, oldest first
   */
  List<Alert> findByResolvedFalseOrderByTimeAsc();
}