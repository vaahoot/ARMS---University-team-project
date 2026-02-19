package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Allergen;

/**
 * GradeRepository interface.
 */
@Repository
public interface AllergenRepository extends CrudRepository<Allergen, Long> {
}
