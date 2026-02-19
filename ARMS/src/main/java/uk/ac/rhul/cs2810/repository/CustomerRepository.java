package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Customer;

/**
 * CustomerRepository interface.
 */
@Repository
public interface CustomerRepository extends CrudRepository<Customer, Long> {

}
