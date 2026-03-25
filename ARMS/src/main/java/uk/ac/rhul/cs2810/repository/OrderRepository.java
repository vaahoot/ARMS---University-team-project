package uk.ac.rhul.cs2810.repository;

import java.util.Optional;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Order;

/**
 * OrderRepository interface.
 */
@Repository
public interface OrderRepository extends CrudRepository<Order, Long> {

}
