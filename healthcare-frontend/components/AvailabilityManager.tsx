'use client';

import { useState } from 'react';
import WeeklyScheduleEditor from './WeeklyScheduleEditor';
import TimeBlockEditor from './TimeBlockEditor';

interface AvailabilityManagerProps {
  providerId: number;
}

type TabType = 'schedule' | 'blocks';

export default function AvailabilityManager({ providerId }: AvailabilityManagerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('schedule');

  const tabs = [
    { id: 'schedule' as TabType, label: 'Weekly Schedule', description: 'Set regular work hours' },
    { id: 'blocks' as TabType, label: 'Time Blocks', description: 'Block unavailable times' },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <div className="flex space-x-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex flex-col items-start">
                <span>{tab.label}</span>
                <span className="text-xs font-normal text-gray-500 mt-1">{tab.description}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {activeTab === 'schedule' && <WeeklyScheduleEditor providerId={providerId} />}
        {activeTab === 'blocks' && <TimeBlockEditor providerId={providerId} />}
      </div>
    </div>
  );
}
