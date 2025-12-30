'use client';

import { useState, useEffect } from 'react';
import { WeeklySchedule, getWeeklySchedules, createWeeklySchedule, deleteWeeklySchedule } from '@/lib/api';
import { formatTime } from '@/lib/utils';

interface WeeklyScheduleEditorProps {
  providerId: number;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function WeeklyScheduleEditor({ providerId }: WeeklyScheduleEditorProps) {
  const [schedules, setSchedules] = useState<WeeklySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const [addingToDay, setAddingToDay] = useState<number | null>(null);
  const [newSchedule, setNewSchedule] = useState({ start_time: '09:00', end_time: '17:00' });

  useEffect(() => {
    fetchSchedules();
  }, [providerId]);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const data = await getWeeklySchedules(providerId);
      setSchedules(data);
      setError(null);
    } catch (err) {
      setError('Failed to load schedules');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSchedulesForDay = (dayOfWeek: number) => {
    return schedules.filter(s => s.day_of_week === dayOfWeek);
  };

  const handleAddSchedule = async (dayOfWeek: number) => {
    try {
      await createWeeklySchedule(providerId, {
        day_of_week: dayOfWeek,
        start_time: newSchedule.start_time,
        end_time: newSchedule.end_time,
        active: true,
      });
      await fetchSchedules();
      setAddingToDay(null);
      setNewSchedule({ start_time: '09:00', end_time: '17:00' });
    } catch (err: any) {
      alert(err.message || 'Failed to add schedule');
    }
  };

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!confirm('Are you sure you want to delete this schedule?')) return;

    try {
      await deleteWeeklySchedule(providerId, scheduleId);
      await fetchSchedules();
    } catch (err: any) {
      alert(err.message || 'Failed to delete schedule');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading schedules...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Weekly Schedule</h2>
        <p className="text-sm text-gray-600">Set your regular working hours for each day</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {DAYS_OF_WEEK.map(day => {
          const daySchedules = getSchedulesForDay(day.value);
          const isExpanded = expandedDay === day.value;
          const isAdding = addingToDay === day.value;

          return (
            <div
              key={day.value}
              className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
            >
              <div
                className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setExpandedDay(isExpanded ? null : day.value)}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">{day.label}</h3>
                  <span className="text-sm text-gray-500">
                    {daySchedules.length} schedule{daySchedules.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 space-y-3">
                  {daySchedules.length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No schedules set</p>
                  ) : (
                    daySchedules.map(schedule => (
                      <div
                        key={schedule.id}
                        className="flex items-center justify-between p-3 bg-blue-50 rounded border border-blue-200"
                      >
                        <span className="text-sm font-medium text-gray-900">
                          {formatTime(schedule.start_time)} - {formatTime(schedule.end_time)}
                        </span>
                        <button
                          onClick={() => handleDeleteSchedule(schedule.id)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}

                  {isAdding ? (
                    <div className="space-y-3 p-3 bg-gray-50 rounded border border-gray-200">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={newSchedule.start_time}
                          onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          End Time
                        </label>
                        <input
                          type="time"
                          value={newSchedule.end_time}
                          onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAddSchedule(day.value)}
                          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setAddingToDay(null);
                            setNewSchedule({ start_time: '09:00', end_time: '17:00' });
                          }}
                          className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setAddingToDay(day.value)}
                      className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
                    >
                      + Add Hours
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
