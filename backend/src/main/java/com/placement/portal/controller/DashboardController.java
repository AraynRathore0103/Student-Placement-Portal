package com.placement.portal.controller;

import com.placement.portal.dto.dashboard.AdminDashboardDto;
import com.placement.portal.dto.dashboard.StudentDashboardDto;
import com.placement.portal.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/student/stats")
    public ResponseEntity<StudentDashboardDto> getStudentStats(Principal principal) {
        return ResponseEntity.ok(dashboardService.getStudentStats(principal.getName()));
    }

    @GetMapping("/admin/stats")
    public ResponseEntity<AdminDashboardDto> getAdminStats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }
}