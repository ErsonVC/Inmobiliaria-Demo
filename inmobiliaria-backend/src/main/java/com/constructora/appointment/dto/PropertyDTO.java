package com.constructora.appointment.dto;

import com.constructora.appointment.entity.Property;

import java.math.BigDecimal;
import java.util.List;

public record PropertyDTO(
    Long id,
    String title,
    String location,
    BigDecimal price,
    Property.PropertyType type,
    String imageUrl,
    List<String> features,
    Integer bedrooms,
    Integer bathrooms,
    Integer areaSqm
) {}
