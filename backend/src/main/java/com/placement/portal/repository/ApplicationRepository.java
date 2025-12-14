package com.placement.portal.repository;

import com.placement.portal.entity.application.Application;
import com.placement.portal.entity.company.JobRole;
import com.placement.portal.entity.user.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    // Returns true if a row exists with this student AND this job
    boolean existsByStudentAndJobRole(Student student, JobRole jobRole);

    // Fetch all applications for a specific student (for "My Applications" page)
    List<Application> findByStudent(Student student);
    List<Application> findByJobRole_Id(Long jobId);
}