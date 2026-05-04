export interface BookingFormData {
  clientName: string;
  clientEmail: string;
  phoneNumber: string;
  appointmentDate: string;
  startTime: string;
  durationInMinutes: string;
  projectId?: string;
}

export interface ValidationError {
  field: keyof BookingFormData;
  message: string;
}

export function validateBookingForm(data: BookingFormData): ValidationError[] {
  const errors: ValidationError[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Validar nombre
  if (!data.clientName?.trim()) {
    errors.push({ field: 'clientName', message: 'El nombre es obligatorio' });
  } else if (data.clientName.trim().length < 3) {
    errors.push({ field: 'clientName', message: 'El nombre debe tener al menos 3 caracteres' });
  } else if (data.clientName.trim().length > 100) {
    errors.push({ field: 'clientName', message: 'El nombre no puede exceder 100 caracteres' });
  }

  // Validar email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.clientEmail?.trim()) {
    errors.push({ field: 'clientEmail', message: 'El correo es obligatorio' });
  } else if (!emailRegex.test(data.clientEmail)) {
    errors.push({ field: 'clientEmail', message: 'Ingresa un correo válido' });
  }

  // Validar teléfono (formato internacional +XX XXXXXXXX)
  const phoneRegex = /^\+\d{1,3}[\s]?\d{6,14}$/;
  if (!data.phoneNumber?.trim()) {
    errors.push({ field: 'phoneNumber', message: 'El teléfono es obligatorio' });
  } else if (!phoneRegex.test(data.phoneNumber.replace(/\s/g, ''))) {
    errors.push({ field: 'phoneNumber', message: 'Ingrese un número válido con código de país (+52 o +51)' });
  }

  // Validar fecha
  if (!data.appointmentDate) {
    errors.push({ field: 'appointmentDate', message: 'La fecha es obligatoria' });
  } else {
    const selectedDate = new Date(data.appointmentDate);
    selectedDate.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      errors.push({ field: 'appointmentDate', message: 'La fecha no puede ser en el pasado' });
    }
  }

  // Validar hora
  if (!data.startTime) {
    errors.push({ field: 'startTime', message: 'La hora es obligatoria' });
  } else {
    const [hours] = data.startTime.split(':').map(Number);
    if (hours < 8 || hours >= 18) {
      errors.push({ field: 'startTime', message: 'Horario disponible: 8:00 AM - 6:00 PM' });
    }
  }

  // Validar duración
  const duration = parseInt(data.durationInMinutes, 10);
  if (!data.durationInMinutes) {
    errors.push({ field: 'durationInMinutes', message: 'La duración es obligatoria' });
  } else if (isNaN(duration) || duration < 30 || duration > 240) {
    errors.push({ field: 'durationInMinutes', message: 'La duración debe estar entre 30 y 240 minutos' });
  }

  return errors;
}

export function getFieldError(errors: ValidationError[], field: keyof BookingFormData): string | undefined {
  return errors.find(e => e.field === field)?.message;
}
