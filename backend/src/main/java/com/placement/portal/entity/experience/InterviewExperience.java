package com.placement.portal.entity.experience;

import com.placement.portal.entity.user.Student;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "interview_experiences")
@Data
public class InterviewExperience {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    private String companyName;
    private String role;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(columnDefinition = "TEXT")
    private String tips;

    // Store rounds as a JSON array of strings: ["Aptitude", "Technical", "HR"]
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<String> rounds;

    @Enumerated(EnumType.STRING)
    private ExperienceStatus status = ExperienceStatus.PENDING;

    @CreationTimestamp
    private LocalDateTime createdAt;
}