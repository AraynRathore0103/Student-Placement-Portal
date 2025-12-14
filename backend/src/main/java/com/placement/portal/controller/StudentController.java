package com.placement.portal.controller;

import com.placement.portal.dto.StudentDto;
import com.placement.portal.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;

import java.security.Principal;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/profile")
    public ResponseEntity<StudentDto> getProfile(Principal principal) {
        // principal.getName() returns the email from the JWT token
        return ResponseEntity.ok(studentService.getProfile(principal.getName()));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentDto> updateProfile(@RequestBody StudentDto studentDto, Principal principal) {
        return ResponseEntity.ok(studentService.updateProfile(principal.getName(), studentDto));
    }

    @PostMapping("/resume")
    public ResponseEntity<StudentDto> uploadResume(@RequestParam("file") MultipartFile file, Principal principal) {
        return ResponseEntity.ok(studentService.uploadResume(principal.getName(), file));
    }
}