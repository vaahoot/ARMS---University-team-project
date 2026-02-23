package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.RestaurantTable;

/**
 * RestaurantTableRepository interface.
 */
@Repository
public interface RestaurantTableRepository extends CrudRepository<RestaurantTable, Long> {
}
