package uk.ac.rhul.cs2810.repository;

import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.User;

/**
 * UserRepository interface.
 */
@Repository
public interface UserRepository extends CrudRepository<User, Long> {
  User findByEmail(String email);

  @Modifying
  @Transactional
  @Query(value = "UPDATE users SET dtype = :className, permissions = :permissions WHERE id = :id",
      nativeQuery = true)
  void changeUserRole(Long id, String className, String permissions);

}
