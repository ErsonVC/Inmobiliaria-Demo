import axios, { AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

export interface Property {
  id: number;
  title: string;
  location: string;
  price: number;
  type: 'PRE_VENTA' | 'CONSTRUCCION' | 'ENTREGA';
  imageUrl: string;
  features: string[];
  bedrooms?: number;
  bathrooms?: number;
  areaSqm?: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  timestamp: string;
}

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export const propertiesApi = {
  async getAll(): Promise<Property[]> {
    try {
      const response = await apiClient.get<Property[]>('/properties');
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getById(id: number): Promise<Property> {
    try {
      const response = await apiClient.get<Property>(`/properties/${id}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },

  async getByType(type: Property['type']): Promise<Property[]> {
    try {
      const response = await apiClient.get<Property[]>(`/properties/type/${type}`);
      return response.data;
    } catch (error) {
      throw handleApiError(error);
    }
  },
};

function handleApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    if (axiosError.response?.data) {
      return axiosError.response.data;
    }
    return {
      status: axiosError.response?.status || 500,
      code: 'NETWORK_ERROR',
      message: 'Error de conexión. Por favor verifique su conexión.',
      timestamp: new Date().toISOString(),
    };
  }
  return {
    status: 500,
    code: 'UNKNOWN_ERROR',
    message: 'Ocurrió un error inesperado.',
    timestamp: new Date().toISOString(),
  };
}
