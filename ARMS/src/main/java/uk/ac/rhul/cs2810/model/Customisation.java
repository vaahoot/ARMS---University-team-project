package uk.ac.rhul.cs2810.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_item_customisation")
public class Customisation {
  @Id
  @GeneratedValue
  private long id;

  @ManyToOne
  @JoinColumn(name = "order_item_id", nullable = false)
  private OrderItem orderItem;

  @Column(name = "ingredient_id", nullable = false)
  private long ingredientId;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false)
  private CustomisationType type;

  public Customisation() {}

  public Customisation(OrderItem orderItem, long ingredientId, CustomisationType type) {
    this.orderItem = orderItem;
    this.ingredientId = ingredientId;
    this.type = type;
  }

  public long getId() {
    return id;
  }

  public OrderItem getOrderItem() {
    return orderItem;
  }

  public void setOrderItem(OrderItem orderItem) {
    this.orderItem = orderItem;
  }

  public long getIngredientId() {
    return ingredientId;
  }

  public void setIngredientId(long ingredientId) {
    this.ingredientId = ingredientId;
  }

  public CustomisationType getType() {
    return type;
  }

  public void setType(CustomisationType type) {
    this.type = type;
  }

}
