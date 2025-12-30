'use client';

import { useState, useEffect } from 'react';
import { getAppointments, getProviders } from '@/lib/api';
import type { Appointment } from '@/lib/api';
import AvailabilityManager from '@/components/AvailabilityManager';
import { formatTime } from '@/lib/utils';

type ViewType = 'month' | 'week' | 'day';

function WeeklyView({ appointments, currentDate }: { appointments: Appointment[], currentDate: Date }) {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const getWeekDays = (date: Date) => {
    const curr = new Date(date);
    const first = curr.getDate() - curr.getDay(); // First day is the day of the month - the day of the week
    const days = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date(curr.getFullYear(), curr.getMonth(), first + i);
      days.push(day);
    }

    return days;
  };

  const weekDays = getWeekDays(currentDate);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getAppointmentsForDay = (day: Date) => {
    const dateStr = day.toISOString().split('T')[0];
    return appointments.filter(apt => apt.appointment_date === dateStr);
  };

  const isToday = (day: Date) => {
    const today = new Date();
    return day.getDate() === today.getDate() &&
           day.getMonth() === today.getMonth() &&
           day.getFullYear() === today.getFullYear();
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Day headers */}
      <div className="grid grid-cols-8 border-b bg-gray-50 sticky top-0 z-10">
        <div className="p-4 text-center font-semibold text-gray-700 border-r">Time</div>
        {weekDays.map((day, index) => (
          <div
            key={index}
            className={`p-4 text-center border-r last:border-r-0 ${isToday(day) ? 'bg-blue-50' : ''}`}
          >
            <div className="text-xs text-gray-500">{dayNames[index].substring(0, 3)}</div>
            <div className={`text-lg font-semibold ${
              isToday(day) ? 'text-blue-600' : 'text-gray-900'
            }`}>
              {day.getDate()}
            </div>
          </div>
        ))}
      </div>

      {/* Time slots */}
      <div className="overflow-auto max-h-[600px]">
        <div className="grid grid-cols-8">
          {hours.map((hour) => (
            <div key={`time-${hour}`} className="col-span-8 grid grid-cols-8 border-b min-h-[60px]">
              <div className="p-2 text-xs text-gray-500 border-r text-right pr-3">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
              {weekDays.map((day, dayIndex) => {
                const dayAppointments = getAppointmentsForDay(day);
                const hourAppointments = dayAppointments.filter(apt => {
                  const aptTime = apt.appointment_time.includes('T') || apt.appointment_time.includes('Z')
                    ? new Date(apt.appointment_time)
                    : new Date(`2000-01-01T${apt.appointment_time}`);
                  const aptHour = aptTime.getHours();
                  return aptHour === hour;
                });

                return (
                  <div
                    key={`${hour}-${dayIndex}`}
                    className={`border-r last:border-r-0 p-1 ${isToday(day) ? 'bg-blue-50' : ''}`}
                  >
                    {hourAppointments.map(apt => (
                      <div
                        key={apt.id}
                        className={`text-xs p-2 rounded mb-1 ${
                          apt.status === 'scheduled' ? 'bg-blue-500 text-white' :
                          apt.status === 'completed' ? 'bg-green-500 text-white' :
                          apt.status === 'cancelled' ? 'bg-red-500 text-white' :
                          'bg-gray-500 text-white'
                        }`}
                      >
                        <div className="font-medium">{formatTime(apt.appointment_time)}</div>
                        <div className="truncate">{apt.client?.name}</div>
                        <div className="truncate text-xs opacity-90">{apt.appointment_type}</div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DailyView({ appointments, currentDate }: { appointments: Appointment[], currentDate: Date }) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const dateStr = currentDate.toISOString().split('T')[0];
  const dayAppointments = appointments.filter(apt => apt.appointment_date === dateStr);

  const getAppointmentsForHour = (hour: number) => {
    return dayAppointments.filter(apt => {
      const aptTime = apt.appointment_time.includes('T') || apt.appointment_time.includes('Z')
        ? new Date(apt.appointment_time)
        : new Date(`2000-01-01T${apt.appointment_time}`);
      const aptHour = aptTime.getHours();
      return aptHour === hour;
    });
  };

  const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Day header */}
      <div className="p-6 border-b bg-gray-50">
        <h3 className="text-2xl font-bold text-gray-900">{dayName}</h3>
        <p className="text-sm text-gray-600 mt-1">
          {dayAppointments.length} appointment{dayAppointments.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Time slots */}
      <div className="overflow-auto max-h-[700px]">
        {hours.map((hour) => {
          const hourAppointments = getAppointmentsForHour(hour);

          return (
            <div key={hour} className="flex border-b min-h-[80px] hover:bg-gray-50">
              <div className="w-24 p-4 text-sm text-gray-500 text-right border-r flex-shrink-0">
                {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
              </div>
              <div className="flex-1 p-4">
                {hourAppointments.length === 0 ? (
                  <div className="h-full"></div>
                ) : (
                  <div className="space-y-2">
                    {hourAppointments.map(apt => (
                      <div
                        key={apt.id}
                        className={`p-4 rounded-lg shadow-sm border-l-4 ${
                          apt.status === 'scheduled' ? 'bg-blue-50 border-blue-500' :
                          apt.status === 'completed' ? 'bg-green-50 border-green-500' :
                          apt.status === 'cancelled' ? 'bg-red-50 border-red-500' :
                          'bg-gray-50 border-gray-500'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-semibold text-gray-900">{apt.client?.name}</div>
                            <div className="text-sm text-gray-600 mt-1">{apt.appointment_type}</div>
                          </div>
                          <div className="text-sm">
                            <div className="font-medium text-gray-900">{formatTime(apt.appointment_time)}</div>
                            <div className="text-gray-500">{apt.duration} min</div>
                          </div>
                        </div>
                        {apt.notes && (
                          <div className="mt-2 text-sm text-gray-600 border-t pt-2">
                            {apt.notes}
                          </div>
                        )}
                        <div className="mt-2">
                          <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                            apt.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                            apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {apt.status.charAt(0).toUpperCase() + apt.status.slice(1).replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthlyView({ appointments, currentDate }: { appointments: Appointment[], currentDate: Date }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and total days
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Create array of days
  const days = [];

  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }

  // Add days of the month
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  // Get appointments for each day
  const getAppointmentsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter(apt => apt.appointment_date === dateStr);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day &&
           today.getMonth() === month &&
           today.getFullYear() === year;
  };

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b">
        {dayNames.map(day => (
          <div key={day} className="p-4 text-center font-semibold text-gray-700 bg-gray-50">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 auto-rows-fr">
        {days.map((day, index) => (
          <div
            key={index}
            className={`min-h-[120px] border-b border-r p-2 ${
              day === null ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
            } ${index % 7 === 6 ? 'border-r-0' : ''}`}
          >
            {day !== null && (
              <>
                <div className={`text-sm font-semibold mb-2 ${
                  isToday(day)
                    ? 'bg-blue-600 text-white w-7 h-7 rounded-full flex items-center justify-center'
                    : 'text-gray-700'
                }`}>
                  {day}
                </div>
                <div className="space-y-1">
                  {getAppointmentsForDay(day).map(apt => (
                    <div
                      key={apt.id}
                      className={`text-xs p-1.5 rounded truncate ${
                        apt.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                        apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                        apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                      title={`${formatTime(apt.appointment_time)} - ${apt.client?.name}`}
                    >
                      <div className="font-medium">{formatTime(apt.appointment_time)}</div>
                      <div className="truncate">{apt.client?.name}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CalendarPage() {
  const [mode, setMode] = useState<'appointments' | 'availability'>('appointments');
  const [view, setView] = useState<ViewType>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [providerId, setProviderId] = useState<number>(1); // Default to first provider

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch providers to get the provider ID
        const providers = await getProviders();
        if (providers.length > 0) {
          setProviderId(providers[0].id);
        }

        // Fetch appointments
        const appointmentData = await getAppointments();
        setAppointments(appointmentData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="max-w-[1400px]">
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-500 mt-2">
            {mode === 'appointments' ? 'Manage your appointments' : 'Manage your availability'}
          </p>
        </div>

        <div className="flex gap-3">
          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setMode('appointments')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                mode === 'appointments'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Appointments
            </button>
            <button
              onClick={() => setMode('availability')}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                mode === 'availability'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Availability
            </button>
          </div>

          {mode === 'appointments' && (
            <button
              onClick={goToToday}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Mode-specific content */}
      {mode === 'appointments' ? (
        <>
          {/* View Switcher and Navigation */}
          <div className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigateMonth('prev')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <h2 className="text-xl font-semibold text-gray-900 min-w-[200px]">{monthName}</h2>

              <button
                onClick={() => navigateMonth('next')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setView('month')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  view === 'month'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setView('week')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  view === 'week'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setView('day')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  view === 'day'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Day
              </button>
            </div>
          </div>

          {/* Calendar View */}
          {loading ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <div className="text-gray-500">Loading appointments...</div>
            </div>
          ) : (
            <>
              {view === 'month' && <MonthlyView appointments={appointments} currentDate={currentDate} />}
              {view === 'week' && <WeeklyView appointments={appointments} currentDate={currentDate} />}
              {view === 'day' && <DailyView appointments={appointments} currentDate={currentDate} />}
            </>
          )}
        </>
      ) : (
        <>
          {/* Availability Management */}
          {loading ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <div className="text-gray-500">Loading...</div>
            </div>
          ) : (
            <AvailabilityManager providerId={providerId} />
          )}
        </>
      )}
    </div>
  );
}
