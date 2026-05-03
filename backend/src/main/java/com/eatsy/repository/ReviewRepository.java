package com.eatsy.repository;
import com.eatsy.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByRestaurant_Id(Long restaurantId);
    List<Review> findByMenuItem_Id(Long menuItemId);
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.restaurant.id = :rid")
    Double avgRatingForRestaurant(@Param("rid") Long restaurantId);
}
