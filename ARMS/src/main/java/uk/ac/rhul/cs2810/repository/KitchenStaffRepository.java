package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import uk.ac.rhul.cs2810.model.KitchenStaff;

/**
 * StaffRepository interface.
 */
public interface KitchenStaffRepository extends CrudRepository<KitchenStaff, Long> {

}
