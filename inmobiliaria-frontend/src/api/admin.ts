import apiClient from './client';

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface Appointment {
  id: number;
  clientName: string;
  clientEmail: string;
  phoneNumber: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  durationInMinutes: number;
  status: AppointmentStatus;
  createdAt: string;
}

export const adminApi = {
  async getAllAppointments(): Promise<Appointment[]> {
    const response = await apiClient.get<Appointment[]>('/admin/appointments');
    return response.data;
  },

  async updateAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
    const response = await apiClient.patch<Appointment>(`/admin/appointments/${id}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  async deleteAppointment(id: number): Promise<void> {
    await apiClient.delete(`/admin/appointments/${id}`);
  },
};
