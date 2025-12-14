package com.placement.portal.dto.experience;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class InterviewExperienceDto {
    private Long id;
    private String studentName;
    private String companyName;
    private String role;
    private String content;
    private String tips;
    private List<String> rounds;
    private String status;
    private LocalDateTime createdAt;
}