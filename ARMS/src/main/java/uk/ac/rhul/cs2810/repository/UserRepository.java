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
  /**
   * Method to find a User object by their Email.
   *
   * @param email String email to search for.
   * @return User object that matches that email.
   */
  User findByEmail(String email);

  /**
   * Method to change a User object's role.
   *
   * @param id Long id of the user.
   * @param className String className of the user.
   * @param permissions String permissions of the user.
   */
  @Modifying
  @Transactional
  @Query(value = "UPDATE users SET dtype = :className, permissions = :permissions WHERE id = :id",
      nativeQuery = true)
  void changeUserRole(Long id, String className, String permissions);

}
