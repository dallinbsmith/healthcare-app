class Client < ApplicationRecord
  # Associations
  has_many :appointments, dependent: :destroy

  # Validations
  validates :name, presence: true
  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :phone, presence: true

  # Scopes
  scope :recent, -> { order(created_at: :desc) }
  scope :search_by_name, ->(query) { where("name ILIKE ?", "%#{query}%") }

  # Instance methods
  def upcoming_appointments
    appointments.where("appointment_date >= ?", Date.today)
                .order(:appointment_date, :appointment_time)
  end

  def appointment_count
    appointments.count
  end
end
