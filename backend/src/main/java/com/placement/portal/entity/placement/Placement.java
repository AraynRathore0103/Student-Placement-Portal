package com.placement.portal.entity.placement;

import com.placement.portal.entity.company.Company;
import com.placement.portal.entity.company.JobRole;
import com.placement.portal.entity.user.Student;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "placements")
@Data
public class Placement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Student student;

    @ManyToOne
    private Company company;

    @ManyToOne
    private JobRole jobRole;

    private Double packageLpa;
    private LocalDateTime placedDate;
}