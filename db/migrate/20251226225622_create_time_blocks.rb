class CreateTimeBlocks < ActiveRecord::Migration[8.1]
  def change
    create_table :time_blocks do |t|
      t.references :provider, null: false, foreign_key: true
      t.integer :block_type, null: false, default: 0
      t.date :start_date
      t.date :end_date
      t.time :start_time, null: false
      t.time :end_time, null: false
      t.integer :day_of_week
      t.string :title, null: false
      t.text :description
      t.boolean :active, default: true, null: false

      t.timestamps
    end

    add_index :time_blocks, [:provider_id, :block_type]
    add_index :time_blocks, [:provider_id, :start_date, :end_date]
    add_index :time_blocks, [:provider_id, :day_of_week]
    add_index :time_blocks, :active
  end
end
