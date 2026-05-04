# Constructora de Lujo - Landing Page

Landing page profesional para constructora inmobiliaria de lujo con React, TypeScript, Tailwind CSS y Framer Motion.

## Características

- **Diseño Dark Mode profesional** con acentos en rojo (#dc2626)
- **Hero Section** con título impactante y animaciones suaves
- **Project Gallery** grid responsivo con tarjetas de proyectos
- **Booking Modal** formulario elegante con validación completa
- **Animaciones Framer Motion** para transiciones y scroll
- **100% Responsivo** - optimizado para móvil, tablet y desktop
- **Componentes modulares** - fácil de mantener y escalar

## Estructura del Proyecto

```
constructora-luxury/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx          # Navegación sticky con scroll detection
│   │   ├── HeroSection.tsx     # Sección principal con CTA
│   │   ├── ProjectCard.tsx     # Tarjeta individual de proyecto
│   │   ├── ProjectGallery.tsx  # Grid de proyectos
│   │   └── BookingModal.tsx    # Modal de agendamiento con formulario
│   ├── data/
│   │   └── projects.ts         # Datos de proyectos inmobiliarios
│   ├── hooks/
│   │   └── useScrollAnimation.ts  # Hook personalizado para scroll
│   ├── utils/
│   │   └── validation.ts       # Validación de formulario
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tailwind.config.js
├── package.json
└── README.md
```

## Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build
```

## Componentes Principales

### HeroSection
- Fondo de imagen con gradient overlay
- Título animado con efecto de gradient
- Estadísticas con contadores
- Botones CTA con hover effects

### ProjectCard
- Imagen con zoom effect on hover
- Badge de estado del proyecto
- Información de características (habitaciones, baños, área)
- Botón de agendar visita

### BookingModal
- Validación en tiempo real
- Selección de fecha con mínimo hoy
- Slots de hora (8:00 - 18:00)
- Duración predefinida (30-120 min)
- Estados: formulario, loading, success

## API Integration

Para conectar con el backend Spring Boot, modifica `BookingModal.tsx`:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  // ... validación existente
  
  const response = await fetch('/api/v1/appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  
  if (!response.ok) {
    const error = await response.json();
    // Manejar error de traslape
    if (error.code === 'CONFLICT') {
      setErrors([{ 
        field: 'startTime', 
        message: `Ya existe una cita a las ${error.details.conflictingTime}` 
      }]);
    }
    return;
  }
  
  setIsSuccess(true);
};
```

## Personalización

### Colores
Modifica `tailwind.config.js`:

```javascript
colors: {
  luxury: {
    red: '#dc2626',    // Cambiar color de acento
    gold: '#d4af37',   // Color dorado alternativo
  }
}
```

### Proyectos
Edita `src/data/projects.ts` para agregar/modificar proyectos.

### Animaciones
Ajusta duraciones en componentes Framer Motion:

```tsx
<motion.div
  transition={{ duration: 0.6, delay: index * 0.1 }}
>
```

## Tecnologías

- React 18
- TypeScript
- Tailwind CSS 3.4
- Framer Motion
- Lucide React (iconos)
- Vite (build tool)

## Licencia

MIT
