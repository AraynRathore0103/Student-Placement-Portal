package com.placement.portal.controller;

import com.placement.portal.dto.experience.InterviewExperienceDto;
import com.placement.portal.service.InterviewExperienceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/experiences")
@RequiredArgsConstructor
public class ExperienceController {

    private final InterviewExperienceService experienceService;

    @PostMapping
    public ResponseEntity<InterviewExperienceDto> submitExperience(
            @RequestBody InterviewExperienceDto dto,
            Principal principal) {
        return ResponseEntity.ok(experienceService.submitExperience(principal.getName(), dto));
    }

    @GetMapping
    public ResponseEntity<List<InterviewExperienceDto>> getAllExperiences() {
        return ResponseEntity.ok(experienceService.getAllApproved());
    }
}