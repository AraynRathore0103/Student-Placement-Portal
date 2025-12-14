package com.placement.portal.controller;

import com.placement.portal.dto.placement.PlacementDto;
import com.placement.portal.service.PlacementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/placements")
@RequiredArgsConstructor
public class PlacementController {

    private final PlacementService placementService;

    // Admin: Add a new placement record
    @PostMapping("/admin")
    public ResponseEntity<PlacementDto> addPlacement(@RequestBody PlacementDto dto) {
        return ResponseEntity.ok(placementService.addPlacement(dto));
    }

    // Public/Admin: View all records
    @GetMapping
    public ResponseEntity<List<PlacementDto>> getAllPlacements() {
        return ResponseEntity.ok(placementService.getAllPlacements());
    }
}