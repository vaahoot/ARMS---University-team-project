package uk.ac.rhul.cs2810.controller;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Waiter;
import uk.ac.rhul.cs2810.repository.WaiterRepository;

/**
 * Controller responsible for creating special end points for the waiter class.
 */
@RestController
@RequestMapping("/waiter")
public class WaiterController {

  private final WaiterRepository waiterRepo;

  /**
   * Constructor to create new WaiterController.
   *
   * @param waiterRepo waiterRepository needed for the controller.
   */
  public WaiterController(WaiterRepository waiterRepo) {
    this.waiterRepo = waiterRepo;
  }

  /**
   * Returns all waiters currently marked as working.
   *
   * @return list of working waiters
   */
  @GetMapping("/working")
  public List<Waiter> getWorkingWaiters() {
    return waiterRepo.findByIsWorking(true);
  }
}