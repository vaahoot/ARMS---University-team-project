package uk.ac.rhul.cs2810.repository;

import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Waiter;

/**
 * WaiterRepository interface.
 */
@Repository
public interface WaiterRepository extends CrudRepository<Waiter, Long> {
  /**
   * Method to return all waiters by a boolean of working.
   *
   * @param isWorking boolean to check against all the waiters
   * @return list of waiters that match the boolean.
   */
  List<Waiter> findByIsWorking(boolean isWorking);
}
