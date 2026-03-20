package uk.ac.rhul.cs2810.repository;

import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;
import uk.ac.rhul.cs2810.model.Ingredient;

/**
 * IngredientRepository interface.
 */
@Repository
public interface IngredientRepository extends CrudRepository<Ingredient, Long> {
}
