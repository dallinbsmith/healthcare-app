# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2025_12_29_170743) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "appointments", force: :cascade do |t|
    t.date "appointment_date", null: false
    t.time "appointment_time", null: false
    t.string "appointment_type"
    t.bigint "client_id", null: false
    t.datetime "created_at", null: false
    t.integer "duration", default: 60
    t.text "notes"
    t.bigint "provider_id"
    t.integer "status", default: 0, null: false
    t.datetime "updated_at", null: false
    t.index ["appointment_date", "status"], name: "index_appointments_on_appointment_date_and_status"
    t.index ["appointment_date"], name: "index_appointments_on_appointment_date"
    t.index ["client_id", "appointment_date"], name: "index_appointments_on_client_id_and_appointment_date"
    t.index ["client_id"], name: "index_appointments_on_client_id"
    t.index ["provider_id", "appointment_date"], name: "index_appointments_on_provider_and_date"
    t.index ["provider_id"], name: "index_appointments_on_provider_id"
    t.index ["status"], name: "index_appointments_on_status"
  end

  create_table "clients", force: :cascade do |t|
    t.text "address"
    t.datetime "created_at", null: false
    t.date "date_of_birth"
    t.string "email", null: false
    t.string "emergency_contact_name"
    t.string "emergency_contact_phone"
    t.string "name", null: false
    t.string "phone", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_clients_on_email", unique: true
  end

  create_table "providers", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.text "bio"
    t.datetime "created_at", null: false
    t.string "email", null: false
    t.string "name", null: false
    t.string "phone"
    t.string "specialty"
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_providers_on_active"
    t.index ["email"], name: "index_providers_on_email", unique: true
  end

  create_table "time_blocks", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.integer "block_type", default: 0, null: false
    t.datetime "created_at", null: false
    t.integer "day_of_week"
    t.text "description"
    t.date "end_date"
    t.time "end_time", null: false
    t.bigint "provider_id", null: false
    t.date "start_date"
    t.time "start_time", null: false
    t.string "title", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_time_blocks_on_active"
    t.index ["provider_id", "block_type"], name: "index_time_blocks_on_provider_id_and_block_type"
    t.index ["provider_id", "day_of_week"], name: "index_time_blocks_on_provider_id_and_day_of_week"
    t.index ["provider_id", "start_date", "end_date"], name: "index_time_blocks_on_provider_id_and_start_date_and_end_date"
    t.index ["provider_id"], name: "index_time_blocks_on_provider_id"
  end

  create_table "weekly_schedules", force: :cascade do |t|
    t.boolean "active", default: true, null: false
    t.datetime "created_at", null: false
    t.integer "day_of_week", null: false
    t.time "end_time", null: false
    t.bigint "provider_id", null: false
    t.time "start_time", null: false
    t.datetime "updated_at", null: false
    t.index ["active"], name: "index_weekly_schedules_on_active"
    t.index ["provider_id", "day_of_week", "start_time"], name: "index_weekly_schedules_on_provider_day_time"
    t.index ["provider_id"], name: "index_weekly_schedules_on_provider_id"
  end

  add_foreign_key "appointments", "clients"
  add_foreign_key "appointments", "providers"
  add_foreign_key "time_blocks", "providers"
  add_foreign_key "weekly_schedules", "providers"
end
