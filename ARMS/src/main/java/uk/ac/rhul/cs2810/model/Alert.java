package uk.ac.rhul.cs2810.model;

import jakarta.persistence.*; 
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "alert")
public class Alert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", length = 50)
    private AlertType type;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "table_id", nullable = false)
    private RestaurantTable table;

    @Column(name = "status", length = 50)
    private String status = "Pending";

    @CreationTimestamp
    @Column(name = "time", updatable = false)
    private LocalDateTime time;

    public Alert() {}

    public Alert(AlertType type, RestaurantTable table) {
        this.type = type;
        this.table = table;
        this.status = "Pending";
    }

    // Getters and Setters
    public Integer getId() {
     return id;
    }
    
    public AlertType getType() {
    return type; 
    }
    
    public void setType(AlertType type) {
      this.type = type;
    }

    public RestaurantTable getTable() {
      return table;
    }
    public void setTable(RestaurantTable table) {
      this.table = table;
    }

    public String getStatus() {
      return status;
    }
    public void setStatus(String status) {
      this.status = status;
    }

    public LocalDateTime getTime() {
      return time;
    }
}