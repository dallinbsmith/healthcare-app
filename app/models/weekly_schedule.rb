class WeeklySchedule < ApplicationRecord
  belongs_to :provider

  # Enums
  enum :day_of_week, {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6
  }

  # Validations
  validates :day_of_week, presence: true
  validates :start_time, presence: true
  validates :end_time, presence: true
  validate :end_time_after_start_time
  validate :no_overlapping_schedules

  # Scopes
  scope :active, -> { where(active: true) }
  scope :for_day, ->(day) { where(day_of_week: day) }
  scope :ordered, -> { order(:day_of_week, :start_time) }

  private

  def end_time_after_start_time
    return unless start_time && end_time
    if end_time <= start_time
      errors.add(:end_time, 'must be after start time')
    end
  end

  def no_overlapping_schedules
    return unless provider_id && day_of_week && start_time && end_time

    overlapping = WeeklySchedule.where(
      provider_id: provider_id,
      day_of_week: day_of_week,
      active: true
    ).where.not(id: id)
    .where('(start_time, end_time) OVERLAPS (CAST(? AS time), CAST(? AS time))', start_time, end_time)

    if overlapping.exists?
      errors.add(:base, 'Schedule overlaps with existing schedule')
    end
  end
end
