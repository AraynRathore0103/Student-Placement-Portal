package com.placement.portal.dto.dashboard;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminDashboardDto {
    private long totalStudents;
    private long placedStudents;
    private long registeredCompanies;
    private long activeJobs;
    private double placementRate;
}