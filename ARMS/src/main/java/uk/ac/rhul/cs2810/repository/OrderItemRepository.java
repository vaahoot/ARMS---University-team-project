package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.OrderItem;

/**
 * OrderItemRepository interface.
 */
@Repository
public interface OrderItemRepository extends CrudRepository<OrderItem, Long> {
}
