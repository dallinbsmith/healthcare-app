class AddProviderToAppointments < ActiveRecord::Migration[8.1]
  def change
    add_reference :appointments, :provider, null: true, foreign_key: true
    add_index :appointments, [:provider_id, :appointment_date],
              name: 'index_appointments_on_provider_and_date'
  end
end
