package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.MenuItem;

/**
 * MenuItemRepository interface.
 */
@Repository
public interface MenuItemRepository extends CrudRepository<MenuItem, Long> {

}
