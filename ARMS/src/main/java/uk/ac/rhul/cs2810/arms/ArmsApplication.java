package uk.ac.rhul.cs2810.arms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Class to run the main Spring application.
 */
@SpringBootApplication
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
