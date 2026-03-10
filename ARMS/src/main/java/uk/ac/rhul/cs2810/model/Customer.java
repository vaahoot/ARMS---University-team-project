package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Table;

/**
 * Class which contains customer information.
 */
@Entity
@Table(name = "customer")

@PrimaryKeyJoinColumn(name = "user_id")
public class Customer extends User {

  /** Empty constructor. **/
  public Customer() {
    this.setPermissions(UserStatus.CUSTOMER);
  }


}
