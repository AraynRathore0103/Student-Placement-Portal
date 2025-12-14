package com.placement.portal.repository;

import com.placement.portal.entity.experience.ExperienceStatus;
import com.placement.portal.entity.experience.InterviewExperience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewExperienceRepository extends JpaRepository<InterviewExperience, Long> {
    List<InterviewExperience> findByStatusOrderByCreatedAtDesc(ExperienceStatus status);
}