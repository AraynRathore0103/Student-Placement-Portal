package com.placement.portal.dto.resource;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ResourceDto {
    private Long id;
    private String title;
    private String description;
    private String type;
    private String url;
    private LocalDateTime uploadedAt;
}