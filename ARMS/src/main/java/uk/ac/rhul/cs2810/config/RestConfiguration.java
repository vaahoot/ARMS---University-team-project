package uk.ac.rhul.cs2810.config;


import org.springframework.context.annotation.Configuration;
import org.springframework.data.rest.core.config.RepositoryRestConfiguration;
import org.springframework.data.rest.webmvc.config.RepositoryRestConfigurer;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import uk.ac.rhul.cs2810.model.Alert;
import uk.ac.rhul.cs2810.model.Ingredient;
import uk.ac.rhul.cs2810.model.MenuItem;
import uk.ac.rhul.cs2810.model.Order;


/**
 * Class to allow Spring to reveal the identifier of each object over REST.
 */
@Configuration
public class RestConfiguration implements RepositoryRestConfigurer {

  @Override
  public void configureRepositoryRestConfiguration(RepositoryRestConfiguration config,
      CorsRegistry cors) {
    // update this as required.
    config.exposeIdsFor(MenuItem.class);
    config.exposeIdsFor(Ingredient.class);
  }

}
