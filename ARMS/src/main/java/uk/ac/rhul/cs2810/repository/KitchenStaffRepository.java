package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.KitchenStaff;

/**
 * WaiterRepository interface.
 */
@Repository
public interface KitchenStaffRepository extends CrudRepository<KitchenStaff, Long> {
}
