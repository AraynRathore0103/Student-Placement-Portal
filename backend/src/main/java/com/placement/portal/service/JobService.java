package com.placement.portal.service;

import com.placement.portal.dto.job.CompanyDto;
import com.placement.portal.dto.job.JobRoleDto;
import com.placement.portal.entity.company.Company;
import com.placement.portal.entity.company.JobRole;
import com.placement.portal.repository.CompanyRepository;
import com.placement.portal.repository.JobRoleRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final CompanyRepository companyRepository;
    private final JobRoleRepository jobRoleRepository;
    private final ModelMapper modelMapper;

    // --- Company Management ---

    public CompanyDto createCompany(CompanyDto dto) {
        Company company = modelMapper.map(dto, Company.class);
        return modelMapper.map(companyRepository.save(company), CompanyDto.class);
    }

    public List<CompanyDto> getAllCompanies() {
        // Fetch only non-deleted
        return companyRepository.findByDeletedFalse().stream()
                .map(c -> modelMapper.map(c, CompanyDto.class))
                .collect(Collectors.toList());
    }

    public CompanyDto updateCompany(Long id, CompanyDto dto) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        company.setName(dto.getName());
        company.setLocation(dto.getLocation());
        company.setWebsite(dto.getWebsite());
        company.setDescription(dto.getDescription());
        return modelMapper.map(companyRepository.save(company), CompanyDto.class);
    }

    public void deleteCompany(Long id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        company.setDeleted(true); // Soft delete
        companyRepository.save(company);

        // Optional: Soft delete all jobs associated with this company
        List<JobRole> jobs = jobRoleRepository.findByCompany_IdAndDeletedFalse(id);
        jobs.forEach(job -> job.setDeleted(true));
        jobRoleRepository.saveAll(jobs);
    }
    // --- Job Management ---

    @Transactional
    public JobRoleDto createJob(JobRoleDto dto) {
        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Company not found"));
        JobRole job = modelMapper.map(dto, JobRole.class);
        job.setCompany(company);
        job.setActive(true);
        return mapJobToDto(jobRoleRepository.save(job));
    }

    public List<JobRoleDto> getAllActiveJobs() {
        return jobRoleRepository.findByIsActiveTrueAndDeletedFalse().stream()
                .map(this::mapJobToDto)
                .collect(Collectors.toList());
    }

    public List<JobRoleDto> getJobsByCompany(Long companyId) {
        return jobRoleRepository.findByCompany_IdAndDeletedFalse(companyId).stream()
                .map(this::mapJobToDto)
                .collect(Collectors.toList());
    }

    public JobRoleDto updateJob(Long id, JobRoleDto dto) {
        JobRole job = jobRoleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        job.setTitle(dto.getTitle());
        job.setSalary(dto.getSalary());
        job.setLocation(dto.getLocation());
        job.setDeadline(dto.getDeadline());
        // Update criteria if needed
        return mapJobToDto(jobRoleRepository.save(job));
    }

    public void deleteJob(Long id) {
        JobRole job = jobRoleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        job.setDeleted(true);
        jobRoleRepository.save(job);
    }

    private JobRoleDto mapJobToDto(JobRole job) {
        JobRoleDto dto = modelMapper.map(job, JobRoleDto.class);
        dto.setCompanyId(job.getCompany().getId());
        dto.setCompanyName(job.getCompany().getName());
        return dto;
    }
}