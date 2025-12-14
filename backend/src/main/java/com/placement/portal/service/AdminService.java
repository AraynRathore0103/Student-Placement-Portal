package com.placement.portal.service;

import com.placement.portal.dto.StudentDto;
import com.placement.portal.entity.user.Student;
import com.placement.portal.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final StudentRepository studentRepository;
    private final ModelMapper modelMapper;

    public List<StudentDto> getAllStudents() {
        return studentRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // Helper to map Entity to DTO including Email from User entity
    private StudentDto mapToDto(Student student) {
        StudentDto dto = modelMapper.map(student, StudentDto.class);
        if (student.getUser() != null) {
            dto.setEmail(student.getUser().getEmail());
        }
        return dto;
    }
}