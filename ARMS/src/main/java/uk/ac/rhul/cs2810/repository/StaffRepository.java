package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import uk.ac.rhul.cs2810.model.Staff;

/**
 * StaffRepository interface.
 */
public interface StaffRepository extends CrudRepository<Staff, Long> {

}
