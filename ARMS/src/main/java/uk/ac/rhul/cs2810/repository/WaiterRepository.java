package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Waiter;

/**
 * GradeRepository interface.
 */
@Repository
public interface WaiterRepository extends CrudRepository<Waiter, Long> {
}
