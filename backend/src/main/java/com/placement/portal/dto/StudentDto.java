package com.placement.portal.dto;

import lombok.Data;

@Data
public class StudentDto {
    private Long id;
    private String fullName;
    private String enrollmentNo;
    private String email;
    private String contact;
    private String department;
    private String batch;
    private Double cgpa;
    private Integer backlogs;
    private String resumeUrl;
    private String githubLink;
    private String linkedinLink;
    private boolean isPlaced;
}