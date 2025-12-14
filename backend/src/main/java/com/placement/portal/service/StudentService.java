package com.placement.portal.service;

import com.placement.portal.dto.StudentDto;
import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import com.placement.portal.repository.StudentRepository;
import com.placement.portal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    private final FileStorageService fileStorageService;

    // Helper method to find Student entity by User Email
    private Student getStudentByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        return studentRepository.findByEnrollmentNo(user.getEmail())

                .orElse(null);

    }

    public StudentDto getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        return mapToDto(student);
    }

    public StudentDto updateProfile(String email, StudentDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // Update fields
        student.setContact(dto.getContact());
        student.setDepartment(dto.getDepartment());
        student.setBatch(dto.getBatch());
        student.setCgpa(dto.getCgpa());
        student.setBacklogs(dto.getBacklogs());
        student.setResumeUrl(dto.getResumeUrl());

        updateCompletionStatus(student);

        Student savedStudent = studentRepository.save(student);
        return mapToDto(savedStudent);
    }

    private void updateCompletionStatus(Student student) {
        int total = 0;
        int filled = 0;
        // Check logic for fields (Example)
        if(student.getCgpa() != null) filled++; total++;
        if(student.getResumeUrl() != null) filled++; total++;
        // ... add more fields
        if(total > 0) {
            student.setProfileCompletionPercentage((filled * 100) / total);
        }
    }

    private StudentDto mapToDto(Student student) {
        StudentDto dto = modelMapper.map(student, StudentDto.class);
        dto.setEmail(student.getUser().getEmail());
        return dto;
    }
    public StudentDto uploadResume(String email, MultipartFile file) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        // 1. Store File
        String fileName = fileStorageService.storeFile(file);

        // 2. Generate Download URL
        // We reuse the Resource download endpoint logic, or you can create a specific one for resumes.
        // For simplicity, let's assume we use a generic download endpoint or serve static files.
        // Here we point to the resource download endpoint we made earlier, which works for any file in the upload folder.
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/resources/download/")
                .path(fileName)
                .toUriString();

        // 3. Update Student Record
        student.setResumeUrl(fileDownloadUri);
        studentRepository.save(student);

        return mapToDto(student);
    }
}