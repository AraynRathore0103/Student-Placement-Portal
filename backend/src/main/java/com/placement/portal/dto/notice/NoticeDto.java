package com.placement.portal.dto.notice;

import com.placement.portal.entity.notice.NoticeType;
import lombok.Data;
import java.time.LocalDate;

@Data
public class NoticeDto {
    private Long id;
    private String title;
    private String description;
    private NoticeType type;
    private LocalDate publishDate;
}