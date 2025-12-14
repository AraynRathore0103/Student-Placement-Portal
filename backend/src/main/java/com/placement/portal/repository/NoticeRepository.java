package com.placement.portal.repository;

import com.placement.portal.entity.notice.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {
    // Fetch latest notices first
    List<Notice> findAllByOrderByPublishDateDesc();
    List<Notice> findByDeletedFalseOrderByPublishDateDesc();
    List<Notice> findByDeletedFalse();
}