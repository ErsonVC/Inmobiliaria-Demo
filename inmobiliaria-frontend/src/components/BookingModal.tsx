import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, User, Mail, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { validateBookingForm, BookingFormData, ValidationError, getFieldError } from '../utils/validation';
import { appointmentApi, ApiServiceError } from '../api/appointments';
import { PhoneInput } from './PhoneInput';
import toast from 'react-hot-toast';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProjectId?: string;
}

const initialFormData: BookingFormData = {
  clientName: '',
  clientEmail: '',
  phoneNumber: '',
  appointmentDate: '',
  startTime: '',
  durationInMinutes: '60',
};

export function BookingModal({ isOpen, onClose, preselectedProjectId }: BookingModalProps) {
  const [formData, setFormData] = useState<BookingFormData>(initialFormData);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Set<keyof BookingFormData>>(new Set());

  // Set preselected project if provided
  useEffect(() => {
    if (preselectedProjectId) {
      setFormData(prev => ({ ...prev, projectId: preselectedProjectId }));
    }
  }, [preselectedProjectId]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose, isSubmitting]);

  const validateField = useCallback((name: keyof BookingFormData, value: string) => {
    const fieldErrors = validateBookingForm({ ...formData, [name]: value });
    const fieldError = fieldErrors.find(e => e.field === name);

    setErrors(prev => {
      const withoutCurrent = prev.filter(e => e.field !== name);
      return fieldError ? [...withoutCurrent, fieldError] : withoutCurrent;
    });
  }, [formData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (touchedFields.has(name as keyof BookingFormData)) {
      validateField(name as keyof BookingFormData, value);
    }
  };

  const handlePhoneChange = (value: string) => {
    setFormData(prev => ({ ...prev, phoneNumber: value }));
    if (touchedFields.has('phoneNumber')) {
      validateField('phoneNumber', value);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouchedFields(prev => new Set(prev).add(name as keyof BookingFormData));
    validateField(name as keyof BookingFormData, value);
  };

  const handlePhoneBlur = () => {
    setTouchedFields(prev => new Set(prev).add('phoneNumber'));
    validateField('phoneNumber', formData.phoneNumber);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all fields as touched
    setTouchedFields(new Set(Object.keys(formData) as (keyof BookingFormData)[]));

    const validationErrors = validateBookingForm(formData);
    setErrors(validationErrors);

    if (validationErrors.length > 0) {
      toast.error('Por favor corrija los errores en el formulario');
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading('Procesando su solicitud...');

    try {
      await appointmentApi.create(formData);

      toast.dismiss(loadingToast);
      toast.success('¡Visita agendada exitosamente!');

      setIsSubmitting(false);
      setIsSuccess(true);

      // Reset after showing success
      setTimeout(() => {
        setIsSuccess(false);
        setFormData(initialFormData);
        setTouchedFields(new Set());
        onClose();
      }, 2000);
    } catch (error) {
      setIsSubmitting(false);
      toast.dismiss(loadingToast);

      if (error instanceof ApiServiceError) {
        const apiError = error.error;

        // Handle overlap conflict
        if (apiError.code === 'CONFLICT') {
          const conflictingTime = apiError.details?.conflictingTime;
          toast.error(
            `Ya existe una cita programada ${conflictingTime ? `en el horario ${conflictingTime}` : 'en ese horario'}. Por favor seleccione otra fecha u hora.`
          );
          return;
        }

        // Handle validation errors from backend
        if (apiError.code === 'VALIDATION_ERROR') {
          toast.error('Por favor verifique los datos ingresados.');
          return;
        }

        // Generic API error
        toast.error(apiError.message || 'Ocurrió un error al procesar su solicitud. Intente nuevamente.');
      } else {
        toast.error('Error de conexión. Por favor verifique su conexión e intente nuevamente.');
      }
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData(initialFormData);
      setErrors([]);
      setTouchedFields(new Set());
      onClose();
    }
  };

  // Generate time slots from 8:00 to 18:00 every 30 minutes
  const timeSlots = Array.from({ length: 21 }, (_, i) => {
    const hour = Math.floor(i / 2) + 8;
    const minute = (i % 2) * 30;
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
          >
            <div className="relative w-full max-w-lg bg-dark-800 rounded-2xl border border-dark-600 shadow-2xl shadow-black/50 pointer-events-auto max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-dark-800 border-b border-dark-600">
                <div>
                  <h3 className="text-xl font-semibold text-white">
                    Agendar Visita
                  </h3>
                  <p className="text-sm text-gray-400 mt-1">
                    Complete el formulario para programar su visita
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Success State */}
              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-12 flex flex-col items-center text-center"
                  >
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                    <h4 className="text-2xl font-semibold text-white mb-2">
                      ¡Visita Agendada!
                    </h4>
                    <p className="text-gray-400">
                      Nos pondremos en contacto contigo para confirmar los detalles.
                    </p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="p-6 space-y-5"
                  >
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Nombre completo
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                          type="text"
                          name="clientName"
                          value={formData.clientName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="Ej: Juan Pérez"
                          disabled={isSubmitting}
                          className={`w-full pl-10 pr-4 py-3 bg-dark-900 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                            getFieldError(errors, 'clientName')
                              ? 'border-red-500 focus:ring-red-500/20'
                              : 'border-dark-600 focus:border-red-500 focus:ring-red-500/20'
                          } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        />
                      </div>
                      {getFieldError(errors, 'clientName') && (
                        <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {getFieldError(errors, 'clientName')}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Correo electrónico
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                          type="email"
                          name="clientEmail"
                          value={formData.clientEmail}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="juan@email.com"
                          disabled={isSubmitting}
                          className={`w-full pl-10 pr-4 py-3 bg-dark-900 border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 transition-all ${
                            getFieldError(errors, 'clientEmail')
                              ? 'border-red-500 focus:ring-red-500/20'
                              : 'border-dark-600 focus:border-red-500 focus:ring-red-500/20'
                          } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        />
                      </div>
                      {getFieldError(errors, 'clientEmail') && (
                        <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {getFieldError(errors, 'clientEmail')}
                        </p>
                      )}
                    </div>

                    {/* Phone with International Format */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Teléfono
                      </label>
                      <PhoneInput
                        value={formData.phoneNumber}
                        onChange={handlePhoneChange}
                        onBlur={handlePhoneBlur}
                        error={getFieldError(errors, 'phoneNumber')}
                        disabled={isSubmitting}
                      />
                      {getFieldError(errors, 'phoneNumber') && (
                        <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {getFieldError(errors, 'phoneNumber')}
                        </p>
                      )}
                    </div>

                    {/* Date and Time Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Date */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Fecha
                        </label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                          <input
                            type="date"
                            name="appointmentDate"
                            value={formData.appointmentDate}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            min={new Date().toISOString().split('T')[0]}
                            disabled={isSubmitting}
                            className={`w-full pl-10 pr-4 py-3 bg-dark-900 border rounded-lg text-white focus:outline-none focus:ring-2 transition-all ${
                              getFieldError(errors, 'appointmentDate')
                                ? 'border-red-500 focus:ring-red-500/20'
                                : 'border-dark-600 focus:border-red-500 focus:ring-red-500/20'
                            } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                          />
                        </div>
                        {getFieldError(errors, 'appointmentDate') && (
                          <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {getFieldError(errors, 'appointmentDate')}
                          </p>
                        )}
                      </div>

                      {/* Time */}
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Hora
                        </label>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                          <select
                            name="startTime"
                            value={formData.startTime}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            disabled={isSubmitting}
                            className={`w-full pl-10 pr-4 py-3 bg-dark-900 border rounded-lg text-white focus:outline-none focus:ring-2 transition-all appearance-none cursor-pointer ${
                              getFieldError(errors, 'startTime')
                                ? 'border-red-500 focus:ring-red-500/20'
                                : 'border-dark-600 focus:border-red-500 focus:ring-red-500/20'
                            } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <option value="" disabled>Seleccionar</option>
                            {timeSlots.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        </div>
                        {getFieldError(errors, 'startTime') && (
                          <p className="mt-1.5 text-sm text-red-400 flex items-center gap-1">
                            <AlertCircle className="w-4 h-4" />
                            {getFieldError(errors, 'startTime')}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Duration */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Duración estimada
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {['30', '60', '90', '120'].map((duration) => (
                          <button
                            key={duration}
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, durationInMinutes: duration }));
                              validateField('durationInMinutes', duration);
                            }}
                            disabled={isSubmitting}
                            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              formData.durationInMinutes === duration
                                ? 'bg-red-600 text-white'
                                : 'bg-dark-900 text-gray-400 hover:bg-dark-700 hover:text-white'
                            } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            {duration} min
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all duration-300"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        'Confirmar visita'
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
