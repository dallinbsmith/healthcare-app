class TimeBlock < ApplicationRecord
  belongs_to :provider

  # Enums
  enum :block_type, {
    one_time: 0,
    recurring: 1
  }, suffix: :block

  enum :day_of_week, {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6
  }, prefix: true

  # Validations
  validates :title, presence: true
  validates :start_time, presence: true
  validates :end_time, presence: true
  validates :block_type, presence: true
  validate :end_time_after_start_time
  validate :one_time_has_dates
  validate :recurring_has_day_of_week

  # Scopes
  scope :active, -> { where(active: true) }
  scope :one_time, -> { where(block_type: :one_time) }
  scope :recurring, -> { where(block_type: :recurring) }
  scope :for_date_range, ->(start_date, end_date) {
    where('start_date <= ? AND end_date >= ?', end_date, start_date)
  }
  scope :for_day, ->(day) { where(day_of_week: day) }

  # Check if block applies to a specific date
  def applies_to_date?(date)
    return false unless active?

    if one_time_block?
      date.between?(start_date, end_date)
    elsif recurring_block?
      date.wday == day_of_week
    end
  end

  def blocks_time?(date, time)
    return false unless applies_to_date?(date)
    time.between?(start_time, end_time)
  end

  private

  def end_time_after_start_time
    return unless start_time && end_time
    if end_time <= start_time
      errors.add(:end_time, 'must be after start time')
    end
  end

  def one_time_has_dates
    if one_time_block? && (start_date.nil? || end_date.nil?)
      errors.add(:base, 'One-time blocks must have start and end dates')
    end
  end

  def recurring_has_day_of_week
    if recurring_block? && day_of_week.nil?
      errors.add(:day_of_week, 'must be present for recurring blocks')
    end
  end
end
