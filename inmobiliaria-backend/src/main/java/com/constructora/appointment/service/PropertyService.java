package com.constructora.appointment.service;

import com.constructora.appointment.dto.PropertyDTO;
import com.constructora.appointment.entity.Property;
import com.constructora.appointment.exception.ResourceNotFoundException;
import com.constructora.appointment.repository.PropertyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;

    public PropertyService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    @Transactional(readOnly = true)
    public List<PropertyDTO> getAllProperties() {
        return propertyRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    @Transactional(readOnly = true)
    public PropertyDTO getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Propiedad no encontrada con id: " + id));
        return toDTO(property);
    }

    @Transactional(readOnly = true)
    public List<PropertyDTO> getPropertiesByType(Property.PropertyType type) {
        return propertyRepository.findByType(type)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    private PropertyDTO toDTO(Property property) {
        return new PropertyDTO(
            property.getId(),
            property.getTitle(),
            property.getLocation(),
            property.getPrice(),
            property.getType(),
            property.getImageUrl(),
            property.getFeatures(),
            property.getBedrooms(),
            property.getBathrooms(),
            property.getAreaSqm()
        );
    }
}
