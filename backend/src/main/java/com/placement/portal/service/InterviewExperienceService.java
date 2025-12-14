package com.placement.portal.service;

import com.placement.portal.dto.experience.InterviewExperienceDto;
import com.placement.portal.entity.experience.ExperienceStatus;
import com.placement.portal.entity.experience.InterviewExperience;
import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import com.placement.portal.repository.InterviewExperienceRepository;
import com.placement.portal.repository.StudentRepository;
import com.placement.portal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InterviewExperienceService {

    private final InterviewExperienceRepository experienceRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Transactional
    public InterviewExperienceDto submitExperience(String email, InterviewExperienceDto dto) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Student student = studentRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("Student profile not found"));

        InterviewExperience experience = modelMapper.map(dto, InterviewExperience.class);
        experience.setStudent(student);
        experience.setStatus(ExperienceStatus.APPROVED); // Auto-approve for testing simplicity!
        // In production: set to PENDING

        InterviewExperience saved = experienceRepository.save(experience);

        InterviewExperienceDto responseDto = modelMapper.map(saved, InterviewExperienceDto.class);
        responseDto.setStudentName(student.getFullName());
        return responseDto;
    }

    public List<InterviewExperienceDto> getAllApproved() {
        return experienceRepository.findByStatusOrderByCreatedAtDesc(ExperienceStatus.APPROVED).stream()
                .map(exp -> {
                    InterviewExperienceDto dto = modelMapper.map(exp, InterviewExperienceDto.class);
                    dto.setStudentName(exp.getStudent().getFullName());
                    return dto;
                })
                .collect(Collectors.toList());
    }
}