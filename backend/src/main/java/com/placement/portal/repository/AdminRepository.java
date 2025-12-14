package com.placement.portal.repository;

import com.placement.portal.entity.user.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    boolean existsByAdminId(String adminId);
    Optional<Admin> findByUser_Id(Long userId);
}