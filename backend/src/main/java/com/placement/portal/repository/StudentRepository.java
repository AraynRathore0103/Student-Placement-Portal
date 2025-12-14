package com.placement.portal.repository;

import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEnrollmentNo(String enrollmentNo);
    boolean existsByEnrollmentNo(String enrollmentNo);
    Optional<Student> findByUser(User user);
}