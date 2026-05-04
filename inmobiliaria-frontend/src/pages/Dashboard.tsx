import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  LogOut,
  Calendar,
  User,
  Phone,
  Clock,
  Building2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Trash2,
} from 'lucide-react';
import { authApi } from '../api/auth';
import { adminApi, Appointment } from '../api/admin';
import toast from 'react-hot-toast';

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const user = authApi.getUser();

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await adminApi.getAllAppointments();
      setAppointments(data);
    } catch (err: any) {
      if (err.status === 401) {
        toast.error('Sesión expirada. Por favor ingrese nuevamente.');
        onLogout();
      } else {
        setError('No se pudieron cargar las citas. Intente nuevamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    authApi.logout();
    toast.success('Sesión cerrada correctamente');
    onLogout();
  };

  const handleUpdateStatus = async (id: number, status: any) => {
    try {
      await adminApi.updateAppointmentStatus(id, status);
      toast.success(`Cita marcada como ${status.toLowerCase()}`);
      loadAppointments();
    } catch (err) {
      toast.error('Error al actualizar el estado');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Está seguro de que desea eliminar esta cita? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      await adminApi.deleteAppointment(id);
      toast.success('Cita eliminada correctamente');
      loadAppointments();
    } catch (err) {
      toast.error('Error al eliminar la cita');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'CANCELLED': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'COMPLETED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      default: return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'Confirmada';
      case 'CANCELLED': return 'Cancelada';
      case 'COMPLETED': return 'Completada';
      default: return 'Pendiente';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Filter appointments
  const filteredAppointments = appointments.filter((apt) => {
    const matchesSearch =
      apt.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.clientEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.phoneNumber.includes(searchTerm);

    const matchesDate = filterDate ? apt.appointmentDate === filterDate : true;

    return matchesSearch && matchesDate;
  });

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Header */}
      <header className="bg-dark-800 border-b border-dark-600 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <h1 className="font-display text-2xl font-bold text-white">
                Luxe<span className="text-red-500">Build</span>
              </h1>
              <span className="text-gray-500 hidden sm:inline">|</span>
              <span className="text-gray-400 hidden sm:inline">Panel de Administración</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
                <User className="w-4 h-4" />
                <span>{user?.fullName}</span>
                <span className="px-2 py-0.5 bg-red-600/20 text-red-400 rounded text-xs">
                  {user?.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-semibold text-white">Citas Programadas</h2>
              <p className="text-gray-400 mt-1">
                Gestione las visitas de clientes potenciales
              </p>
            </div>

            <button
              onClick={loadAppointments}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-dark-600 text-white rounded-lg transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Actualizar
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              {
                label: 'Total de Citas',
                value: appointments.length,
                icon: Calendar,
                color: 'text-blue-400',
                bgColor: 'bg-blue-500/10',
              },
              {
                label: 'Citas Hoy',
                value: appointments.filter(
                  (a) => a.appointmentDate === new Date().toISOString().split('T')[0]
                ).length,
                icon: Clock,
                color: 'text-green-400',
                bgColor: 'bg-green-500/10',
              },
              {
                label: 'Citas Semana',
                value: appointments.filter((a) => {
                  const aptDate = new Date(a.appointmentDate);
                  const today = new Date();
                  const weekFromNow = new Date();
                  weekFromNow.setDate(today.getDate() + 7);
                  return aptDate >= today && aptDate <= weekFromNow;
                }).length,
                icon: Building2,
                color: 'text-amber-400',
                bgColor: 'bg-amber-500/10',
              },
              {
                label: 'Duración Promedio',
                value:
                  appointments.length > 0
                    ? Math.round(
                        appointments.reduce((acc, a) => acc + a.durationInMinutes, 0) /
                          appointments.length
                      ) + ' min'
                    : '0 min',
                icon: Clock,
                color: 'text-purple-400',
                bgColor: 'bg-purple-500/10',
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-dark-800 rounded-xl border border-dark-600 p-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">{stat.label}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Buscar por cliente, email o teléfono..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            <div className="relative sm:w-64">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-dark-800 border border-dark-600 rounded-lg text-white focus:outline-none focus:border-red-500 transition-colors"
              />
              {filterDate && (
                <button
                  onClick={() => setFilterDate('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  ×
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-12 h-12 text-red-500 animate-spin mb-4" />
            <p className="text-gray-400">Cargando citas...</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="flex flex-col items-center justify-center py-20">
            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
            <p className="text-gray-400 mb-6">{error}</p>
            <button
              onClick={loadAppointments}
              className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Reintentar
            </button>
          </div>
        )}

        {/* Appointments Table */}
        {!isLoading && !error && (
          <>
            {filteredAppointments.length === 0 ? (
              <div className="text-center py-20 bg-dark-800 rounded-xl border border-dark-600">
                <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No hay citas programadas</p>
                {searchTerm || filterDate ? (
                  <p className="text-gray-500 mt-2">Ajuste los filtros para ver más resultados</p>
                ) : null}
              </div>
            ) : (
              <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-dark-900/50 border-b border-dark-600">
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Cliente
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Teléfono
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Fecha
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Hora
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Duración
                        </th>
                        <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                          Estado
                        </th>
                        <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-600">
                      {filteredAppointments.map((appointment, index) => (
                        <motion.tr
                          key={appointment.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-dark-700/50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-white font-medium">
                                {appointment.clientName}
                              </p>
                              <p className="text-sm text-gray-400">
                                {appointment.clientEmail}
                              </p>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-gray-300">
                              <Phone className="w-4 h-4 text-gray-500" />
                              <span>{appointment.phoneNumber}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-gray-300">
                              <Calendar className="w-4 h-4 text-gray-500" />
                              <span>{formatDate(appointment.appointmentDate)}</span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-gray-300">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span>
                                {formatTime(appointment.startTime)} -{' '}
                                {formatTime(appointment.endTime)}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-sm">
                              {appointment.durationInMinutes} min
                            </span>
                          </td>

                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(appointment.status)}`}>
                              {getStatusLabel(appointment.status)}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {appointment.status === 'PENDING' && (
                                <>
                                  <button
                                    onClick={() => handleUpdateStatus(appointment.id, 'CONFIRMED')}
                                    title="Confirmar cita"
                                    className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-500/10 rounded-lg transition-colors"
                                  >
                                    <CheckCircle className="w-5 h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleUpdateStatus(appointment.id, 'CANCELLED')}
                                    title="Cancelar cita"
                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                  >
                                    <XCircle className="w-5 h-5" />
                                  </button>
                                </>
                              )}
                              
                              {appointment.status === 'CONFIRMED' && (
                                <button
                                  onClick={() => handleUpdateStatus(appointment.id, 'COMPLETED')}
                                  title="Marcar como completada"
                                  className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-500/10 rounded-lg transition-colors"
                                >
                                  <CheckCircle className="w-5 h-5" />
                                </button>
                              )}

                              <button
                                onClick={() => handleDelete(appointment.id)}
                                title="Eliminar cita"
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table Footer */}
                <div className="px-6 py-4 bg-dark-900/30 border-t border-dark-600">
                  <p className="text-sm text-gray-400">
                    Mostrando {filteredAppointments.length} de {appointments.length} citas
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
