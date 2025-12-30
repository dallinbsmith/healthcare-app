class Appointment < ApplicationRecord
  # Associations
  belongs_to :client
  belongs_to :provider, optional: true

  # Enums
  enum :status, {
    scheduled: 0,
    completed: 1,
    cancelled: 2,
    no_show: 3
  }

  # Validations
  validates :appointment_date, presence: true
  validates :appointment_time, presence: true
  validates :duration, presence: true, numericality: { greater_than: 0 }

  # Scopes
  scope :upcoming, -> { where("appointment_date >= ?", Date.today).order(:appointment_date, :appointment_time) }
  scope :past, -> { where("appointment_date < ?", Date.today).order(appointment_date: :desc) }
  scope :today, -> { where(appointment_date: Date.today).order(:appointment_time) }
  scope :by_status, ->(status) { where(status: status) }
  scope :by_date_range, ->(start_date, end_date) { where(appointment_date: start_date..end_date) }
  scope :recent, -> { order(created_at: :desc) }

  # Instance methods
  def formatted_datetime
    "#{appointment_date.strftime('%B %d, %Y')} at #{appointment_time.strftime('%I:%M %p')}"
  end

  def duration_hours
    duration / 60.0
  end
end
