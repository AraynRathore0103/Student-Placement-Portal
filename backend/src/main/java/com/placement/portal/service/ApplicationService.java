package com.placement.portal.service;

import com.placement.portal.dto.application.ApplicationDto;
import com.placement.portal.entity.application.Application;
import com.placement.portal.entity.application.ApplicationStatus;
import com.placement.portal.entity.company.JobRole;
import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import com.placement.portal.repository.ApplicationRepository;
import com.placement.portal.repository.JobRoleRepository;
import com.placement.portal.repository.StudentRepository;
import com.placement.portal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final JobRoleRepository jobRoleRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public void applyForJob(String userEmail, Long jobId) {
        // 1. Fetch Student Profile
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // 2. Fetch Job Details
        JobRole job = jobRoleRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // 3. Check 1: Already Applied?
        if (applicationRepository.existsByStudentAndJobRole(student, job)) {
            throw new RuntimeException("You have already applied for this job");
        }

        // 4. Check 2: Eligibility Criteria (The Complex Part)
        checkEligibility(student, job.getEligibilityCriteria());

        // 5. Success! Save the Application
        Application application = new Application();
        application.setStudent(student);
        application.setJobRole(job);
        application.setStatus(ApplicationStatus.APPLIED);

        applicationRepository.save(application);
    }

    public List<ApplicationDto> getMyApplications(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        return applicationRepository.findByStudent(student).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private void checkEligibility(Student student, Map<String, Object> criteria) {
        if (criteria == null) return; // No rules? Everyone is eligible.

        // Check CGPA
        if (criteria.containsKey("minCgpa")) {
            double minCgpa = Double.parseDouble(criteria.get("minCgpa").toString());
            if (student.getCgpa() == null || student.getCgpa() < minCgpa) {
                throw new RuntimeException("Eligibility Failed: CGPA is below required " + minCgpa);
            }
        }

        // Check Backlogs
        if (criteria.containsKey("maxBacklogs")) {
            int maxBacklogs = Integer.parseInt(criteria.get("maxBacklogs").toString());
            if (student.getBacklogs() == null || student.getBacklogs() > maxBacklogs) {
                throw new RuntimeException("Eligibility Failed: Too many active backlogs");
            }
        }

        // Check Branch/Department
        if (criteria.containsKey("branches")) {
            List<String> allowedBranches = (List<String>) criteria.get("branches");
            if (student.getDepartment() == null || !allowedBranches.contains(student.getDepartment())) {
                throw new RuntimeException("Eligibility Failed: Department " + student.getDepartment() + " not allowed");
            }
        }
    }

    private ApplicationDto mapToDto(Application app) {
        ApplicationDto dto = new ApplicationDto();
        dto.setId(app.getId());
        dto.setJobId(app.getJobRole().getId());
        dto.setCompanyName(app.getJobRole().getCompany().getName());
        dto.setJobTitle(app.getJobRole().getTitle());
        dto.setLocation(app.getJobRole().getLocation());
        dto.setSalary(app.getJobRole().getSalary());
        dto.setStatus(app.getStatus());
        dto.setAppliedAt(app.getAppliedAt());
        return dto;
    }

        public List<ApplicationDto> getApplicants(Long jobId) {
            return applicationRepository.findByJobRole_Id(jobId).stream()
                    .map(this::mapToDtoWithStudentDetails) // Use the detailed mapper
                    .collect(Collectors.toList());
        }

        // 2. Update Application Status (Shortlist/Reject)
        public void updateStatus(Long applicationId, String status) {
            Application app = applicationRepository.findById(applicationId)
                    .orElseThrow(() -> new RuntimeException("Application not found"));

            // Convert string to Enum safely
            app.setStatus(ApplicationStatus.valueOf(status.toUpperCase()));
            applicationRepository.save(app);
        }

        // Updated Mapper to include Student Info
        private ApplicationDto mapToDtoWithStudentDetails(Application app) {
            ApplicationDto dto = mapToDto(app); // Reuse basic mapping

            // Add Student Details
            if (app.getStudent() != null) {
                dto.setStudentId(app.getStudent().getId());
                dto.setStudentName(app.getStudent().getFullName());
                dto.setStudentCgpa(app.getStudent().getCgpa());
                dto.setStudentResumeUrl(app.getStudent().getResumeUrl());
                if (app.getStudent().getUser() != null) {
                    dto.setStudentEmail(app.getStudent().getUser().getEmail());
                }
            }
            return dto;
        }
}