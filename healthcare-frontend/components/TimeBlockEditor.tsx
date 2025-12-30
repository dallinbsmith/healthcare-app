'use client';

import { useState, useEffect } from 'react';
import { TimeBlock, getTimeBlocks, createTimeBlock, deleteTimeBlock } from '@/lib/api';
import { formatTime, formatDate } from '@/lib/utils';

interface TimeBlockEditorProps {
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

export default function TimeBlockEditor({ providerId }: TimeBlockEditorProps) {
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [blockType, setBlockType] = useState<'one_time' | 'recurring'>('one_time');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    start_time: '12:00',
    end_time: '13:00',
    day_of_week: 1,
  });

  useEffect(() => {
    fetchBlocks();
  }, [providerId]);

  const fetchBlocks = async () => {
    try {
      setLoading(true);
      const data = await getTimeBlocks(providerId);
      setBlocks(data);
      setError(null);
    } catch (err) {
      setError('Failed to load time blocks');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const blockData: any = {
        block_type: blockType,
        title: formData.title,
        description: formData.description,
        start_time: formData.start_time,
        end_time: formData.end_time,
        active: true,
      };

      if (blockType === 'one_time') {
        blockData.start_date = formData.start_date;
        blockData.end_date = formData.end_date;
      } else {
        blockData.day_of_week = formData.day_of_week;
      }

      await createTimeBlock(providerId, blockData);
      await fetchBlocks();
      setShowForm(false);
      resetForm();
    } catch (err: any) {
      alert(err.message || 'Failed to create time block');
    }
  };

  const handleDelete = async (blockId: number) => {
    if (!confirm('Are you sure you want to delete this time block?')) return;

    try {
      await deleteTimeBlock(providerId, blockId);
      await fetchBlocks();
    } catch (err: any) {
      alert(err.message || 'Failed to delete time block');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      start_date: '',
      end_date: '',
      start_time: '12:00',
      end_time: '13:00',
      day_of_week: 1,
    });
    setBlockType('one_time');
  };

  const oneTimeBlocks = blocks.filter(b => b.block_type === 0);
  const recurringBlocks = blocks.filter(b => b.block_type === 1);

  if (loading) {
    return <div className="text-center py-8">Loading time blocks...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-600">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Time Blocks</h2>
          <p className="text-sm text-gray-600 mt-1">Block off time when you're unavailable</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
          >
            + Add Time Block
          </button>
        )}
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">New Time Block</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Block Type</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="one_time"
                    checked={blockType === 'one_time'}
                    onChange={(e) => setBlockType(e.target.value as 'one_time')}
                    className="mr-2"
                  />
                  <span className="text-sm">One-time (vacation, conference, etc.)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="recurring"
                    checked={blockType === 'recurring'}
                    onChange={(e) => setBlockType(e.target.value as 'recurring')}
                    className="mr-2"
                  />
                  <span className="text-sm">Recurring (lunch, meeting, etc.)</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="e.g., Lunch Break, Vacation"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional notes"
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {blockType === 'one_time' ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Day of Week *</label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({ ...formData, day_of_week: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {DAYS_OF_WEEK.map(day => (
                    <option key={day.value} value={day.value}>{day.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                <input
                  type="time"
                  required
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                <input
                  type="time"
                  required
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
              >
                Create Time Block
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">One-Time Blocks</h3>
          {oneTimeBlocks.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No one-time blocks set</p>
          ) : (
            <div className="space-y-3">
              {oneTimeBlocks.map(block => (
                <div key={block.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{block.title}</h4>
                      {block.description && (
                        <p className="text-sm text-gray-600 mt-1">{block.description}</p>
                      )}
                      <div className="mt-2 text-sm text-gray-700">
                        <p className="font-medium">
                          {formatDate(block.start_date!)} - {formatDate(block.end_date!)}
                        </p>
                        <p className="text-gray-600">
                          {formatTime(block.start_time)} - {formatTime(block.end_time)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(block.id)}
                      className="ml-4 text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Recurring Blocks</h3>
          {recurringBlocks.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No recurring blocks set</p>
          ) : (
            <div className="space-y-3">
              {recurringBlocks.map(block => {
                const dayLabel = DAYS_OF_WEEK.find(d => d.value === block.day_of_week)?.label || '';
                return (
                  <div key={block.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{block.title}</h4>
                        {block.description && (
                          <p className="text-sm text-gray-600 mt-1">{block.description}</p>
                        )}
                        <div className="mt-2 text-sm text-gray-700">
                          <p className="font-medium">Every {dayLabel}</p>
                          <p className="text-gray-600">
                            {formatTime(block.start_time)} - {formatTime(block.end_time)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(block.id)}
                        className="ml-4 text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
