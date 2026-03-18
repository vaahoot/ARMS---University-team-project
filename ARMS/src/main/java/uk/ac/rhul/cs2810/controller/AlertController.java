package uk.ac.rhul.cs2810.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.repository.AlertRepository;

/**
 * Controller for /alert endpoint to add alerts.
 */
@RestController
@RequestMapping("/alert")
public class AlertController {

  private final AlertRepository alertRepo;

  /**
   * Constructor for the controller.
   *
   * @param alertRepo alert repository
   */
  public AlertController(AlertRepository alertRepo) {
    this.alertRepo = alertRepo;
  }

}
