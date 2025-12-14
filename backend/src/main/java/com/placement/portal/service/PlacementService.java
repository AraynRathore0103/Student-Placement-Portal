package com.placement.portal.service;

import com.placement.portal.dto.placement.PlacementDto;
import com.placement.portal.entity.company.Company;
import com.placement.portal.entity.company.JobRole;
import com.placement.portal.entity.placement.Placement;
import com.placement.portal.entity.user.Student;
import com.placement.portal.repository.CompanyRepository;
import com.placement.portal.repository.JobRoleRepository;
import com.placement.portal.repository.PlacementRepository;
import com.placement.portal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlacementService {

    private final PlacementRepository placementRepository;
    private final StudentRepository studentRepository;
    private final CompanyRepository companyRepository;
    private final JobRoleRepository jobRoleRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public PlacementDto addPlacement(PlacementDto dto) {
        // 1. Fetch Entities
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Company company = companyRepository.findById(dto.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Company not found"));

        JobRole jobRole = jobRoleRepository.findById(dto.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // 2. Create Placement Record
        Placement placement = new Placement();
        placement.setStudent(student);
        placement.setCompany(company);
        placement.setJobRole(jobRole);
        placement.setPackageLpa(dto.getPackageLpa());
        placement.setPlacedDate(java.time.LocalDateTime.now());

        // 3. Mark Student as Placed
        student.setPlaced(true);
        studentRepository.save(student);

        // 4. Save & Return
        Placement saved = placementRepository.save(placement);
        return mapToDto(saved);
    }

    public List<PlacementDto> getAllPlacements() {
        return placementRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    private PlacementDto mapToDto(Placement placement) {
        PlacementDto dto = modelMapper.map(placement, PlacementDto.class);
        dto.setStudentName(placement.getStudent().getFullName());
        dto.setStudentEmail(placement.getStudent().getUser().getEmail());
        dto.setCompanyName(placement.getCompany().getName());
        dto.setJobTitle(placement.getJobRole().getTitle());
        return dto;
    }
}