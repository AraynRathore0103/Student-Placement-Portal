package com.placement.portal.entity.user;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Links Student profile to Log in User account
    @OneToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user;

    @Column(unique = true, nullable = false)
    private String enrollmentNo;

    private String fullName;
    private String contact;
    private String department;
    private String batch;

    private Double cgpa;
    private Integer backlogs;

    private String resumeUrl;
    private Integer profileCompletionPercentage;

    private boolean isPlaced = false;
}