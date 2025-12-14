package com.placement.portal.entity.company;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "job_roles")
@Data
public class JobRole {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Many Jobs can belong to One Company
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(nullable = false)
    private String title;

    private String description;
    private String location;
    private String salary;

    // This stores complex rules like: {"minCgpa": 7.5, "allowedBranches": ["CSE", "IT"]}
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> eligibilityCriteria;

    private LocalDateTime deadline;

    private boolean isActive = true;

    @CreationTimestamp
    private LocalDateTime postedAt;


    @Column(columnDefinition = "boolean default false")
    private boolean deleted = false;
}