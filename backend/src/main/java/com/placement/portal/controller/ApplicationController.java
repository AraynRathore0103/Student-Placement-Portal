package com.placement.portal.controller;

import com.placement.portal.dto.application.ApplicationDto;
import com.placement.portal.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    // Apply for a specific job
    @PostMapping("/{jobId}/apply")
    public ResponseEntity<String> applyForJob(@PathVariable Long jobId, Principal principal) {
        applicationService.applyForJob(principal.getName(), jobId);
        return ResponseEntity.ok("Application submitted successfully");
    }

    // Get history of applied jobs
    @GetMapping("/my-applications")
    public ResponseEntity<List<ApplicationDto>> getMyApplications(Principal principal) {
        return ResponseEntity.ok(applicationService.getMyApplications(principal.getName()));
    }
    // --- Admin: Get Applicants for a Job ---
    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<ApplicationDto>> getApplicants(@PathVariable Long jobId) {
        return ResponseEntity.ok(applicationService.getApplicants(jobId));
    }

    // --- Admin: Update Status ---
    @PutMapping("/{id}/status")
    public ResponseEntity<String> updateStatus(@PathVariable Long id, @RequestParam String status) {
        applicationService.updateStatus(id, status);
        return ResponseEntity.ok("Status updated successfully");
    }
}