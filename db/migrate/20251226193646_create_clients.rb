class CreateClients < ActiveRecord::Migration[8.1]
  def change
    create_table :clients do |t|
      t.string :name, null: false
      t.string :email, null: false
      t.string :phone, null: false
      t.date :date_of_birth
      t.text :address
      t.string :emergency_contact_name
      t.string :emergency_contact_phone

      t.timestamps
    end

    add_index :clients, :email, unique: true
  end
end
