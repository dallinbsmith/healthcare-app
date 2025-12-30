const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  address?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  created_at: string;
  updated_at: string;
  appointment_count?: number;
  next_appointment?: Appointment;
  upcoming_appointments?: Appointment[];
}

export interface Appointment {
  id: number;
  client_id: number;
  provider_id?: number;
  appointment_date: string;
  appointment_time: string;
  duration: number;
  appointment_type?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
  created_at: string;
  updated_at: string;
  client?: {
    id: number;
    name: string;
    email: string;
    phone: string;
  };
  provider?: {
    id: number;
    name: string;
  };
}

export interface Provider {
  id: number;
  name: string;
  email: string;
  phone?: string;
  specialty?: string;
  bio?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  appointment_count?: number;
  weekly_schedules_count?: number;
  time_blocks_count?: number;
  weekly_schedules?: WeeklySchedule[];
  time_blocks?: TimeBlock[];
  upcoming_appointments?: Appointment[];
}

export interface WeeklySchedule {
  id: number;
  provider_id: number;
  day_of_week: number; // 0=Sunday, 1=Monday, ..., 6=Saturday
  start_time: string;
  end_time: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TimeBlock {
  id: number;
  provider_id: number;
  block_type: number; // 0=one_time, 1=recurring
  start_date?: string; // for one_time blocks
  end_date?: string; // for one_time blocks
  start_time: string;
  end_time: string;
  day_of_week?: number; // for recurring blocks (0=Sunday, ..., 6=Saturday)
  title: string;
  description?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AvailabilitySlot {
  start_time: string;
  end_time: string;
  formatted_start: string;
  formatted_end: string;
}

export interface BlockedTime {
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  formatted_start: string;
  formatted_end: string;
}

export interface ScheduledAppointment {
  id: number;
  client_name: string;
  appointment_type?: string;
  start_time: string;
  end_time: string;
  duration: number;
  formatted_start: string;
  formatted_end: string;
}

export interface DaySchedule {
  available: AvailabilitySlot[];
  blocked: BlockedTime[];
  appointments: ScheduledAppointment[];
}

export interface AvailabilityResponse {
  date: string;
  provider: {
    id: number;
    name: string;
  };
  available_slots: AvailabilitySlot[];
  schedule: DaySchedule;
}

export async function getAppointments(filters?: {
  client_id?: number;
  status?: string;
  start_date?: string;
  end_date?: string;
  date?: string;
  period?: 'today' | 'upcoming' | 'past';
}): Promise<Appointment[]> {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString());
      }
    });
  }

  const url = `${API_BASE_URL}/api/appointments${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch appointments');
  }

  return response.json();
}

export async function getClients(): Promise<Client[]> {
  const response = await fetch(`${API_BASE_URL}/api/clients`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch clients');
  }

  return response.json();
}

export async function getClient(id: number): Promise<Client> {
  const response = await fetch(`${API_BASE_URL}/api/clients/${id}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch client');
  }

  return response.json();
}

// Provider API functions
export async function getProviders(): Promise<Provider[]> {
  const response = await fetch(`${API_BASE_URL}/api/providers`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch providers');
  }

  return response.json();
}

export async function getProvider(id: number): Promise<Provider> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${id}`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch provider');
  }

  return response.json();
}

export async function updateProvider(id: number, data: Partial<Provider>): Promise<Provider> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ provider: data }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update provider');
  }

  return response.json();
}

// Weekly Schedule API functions
export async function getWeeklySchedules(providerId: number): Promise<WeeklySchedule[]> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/weekly_schedules`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch weekly schedules');
  }

  return response.json();
}

export async function createWeeklySchedule(providerId: number, data: Omit<WeeklySchedule, 'id' | 'provider_id' | 'created_at' | 'updated_at'>): Promise<WeeklySchedule> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/weekly_schedules`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ weekly_schedule: data }),
  });

  console.log('response', response);

  if (!response.ok) {
    const error = await response.json();
    const message = error.details ? error.details.join(', ') : (error.error || 'Failed to create weekly schedule');
    throw new Error(message);
  }

  return response.json();
}

export async function updateWeeklySchedule(providerId: number, id: number, data: Partial<WeeklySchedule>): Promise<WeeklySchedule> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/weekly_schedules/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ weekly_schedule: data }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update weekly schedule');
  }

  return response.json();
}

export async function deleteWeeklySchedule(providerId: number, id: number): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/weekly_schedules/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete weekly schedule');
  }

  return response.json();
}

// Time Block API functions
export async function getTimeBlocks(providerId: number, filters?: {
  block_type?: 'one_time' | 'recurring';
  start_date?: string;
  end_date?: string;
  day_of_week?: number;
}): Promise<TimeBlock[]> {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString());
      }
    });
  }

  const url = `${API_BASE_URL}/api/providers/${providerId}/time_blocks${params.toString() ? `?${params.toString()}` : ''}`;
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('Failed to fetch time blocks');
  }

  return response.json();
}

export async function createTimeBlock(providerId: number, data: Omit<TimeBlock, 'id' | 'provider_id' | 'created_at' | 'updated_at'>): Promise<TimeBlock> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/time_blocks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ time_block: data }),
  });

  if (!response.ok) {
    const error = await response.json();
    const message = error.details ? error.details.join(', ') : (error.error || 'Failed to create time block');
    throw new Error(message);
  }

  return response.json();
}

export async function updateTimeBlock(providerId: number, id: number, data: Partial<TimeBlock>): Promise<TimeBlock> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/time_blocks/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ time_block: data }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update time block');
  }

  return response.json();
}

export async function deleteTimeBlock(providerId: number, id: number): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/api/providers/${providerId}/time_blocks/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to delete time block');
  }

  return response.json();
}

// Availability API functions
export async function getAvailability(
  providerId: number,
  date: string,
  duration: number = 60,
  interval: number = 30
): Promise<AvailabilityResponse> {
  const params = new URLSearchParams({
    date,
    duration: duration.toString(),
    interval: interval.toString(),
  });

  const url = `${API_BASE_URL}/api/providers/${providerId}/availability?${params.toString()}`;
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to fetch availability');
  }

  return response.json();
}

export async function checkAvailability(
  providerId: number,
  date: string,
  time: string,
  duration: number = 60
): Promise<{ date: string; time: string; duration: number; available: boolean; provider: { id: number; name: string } }> {
  const params = new URLSearchParams({
    date,
    time,
    duration: duration.toString(),
  });

  const url = `${API_BASE_URL}/api/providers/${providerId}/availability/check?${params.toString()}`;
  const response = await fetch(url, { cache: 'no-store' });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to check availability');
  }

  return response.json();
}
