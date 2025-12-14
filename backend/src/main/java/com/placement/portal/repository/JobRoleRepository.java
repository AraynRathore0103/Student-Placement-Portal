package com.placement.portal.repository;

import com.placement.portal.entity.company.JobRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRoleRepository extends JpaRepository<JobRole, Long> {
    List<JobRole> findByIsActiveTrue(); // To show only active jobs to students
    List<JobRole> findByCompany_Id(Long companyId);
    List<JobRole> findByIsActiveTrueAndDeletedFalse();
    List<JobRole> findByDeletedFalse();
    List<JobRole> findByCompany_IdAndDeletedFalse(Long companyId);
}