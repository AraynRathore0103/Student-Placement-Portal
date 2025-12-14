package com.placement.portal.dto.job;

import lombok.Data;

@Data
public class CompanyDto {
    private Long id;
    private String name;
    private String website;
    private String location;
    private String description;
}