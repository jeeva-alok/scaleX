package com.scalex.analytics.repository;

import com.scalex.analytics.entity.RejectedRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RejectedRequestRepository extends JpaRepository<RejectedRequest, Long> {
    @Query("SELECT rr FROM RejectedRequest rr WHERE rr.userId = ?1 AND rr.timestamp >= ?2 ORDER BY rr.timestamp DESC")
    List<RejectedRequest> findByUserIdAfter(Long userId, LocalDateTime from);

    @Query("SELECT rr FROM RejectedRequest rr WHERE rr.userId = ?1 ORDER BY rr.timestamp DESC LIMIT 50")
    List<RejectedRequest> findRecentByUserId(Long userId);
}
