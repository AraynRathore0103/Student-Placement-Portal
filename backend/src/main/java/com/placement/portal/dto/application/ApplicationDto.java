package com.placement.portal.dto.application;

import com.placement.portal.entity.application.ApplicationStatus;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ApplicationDto {
    private Long id;
    private Long jobId;
    private String companyName;
    private String jobTitle;
    private String location;
    private String salary;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private Double studentCgpa;
    private String studentResumeUrl;
}