class AvailabilityService
  attr_reader :provider

  def initialize(provider)
    @provider = provider
  end

  # Returns array of available time slots for a given date
  # @param date [Date] the date to check availability
  # @param duration [Integer] appointment duration in minutes (default: 60)
  # @param interval [Integer] time slot interval in minutes (default: 30)
  # @return [Array<Hash>] array of available time slots with start_time and end_time
  def available_slots(date, duration: 60, interval: 30)
    return [] unless provider.available_on_date?(date)

    day_of_week = date.wday
    schedules = provider.weekly_schedules.active.where(day_of_week: day_of_week)

    slots = []
    schedules.each do |schedule|
      current_time = schedule.start_time
      end_time = schedule.end_time

      while current_time + duration.minutes <= end_time
        slot_start = current_time
        slot_end = current_time + duration.minutes

        if time_available?(date, slot_start, duration)
          slots << {
            start_time: slot_start,
            end_time: slot_end,
            formatted_start: slot_start.strftime('%I:%M %p'),
            formatted_end: slot_end.strftime('%I:%M %p')
          }
        end

        current_time += interval.minutes
      end
    end

    slots
  end

  # Checks if a specific time is available for booking
  # @param date [Date] the date to check
  # @param time [Time] the start time to check
  # @param duration [Integer] appointment duration in minutes
  # @return [Boolean] true if time is available
  def time_available?(date, time, duration)
    return false unless within_weekly_schedule?(date, time, duration)
    return false if time_blocked?(date, time, duration)
    return false if has_appointment_conflict?(date, time, duration)

    true
  end

  # Checks if time falls within provider's weekly schedule
  # @param date [Date] the date to check
  # @param time [Time] the start time to check
  # @param duration [Integer] appointment duration in minutes
  # @return [Boolean] true if within schedule
  def within_weekly_schedule?(date, time, duration)
    day_of_week = date.wday
    schedules = provider.weekly_schedules.active.where(day_of_week: day_of_week)

    return false if schedules.empty?

    end_time = time + duration.minutes

    schedules.any? do |schedule|
      time >= schedule.start_time && end_time <= schedule.end_time
    end
  end

  # Checks if time is blocked by a time block
  # @param date [Date] the date to check
  # @param time [Time] the start time to check
  # @param duration [Integer] appointment duration in minutes
  # @return [Boolean] true if time is blocked
  def time_blocked?(date, time, duration)
    day_of_week = date.wday

    # Check one-time blocks
    one_time_blocks = provider.time_blocks.active.one_time
      .where('start_date <= ? AND end_date >= ?', date, date)

    # Check recurring blocks for this day
    recurring_blocks = provider.time_blocks.active.recurring
      .where(day_of_week: day_of_week)

    all_blocks = one_time_blocks + recurring_blocks

    end_time = time + duration.minutes

    all_blocks.any? do |block|
      # Check if appointment overlaps with block
      # Overlap occurs if: (appointment_start < block_end) AND (appointment_end > block_start)
      time < block.end_time && end_time > block.start_time
    end
  end

  # Checks if time conflicts with existing appointments
  # @param date [Date] the date to check
  # @param time [Time] the start time to check
  # @param duration [Integer] appointment duration in minutes
  # @param exclude_appointment_id [Integer] optional appointment ID to exclude from conflict check
  # @return [Boolean] true if there's a conflict
  def has_appointment_conflict?(date, time, duration, exclude_appointment_id: nil)
    appointments = provider.appointments
      .where(appointment_date: date)
      .where.not(status: [:cancelled, :no_show])

    appointments = appointments.where.not(id: exclude_appointment_id) if exclude_appointment_id

    end_time = time + duration.minutes

    appointments.any? do |appointment|
      appointment_end = appointment.appointment_time + appointment.duration.minutes

      # Check for overlap: (new_start < existing_end) AND (new_end > existing_start)
      time < appointment_end && end_time > appointment.appointment_time
    end
  end

  # Returns all scheduled time slots for a date (for calendar display)
  # @param date [Date] the date to get schedule for
  # @return [Hash] with :available, :blocked, and :appointments arrays
  def day_schedule(date)
    {
      available: available_slots(date),
      blocked: blocked_times(date),
      appointments: scheduled_appointments(date)
    }
  end

  private

  # Get all blocked times for a date
  def blocked_times(date)
    day_of_week = date.wday

    one_time_blocks = provider.time_blocks.active.one_time
      .where('start_date <= ? AND end_date >= ?', date, date)

    recurring_blocks = provider.time_blocks.active.recurring
      .where(day_of_week: day_of_week)

    (one_time_blocks + recurring_blocks).map do |block|
      {
        title: block.title,
        description: block.description,
        start_time: block.start_time,
        end_time: block.end_time,
        formatted_start: block.start_time.strftime('%I:%M %p'),
        formatted_end: block.end_time.strftime('%I:%M %p')
      }
    end
  end

  # Get all scheduled appointments for a date
  def scheduled_appointments(date)
    provider.appointments
      .where(appointment_date: date)
      .where.not(status: [:cancelled, :no_show])
      .includes(:client)
      .map do |appointment|
        {
          id: appointment.id,
          client_name: appointment.client.name,
          appointment_type: appointment.appointment_type,
          start_time: appointment.appointment_time,
          end_time: appointment.appointment_time + appointment.duration.minutes,
          duration: appointment.duration,
          formatted_start: appointment.appointment_time.strftime('%I:%M %p'),
          formatted_end: (appointment.appointment_time + appointment.duration.minutes).strftime('%I:%M %p')
        }
      end
  end
end
