class CreateAppointments < ActiveRecord::Migration[8.1]
  def change
    create_table :appointments do |t|
      t.references :client, null: false, foreign_key: true
      t.date :appointment_date, null: false
      t.time :appointment_time, null: false
      t.integer :duration, default: 60
      t.string :appointment_type
      t.integer :status, default: 0, null: false
      t.text :notes

      t.timestamps
    end

    add_index :appointments, :appointment_date
    add_index :appointments, :status
    add_index :appointments, [:client_id, :appointment_date]
    add_index :appointments, [:appointment_date, :status]
  end
end
