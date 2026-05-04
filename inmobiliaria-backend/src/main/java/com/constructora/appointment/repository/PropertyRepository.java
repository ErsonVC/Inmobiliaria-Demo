package com.constructora.appointment.repository;

import com.constructora.appointment.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {

    List<Property> findByType(Property.PropertyType type);

    List<Property> findByActiveTrueOrderByCreatedAtDesc();
}
