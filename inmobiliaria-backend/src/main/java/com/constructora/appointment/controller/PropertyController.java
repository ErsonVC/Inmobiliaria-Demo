package com.constructora.appointment.controller;

import com.constructora.appointment.dto.PropertyDTO;
import com.constructora.appointment.entity.Property;
import com.constructora.appointment.service.PropertyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/properties")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    public ResponseEntity<List<PropertyDTO>> getAllProperties() {
        List<PropertyDTO> properties = propertyService.getAllProperties();
        return ResponseEntity.ok(properties);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PropertyDTO> getPropertyById(@PathVariable Long id) {
        PropertyDTO property = propertyService.getPropertyById(id);
        return ResponseEntity.ok(property);
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<PropertyDTO>> getPropertiesByType(@PathVariable Property.PropertyType type) {
        List<PropertyDTO> properties = propertyService.getPropertiesByType(type);
        return ResponseEntity.ok(properties);
    }
}
