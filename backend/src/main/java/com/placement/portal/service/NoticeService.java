package com.placement.portal.service;

import com.placement.portal.dto.notice.NoticeDto;
import com.placement.portal.entity.notice.Notice;
import com.placement.portal.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final ModelMapper modelMapper;

    public List<NoticeDto> getAllNotices() {
        // Fetch only non-deleted
        return noticeRepository.findByDeletedFalseOrderByPublishDateDesc().stream()
                .map(n -> modelMapper.map(n, NoticeDto.class))
                .collect(Collectors.toList());
    }

    public NoticeDto createNotice(NoticeDto dto) {
        Notice notice = modelMapper.map(dto, Notice.class);
        return modelMapper.map(noticeRepository.save(notice), NoticeDto.class);
    }

    // UPDATE NOTICE
    public NoticeDto updateNotice(Long id, NoticeDto dto) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notice not found"));
        notice.setTitle(dto.getTitle());
        notice.setDescription(dto.getDescription());
        notice.setType(dto.getType());
        notice.setPublishDate(dto.getPublishDate());
        return modelMapper.map(noticeRepository.save(notice), NoticeDto.class);
    }

    // SOFT DELETE NOTICE
    public void deleteNotice(Long id) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notice not found"));
        notice.setDeleted(true);
        noticeRepository.save(notice);
    }
}