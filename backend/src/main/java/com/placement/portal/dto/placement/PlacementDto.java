package com.placement.portal.dto.placement;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PlacementDto {
    private Long id;
    private Long studentId;
    private String studentName;
    private String studentEmail;
    private Long companyId;
    private String companyName;
    private Long jobId;
    private String jobTitle;
    private Double packageLpa;
    private LocalDateTime placedDate;
}