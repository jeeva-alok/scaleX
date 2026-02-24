package com.scalex.analytics.repository;

import com.scalex.analytics.entity.ApiLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ApiLogRepository extends JpaRepository<ApiLog, Long> {
    @Query("SELECT al FROM ApiLog al WHERE al.userId = ?1 AND al.timestamp >= ?2 ORDER BY al.timestamp DESC")
    List<ApiLog> findByUserIdAfter(Long userId, LocalDateTime from);

    @Query("SELECT al FROM ApiLog al WHERE al.userId = ?1 ORDER BY al.timestamp DESC LIMIT 100")
    List<ApiLog> findRecentByUserId(Long userId);
}
