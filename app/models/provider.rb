class Provider < ApplicationRecord
  # Associations
  has_many :appointments, dependent: :nullify
  has_many :weekly_schedules, dependent: :destroy
  has_many :time_blocks, dependent: :destroy

  # Validations
  validates :name, presence: true
  validates :email, presence: true, uniqueness: true,
            format: { with: URI::MailTo::EMAIL_REGEXP }

  # Scopes
  scope :active, -> { where(active: true) }
  scope :recent, -> { order(created_at: :desc) }

  # Instance methods
  def available_on_date?(date)
    day_of_week = date.wday
    weekly_schedules.active.where(day_of_week: day_of_week).exists?
  end

  def upcoming_appointments
    appointments.upcoming.limit(10)
  end
end
