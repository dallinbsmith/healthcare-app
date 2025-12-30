import { getAppointments } from '@/lib/api';
import type { Appointment } from '@/lib/api';
import { formatTime, formatDate } from '@/lib/utils';

function StatusBadge({ status }: { status: Appointment['status'] }) {
  const statusConfig = {
    scheduled: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Scheduled' },
    completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800', label: 'Cancelled' },
    no_show: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'No Show' },
  };

  const config = statusConfig[status];

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

const AppointmentCard = ({ appointment }: { appointment: Appointment }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {appointment.client?.name || 'Unknown Client'}
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            {appointment.appointment_type || 'Appointment'}
          </p>
        </div>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-500">Date</p>
          <p className="font-medium text-gray-900">{formatDate(appointment.appointment_date)}</p>
        </div>
        <div>
          <p className="text-gray-500">Time</p>
          <p className="font-medium text-gray-900">{formatTime(appointment.appointment_time)}</p>
        </div>
        <div>
          <p className="text-gray-500">Duration</p>
          <p className="font-medium text-gray-900">{appointment.duration} minutes</p>
        </div>
        <div>
          <p className="text-gray-500">Phone</p>
          <p className="font-medium text-gray-900">{appointment.client?.phone || 'N/A'}</p>
        </div>
      </div>

      {appointment.notes && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">Notes</p>
          <p className="text-sm text-gray-700 mt-1">{appointment.notes}</p>
        </div>
      )}
    </div>
  );
}

export default async function OverviewPage() {
  const [todayAppointments, upcomingAppointments] = await Promise.all([
    getAppointments({ period: 'today' }),
    getAppointments({ period: 'upcoming' }),
  ]);

  // Filter upcoming to exclude today's appointments and limit to next 7 days
  const today = new Date().toISOString().split('T')[0];
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextWeekStr = nextWeek.toISOString().split('T')[0];

  const upcomingFiltered = upcomingAppointments.filter(
    apt => apt.appointment_date > today && apt.appointment_date <= nextWeekStr
  );

  return (
    <div className="max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Appointments Overview</h1>
        <p className="text-gray-500 mt-2">
          View and manage your scheduled appointments
        </p>
      </div>

      {/* Today's Appointments */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Today's Schedule
          </h2>
          <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg font-medium">
            {todayAppointments.length} {todayAppointments.length === 1 ? 'appointment' : 'appointments'}
          </span>
        </div>

        {todayAppointments.length === 0 ? (
          <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <p className="text-gray-500 text-lg">No appointments scheduled for today</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {todayAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Appointments */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Upcoming Appointments (Next 7 Days)
          </h2>
          <span className="px-4 py-2 bg-green-50 text-green-700 rounded-lg font-medium">
            {upcomingFiltered.length} {upcomingFiltered.length === 1 ? 'appointment' : 'appointments'}
          </span>
        </div>

        {upcomingFiltered.length === 0 ? (
          <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <p className="text-gray-500 text-lg">No upcoming appointments in the next 7 days</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingFiltered.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
