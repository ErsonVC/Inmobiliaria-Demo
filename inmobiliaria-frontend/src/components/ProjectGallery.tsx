import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { ProjectCard } from './ProjectCard';
import { propertiesApi, Property } from '../api/properties';

interface ProjectGalleryProps {
  onBookProject: (projectId: string) => void;
}

const typeLabels: Record<Property['type'], string> = {
  PRE_VENTA: 'Preventa',
  CONSTRUCCION: 'En construcción',
  ENTREGA: 'Entrega inmediata',
};

const typeColors: Record<Property['type'], string> = {
  PRE_VENTA: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  CONSTRUCCION: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  ENTREGA: 'bg-green-500/20 text-green-400 border-green-500/30',
};

// Map API Property to ProjectCard format
function mapPropertyToProject(property: Property) {
  return {
    id: property.id.toString(),
    name: property.title,
    location: property.location,
    status: typeLabels[property.type] as any,
    image: property.imageUrl,
    price: new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(property.price),
    bedrooms: property.bedrooms || 0,
    bathrooms: property.bathrooms || 0,
    area: property.areaSqm ? `${property.areaSqm} m²` : 'N/A',
  };
}

export function ProjectGallery({ onBookProject }: ProjectGalleryProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    loadProperties();
  }, [retryCount]);

  const loadProperties = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await propertiesApi.getAll();
      setProperties(data);
    } catch (err) {
      setError('No se pudieron cargar los proyectos. Por favor intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  return (
    <section id="proyectos" className="py-24 bg-dark-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/20 rounded-full mb-6">
            <Building2 className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium text-red-400">Nuestro Portafolio</span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">
            Proyectos de<span className="text-red-500"> Excelencia</span>
          </h2>

          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Descubre nuestra colección de residencias exclusivas, cada una diseñada
            con los más altos estándares de calidad y sofisticación.
          </p>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-red-500 animate-spin mb-4" />
            <p className="text-gray-400">Cargando proyectos...</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <p className="text-gray-400 mb-6 text-center max-w-md">{error}</p>
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reintentar
            </button>
          </motion.div>
        )}

        {/* Projects Grid */}
        {!isLoading && !error && (
          <>
            {properties.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-gray-400">No hay proyectos disponibles en este momento.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {properties.map((property, index) => (
                  <ProjectCard
                    key={property.id}
                    project={mapPropertyToProject(property)}
                    index={index}
                    onBookProject={onBookProject}
                    statusColor={typeColors[property.type]}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* View All Button */}
        {!isLoading && !error && properties.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="text-center mt-12"
          >
            <button className="inline-flex items-center gap-2 px-8 py-4 border border-dark-500 hover:border-red-600 text-gray-300 hover:text-white font-medium rounded-lg transition-all duration-300">
              Ver todos los proyectos
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
