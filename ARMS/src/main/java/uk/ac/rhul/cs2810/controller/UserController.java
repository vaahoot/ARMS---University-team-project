package uk.ac.rhul.cs2810.controller;

import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uk.ac.rhul.cs2810.model.Customer;
import uk.ac.rhul.cs2810.model.KitchenStaff;
import uk.ac.rhul.cs2810.model.Staff;
import uk.ac.rhul.cs2810.model.User;
import uk.ac.rhul.cs2810.model.UserStatus;
import uk.ac.rhul.cs2810.model.Waiter;
import uk.ac.rhul.cs2810.repository.UserRepository;

/**
 * Controller for /menuItem endpoint to add allergens and dietaryTags.
 */
@RestController
@RequestMapping("/user")
public class UserController {

  @Autowired
  private final UserRepository userRepo;

  @Autowired
  private PasswordEncoder passwordEncoder;

  /**
   * Constructor for the controller.
   *
   * @param userRepo user repository
   */
  public UserController(UserRepository userRepo) {
    this.userRepo = userRepo;
  }

  /**
   * Endpoint to register new user.
   *
   * @param request data coming from frontend
   */
  @PostMapping("/register")
  public ResponseEntity<String> register(@RequestBody Map<String, String> request) {
    final String email = request.get("email");
    final String rawPassword = request.get("password");
    final String name = request.get("name");

    String permissionsInput = request.getOrDefault("permissions", "CUSTOMER").toUpperCase();

    if (userRepo.findByEmail(email) != null) {
      return ResponseEntity.badRequest().body("Email already registered.");
    }

    UserStatus permissions;
    permissions = UserStatus.valueOf(permissionsInput);

    final String hashedPassword = passwordEncoder.encode(rawPassword);

    User user;

    switch (permissions) {
      case WAITER:
        user = new Waiter();
        break;
      case KITCHEN:
        user = new KitchenStaff();
        break;
      case CUSTOMER:
        user = new Customer();
        break;
      case ADMIN:
        user = new Staff();
        break;
      default:
        user = new User();
        break;
    }

    user.setName(name);
    user.setEmail(email);
    user.setPasswordHash(hashedPassword);
    user.setPermissions(permissions);

    userRepo.save(user);

    return ResponseEntity.ok("Registration success");
  }

  /**
   * Endpoint to register new user.
   *
   * @param request data coming from frontend
   */
  @PostMapping("/login")
  public ResponseEntity<String> login(@RequestBody Map<String, String> request) {
    String email = request.get("email");
    String rawPassword = request.get("password");

    User user = userRepo.findByEmail(email);
    if (user == null) {
      return ResponseEntity.badRequest().body("User not found");
    }

    if (passwordEncoder.matches(rawPassword, user.getPasswordHash())) {
      return ResponseEntity.ok("Login success");
    } else {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    }
  }
}
