package com.eatsy.repository;
import com.eatsy.entity.MenuItem;
import com.eatsy.enums.FoodCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByRestaurant_Id(Long restaurantId);
    List<MenuItem> findByRestaurant_IdAndAvailableTrue(Long restaurantId);
    List<MenuItem> findByRestaurant_IdAndCategory(Long restaurantId, FoodCategory category);
    @Query("SELECT m FROM MenuItem m WHERE m.restaurant.id = :rid AND LOWER(m.name) LIKE LOWER(CONCAT('%',:q,'%'))")
    List<MenuItem> searchInRestaurant(@Param("rid") Long restaurantId, @Param("q") String query);
}
