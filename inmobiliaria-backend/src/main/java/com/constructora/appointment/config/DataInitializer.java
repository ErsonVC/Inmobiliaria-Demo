package com.constructora.appointment.config;

import com.constructora.appointment.entity.Property;
import com.constructora.appointment.entity.User;
import com.constructora.appointment.repository.PropertyRepository;
import com.constructora.appointment.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PropertyRepository propertyRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        initUsers();
        initProperties();
    }

    private void initUsers() {
        // Create admin user if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@luxebuild.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFullName("Administrador");
            admin.setRole(User.Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
            logger.info("Admin user created successfully");
        }

        // Create sales user if not exists
        if (!userRepository.existsByUsername("sales")) {
            User sales = new User();
            sales.setUsername("sales");
            sales.setEmail("ventas@luxebuild.com");
            sales.setPassword(passwordEncoder.encode("sales123"));
            sales.setFullName("Equipo Ventas");
            sales.setRole(User.Role.SALES);
            sales.setActive(true);
            userRepository.save(sales);
            logger.info("Sales user created successfully");
        }
    }

    private void initProperties() {
        // Only create properties if table is empty
        if (propertyRepository.count() == 0) {
            createProperty(
                "Torre Platinum Residences",
                "Polanco, Ciudad de México",
                new BigDecimal("8500000.00"),
                Property.PropertyType.PRE_VENTA,
                "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800",
                Arrays.asList("Vista panorámica", "Gimnasio", "Alberca", "Seguridad 24h"),
                2, 2, 120
            );

            createProperty(
                "Villas del Bosque",
                "Valle de Bravo, Estado de México",
                new BigDecimal("12500000.00"),
                Property.PropertyType.CONSTRUCCION,
                "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
                Arrays.asList("Jardín privado", "Casa club", "Estacionamiento 2 autos", "Terraza"),
                4, 3, 350
            );

            createProperty(
                "Penthouse Azure",
                "Santa Fe, Ciudad de México",
                new BigDecimal("25000000.00"),
                Property.PropertyType.ENTREGA,
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
                Arrays.asList("Roof garden privado", "Cine en casa", "Valet parking", "Spa"),
                3, 3, 280
            );

            createProperty(
                "Residencias del Mar",
                "Acapulco, Guerrero",
                new BigDecimal("6800000.00"),
                Property.PropertyType.PRE_VENTA,
                "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
                Arrays.asList("Acceso a playa", "Alberca infinity", "Área de BBQ", "Lobby"),
                2, 2, 95
            );

            createProperty(
                "Skyline Tower",
                "Monterrey, Nuevo León",
                new BigDecimal("5200000.00"),
                Property.PropertyType.CONSTRUCCION,
                "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800",
                Arrays.asList("Coworking space", "Pet friendly", "Cine", "Ludoteca"),
                2, 1, 85
            );

            createProperty(
                "Casa Real del Lago",
                "Valle de Bravo, Estado de México",
                new BigDecimal("18500000.00"),
                Property.PropertyType.ENTREGA,
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
                Arrays.asList("Muelle privado", "Cancha de tenis", "Cava de vinos", "Salón de eventos"),
                5, 4, 420
            );

            logger.info("6 sample properties created successfully");
        }
    }

    private void createProperty(String title, String location, BigDecimal price,
                                Property.PropertyType type, String imageUrl,
                                List<String> features, int bedrooms, int bathrooms, int areaSqm) {
        Property property = new Property();
        property.setTitle(title);
        property.setLocation(location);
        property.setPrice(price);
        property.setType(type);
        property.setImageUrl(imageUrl);
        property.setFeatures(features);
        property.setBedrooms(bedrooms);
        property.setBathrooms(bathrooms);
        property.setAreaSqm(areaSqm);
        property.setActive(true);
        propertyRepository.save(property);
    }
}
