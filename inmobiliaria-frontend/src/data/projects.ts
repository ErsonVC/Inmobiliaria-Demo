export interface Project {
  id: string;
  name: string;
  location: string;
  status: 'En construcción' | 'Entrega inmediata' | 'Preventa' | 'Vendido';
  image: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  area: string;
}

export const projects: Project[] = [
  {
    id: '1',
    name: 'Torre Aurora',
    location: 'Paseo de la Reforma, CDMX',
    status: 'En construcción',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80',
    price: '$12,500,000 MXN',
    bedrooms: 3,
    bathrooms: 3,
    area: '180 m²',
  },
  {
    id: '2',
    name: 'Residencial Los Olivos',
    location: 'Polanco, CDMX',
    status: 'Entrega inmediata',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    price: '$28,000,000 MXN',
    bedrooms: 4,
    bathrooms: 4,
    area: '320 m²',
  },
  {
    id: '3',
    name: 'Condominio Vista Real',
    location: 'San Pedro Garza García, NL',
    status: 'Preventa',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
    price: '$18,900,000 MXN',
    bedrooms: 3,
    bathrooms: 3,
    area: '245 m²',
  },
  {
    id: '4',
    name: 'Edificio Horizonte',
    location: 'Guadalajara, JAL',
    status: 'En construcción',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    price: '$8,750,000 MXN',
    bedrooms: 2,
    bathrooms: 2,
    area: '125 m²',
  },
  {
    id: '5',
    name: 'Palmas del Este',
    location: 'Cancún, QROO',
    status: 'Entrega inmediata',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&q=80',
    price: '$22,500,000 MXN',
    bedrooms: 5,
    bathrooms: 4,
    area: '450 m²',
  },
  {
    id: '6',
    name: 'Torre Esmeralda',
    location: 'Monterrey, NL',
    status: 'Preventa',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
    price: '$15,200,000 MXN',
    bedrooms: 3,
    bathrooms: 2,
    area: '195 m²',
  },
];

export const statusColors: Record<Project['status'], string> = {
  'En construcción': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'Entrega inmediata': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Preventa': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Vendido': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};
