package com.placement.portal.dto.job;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class JobRoleDto {
    private Long id;
    private Long companyId;
    private String companyName;
    private String title;
    private String description;
    private String location;
    private String salary;
    private Map<String, Object> eligibilityCriteria;
    private LocalDateTime deadline;
    private boolean isActive = true;
}