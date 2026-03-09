package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.User;

/**
 * MenuItemRepository interface.
 */
@Repository
public interface UserRepository extends CrudRepository<User, Long> {
  User findByEmail(String email);

}
