import apiClient from './client';
import { AxiosError } from 'axios';

export interface AppointmentRequest {
  clientName: string;
  clientEmail: string;
  phoneNumber: string;
  appointmentDate: string;
  startTime: string;
  durationInMinutes: number | string;
}

export interface AppointmentResponse {
  id: number;
  clientName: string;
  clientEmail: string;
  phoneNumber: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  durationInMinutes: number;
}

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: any;
}

export class ApiServiceError extends Error {
  constructor(public error: ApiErrorResponse) {
    super(error.message);
    this.name = 'ApiServiceError';
  }
}

export const appointmentApi = {
  async create(data: AppointmentRequest): Promise<AppointmentResponse> {
    try {
      const response = await apiClient.post<AppointmentResponse>('/appointments', data);
      return response.data;
    } catch (error) {
      if (error instanceof AxiosError && error.response?.data) {
        throw new ApiServiceError(error.response.data as ApiErrorResponse);
      }
      throw error;
    }
  },

  async getAppointmentsByDate(date: string): Promise<AppointmentResponse[]> {
    const response = await apiClient.get<AppointmentResponse[]>('/appointments', {
      params: { date }
    });
    return response.data;
  }
};
