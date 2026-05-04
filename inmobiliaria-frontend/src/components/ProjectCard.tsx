import { motion } from 'framer-motion';
import { MapPin, Bed, Bath, Maximize, Calendar } from 'lucide-react';
import { Project, statusColors } from '../data/projects';

interface ProjectCardProps {
  project: Project;
  index: number;
  onBookProject: (projectId: string) => void;
  statusColor?: string;
}

export function ProjectCard({ project, index, onBookProject, statusColor }: ProjectCardProps) {
  // Use passed statusColor or fall back to the one from statusColors map
  const badgeColor = statusColor || statusColors[project.status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group bg-dark-800 rounded-xl overflow-hidden border border-dark-600 hover:border-red-600/50 transition-all duration-500"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={project.image}
          alt={project.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-transparent to-transparent opacity-60"></div>

        {/* Status Badge */}
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 text-xs font-medium rounded-full border ${badgeColor}`}>
            {project.status}
          </span>
        </div>

        {/* Price Overlay */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="text-2xl font-bold text-white">
            {project.price}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-red-400 transition-colors">
          {project.name}
        </h3>

        <div className="flex items-start gap-2 text-gray-400 mb-4">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span className="text-sm">{project.location}</span>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="flex items-center gap-2 text-gray-300">
            <Bed className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{project.bedrooms}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <Bath className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{project.bathrooms}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-300">
            <Maximize className="w-4 h-4 text-gray-500" />
            <span className="text-sm">{project.area}</span>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => onBookProject(project.id)}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600/10 hover:bg-red-600 border border-red-600/30 hover:border-red-600 text-red-400 hover:text-white font-medium rounded-lg transition-all duration-300"
        >
          <Calendar className="w-4 h-4" />
          Agendar visita
        </button>
      </div>
    </motion.article>
  );
}
