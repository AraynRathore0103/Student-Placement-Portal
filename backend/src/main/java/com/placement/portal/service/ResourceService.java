package com.placement.portal.service;

import com.placement.portal.dto.resource.ResourceDto;
import com.placement.portal.entity.resource.Resource;
import com.placement.portal.repository.ResourceRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final ResourceRepository resourceRepository;
    private final FileStorageService fileStorageService;
    private final ModelMapper modelMapper;

    public ResourceDto uploadResource(String title, String description, String type, MultipartFile file) {
        // 1. Store file on disk
        String fileName = fileStorageService.storeFile(file);

        // 2. Generate download URL
        String fileDownloadUri = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/resources/download/")
                .path(fileName)
                .toUriString();

        // 3. Save metadata to DB
        Resource resource = new Resource();
        resource.setTitle(title);
        resource.setDescription(description);
        resource.setType(type); // PDF, Video, etc.
        resource.setUrl(fileDownloadUri); // Store the full URL

        Resource savedResource = resourceRepository.save(resource);
        return modelMapper.map(savedResource, ResourceDto.class);
    }

    public List<ResourceDto> getAllResources() {
        return resourceRepository.findAll().stream()
                .map(res -> modelMapper.map(res, ResourceDto.class))
                .collect(Collectors.toList());
    }
}