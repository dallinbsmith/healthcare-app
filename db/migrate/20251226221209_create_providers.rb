class CreateProviders < ActiveRecord::Migration[8.1]
  def change
    create_table :providers do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.string :phone
      t.string :specialty
      t.text :bio
      t.boolean :active, default: true, null: false

      t.timestamps
    end

    add_index :providers, :email, unique: true
    add_index :providers, :active
  end
end
