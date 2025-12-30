class CreateWeeklySchedules < ActiveRecord::Migration[8.1]
  def change
    create_table :weekly_schedules do |t|
      t.references :provider, null: false, foreign_key: true
      t.integer :day_of_week, null: false
      t.time :start_time, null: false
      t.time :end_time, null: false
      t.boolean :active, default: true, null: false

      t.timestamps
    end

    add_index :weekly_schedules, [:provider_id, :day_of_week, :start_time],
              name: 'index_weekly_schedules_on_provider_day_time'
    add_index :weekly_schedules, :active
  end
end
