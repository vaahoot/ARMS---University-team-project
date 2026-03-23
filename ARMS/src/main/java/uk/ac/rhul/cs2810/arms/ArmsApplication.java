package uk.ac.rhul.cs2810.arms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.scheduling.annotation.EnableScheduling;


/**
 * Class to run the main Spring application.
 */
@SpringBootApplication
@EnableScheduling
@ComponentScan(basePackages = "uk.ac.rhul.cs2810")                     // Finds Controllers & Config
@EnableJpaRepositories(basePackages = "uk.ac.rhul.cs2810.repository")  // Finds Repos
@EntityScan(basePackages = "uk.ac.rhul.cs2810.model")                  // Finds @Entity classes
public class ArmsApplication {

  /**
   * Main method to run the Arms Spring applications.
   *
   * @param args arguments for the application.
   */
  public static void main(String[] args) {
    SpringApplication.run(ArmsApplication.class, args);
  }

}
