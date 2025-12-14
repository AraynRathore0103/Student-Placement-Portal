package com.placement.portal.controller;

import com.placement.portal.dto.job.CompanyDto;
import com.placement.portal.dto.job.JobRoleDto;
import com.placement.portal.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    // --- COMPANIES ---

    @GetMapping("/companies")
    public ResponseEntity<List<CompanyDto>> getAllCompanies() {
        return ResponseEntity.ok(jobService.getAllCompanies());
    }

    @PostMapping("/admin/companies")
    public ResponseEntity<CompanyDto> createCompany(@RequestBody CompanyDto dto) {
        return ResponseEntity.ok(jobService.createCompany(dto));
    }

    @PutMapping("/admin/companies/{id}")
    public ResponseEntity<CompanyDto> updateCompany(@PathVariable Long id, @RequestBody CompanyDto dto) {
        return ResponseEntity.ok(jobService.updateCompany(id, dto));
    }

    @DeleteMapping("/admin/companies/{id}")
    public ResponseEntity<Void> deleteCompany(@PathVariable Long id) {
        jobService.deleteCompany(id);
        return ResponseEntity.noContent().build();
    }

    // --- JOBS ---

    @GetMapping("/jobs")
    public ResponseEntity<List<JobRoleDto>> getAllActiveJobs() {
        return ResponseEntity.ok(jobService.getAllActiveJobs());
    }

    @GetMapping("/jobs/company/{companyId}")
    public ResponseEntity<List<JobRoleDto>> getJobsByCompany(@PathVariable Long companyId) {
        return ResponseEntity.ok(jobService.getJobsByCompany(companyId));
    }

    @PostMapping("/admin/jobs")
    public ResponseEntity<JobRoleDto> createJob(@RequestBody JobRoleDto dto) {
        return ResponseEntity.ok(jobService.createJob(dto));
    }

    @PutMapping("/admin/jobs/{id}")
    public ResponseEntity<JobRoleDto> updateJob(@PathVariable Long id, @RequestBody JobRoleDto dto) {
        return ResponseEntity.ok(jobService.updateJob(id, dto));
    }

    @DeleteMapping("/admin/jobs/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.noContent().build();
    }
}