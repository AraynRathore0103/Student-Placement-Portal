package com.placement.portal.service;

import com.placement.portal.dto.AuthResponse;
import com.placement.portal.dto.LoginRequest;
import com.placement.portal.dto.RegisterRequest;
import com.placement.portal.entity.user.Role;
import com.placement.portal.entity.user.Student;
import com.placement.portal.entity.user.User;
import com.placement.portal.repository.StudentRepository;
import com.placement.portal.repository.UserRepository;
import com.placement.portal.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import com.placement.portal.dto.auth.RegisterAdminRequest;
import com.placement.portal.entity.user.Admin;
import com.placement.portal.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Value; // Import Value
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AdminRepository adminRepository;
    @Value("${admin.registration.secret}") // Read from properties
    private String adminSecretKey;

    @Transactional
    public AuthResponse registerAdmin(RegisterAdminRequest request) {
        // 1. Security Check: Verify Secret Key
        if (!adminSecretKey.equals(request.getAdminKey())) {
            throw new RuntimeException("Invalid Admin Registration Key");
        }

        // 2. Check if user exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        if (adminRepository.existsByAdminId(request.getAdminId())) {
            throw new RuntimeException("Admin ID already registered");
        }

        // 3. Create User (Login Credentials)
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.ADMIN); // <--- CRITICAL: Set Role to ADMIN

        User savedUser = userRepository.save(user);

        // 4. Create Admin Profile
        Admin admin = new Admin();
        admin.setUser(savedUser);
        admin.setFullName(request.getFullName());
        admin.setAdminId(request.getAdminId());
        admin.setDesignation(request.getDesignation());
        admin.setContact(request.getContact());

        adminRepository.save(admin);

        // 5. Generate Token
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(token, user.getRole().name());
    }

    @Transactional // Ensures both User and Student are saved, or neither is (Rollback on failure)
    public AuthResponse registerStudent(RegisterRequest request) {
        // 1. Check if user exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        if (studentRepository.existsByEnrollmentNo(request.getEnrollmentNumber())) {
            throw new RuntimeException("Enrollment number already registered");
        }

        // 2. Create and Save User (Login Credentials)
        User user = new User();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword())); // Encrypt password
        user.setRole(Role.STUDENT);

        User savedUser = userRepository.save(user);

        // 3. Create and Save Student (Profile Details)
        Student student = new Student();
        student.setUser(savedUser); // Link to the User we just created
        student.setFullName(request.getFullName());
        student.setEnrollmentNo(request.getEnrollmentNumber());

        studentRepository.save(student);

        // 4. Generate Token immediately so they don't have to login again
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(token, user.getRole().name());
    }

    public AuthResponse login(LoginRequest request) {
        // 1. Authenticate (This throws exception if password is wrong)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        // 2. If we get here, credentials are correct. Fetch User.
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 3. Generate Token
        String token = jwtUtil.generateToken(user);
        return new AuthResponse(token, user.getRole().name());
    }
}