package com.placement.portal.dto.dashboard;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class StudentDashboardDto {
    private long appliedJobs;
    private long upcomingInterviews;
    private long resourcesAccessed;
    private int profileCompletion;
}