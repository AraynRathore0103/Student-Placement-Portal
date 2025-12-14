package com.placement.portal.service;

import com.placement.portal.dto.dashboard.AdminDashboardDto;
import com.placement.portal.dto.dashboard.StudentDashboardDto;
import com.placement.portal.entity.application.ApplicationStatus;
import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import com.placement.portal.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final ApplicationRepository applicationRepository;
    private final ResourceRepository resourceRepository;
    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final JobRoleRepository jobRoleRepository;
    private final PlacementRepository placementRepository;

    public StudentDashboardDto getStudentStats(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // 1. Calculate Applied Jobs
        long appliedCount = applicationRepository.findByStudent(student).size();

        // 2. Calculate Interviews (Status = INTERVIEW_SCHEDULED)
        long interviewCount = applicationRepository.findByStudent(student).stream()
                .filter(app -> app.getStatus() == ApplicationStatus.INTERVIEW_SCHEDULED)
                .count();

        // 3. Resources (For now, returning total available resources)
        long resourceCount = resourceRepository.count();

        return StudentDashboardDto.builder()
                .appliedJobs(appliedCount)
                .upcomingInterviews(interviewCount)
                .resourcesAccessed(resourceCount)
                .profileCompletion(student.getProfileCompletionPercentage() != null ? student.getProfileCompletionPercentage() : 0)
                .build();
    }

    public AdminDashboardDto getAdminStats() {
        long totalStudents = studentRepository.count();
        long placedStudents = placementRepository.count();
        long companies = companyRepository.count();
        long activeJobs = jobRoleRepository.findByIsActiveTrue().size();

        double rate = (totalStudents > 0) ? ((double) placedStudents / totalStudents) * 100 : 0.0;

        return AdminDashboardDto.builder()
                .totalStudents(totalStudents)
                .placedStudents(placedStudents)
                .registeredCompanies(companies)
                .activeJobs(activeJobs)
                .placementRate(Math.round(rate * 100.0) / 100.0) // Round to 2 decimals
                .build();
    }
}