# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

puts "Clearing existing data..."
Appointment.destroy_all
Client.destroy_all
Provider.destroy_all

puts "Creating provider..."
provider = Provider.create!(
  name: "Dr. Sarah Mitchell",
  email: "dr.mitchell@healthcareapp.com",
  phone: "(555) 999-0000",
  specialty: "Primary Care Physician",
  bio: "Board-certified physician with over 10 years of experience in primary care and preventive medicine.",
  active: true
)
puts "Created provider: #{provider.name}"

puts "Creating clients..."

clients = [
  {
    name: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    phone: "(555) 123-4567",
    date_of_birth: Date.new(1985, 6, 15),
    address: "123 Maple Street, Springfield, IL 62701",
    emergency_contact_name: "Michael Johnson",
    emergency_contact_phone: "(555) 123-4568"
  },
  {
    name: "Robert Chen",
    email: "robert.chen@example.com",
    phone: "(555) 234-5678",
    date_of_birth: Date.new(1978, 3, 22),
    address: "456 Oak Avenue, Chicago, IL 60614",
    emergency_contact_name: "Linda Chen",
    emergency_contact_phone: "(555) 234-5679"
  },
  {
    name: "Emily Rodriguez",
    email: "emily.rodriguez@example.com",
    phone: "(555) 345-6789",
    date_of_birth: Date.new(1992, 11, 8),
    address: "789 Pine Road, Naperville, IL 60540",
    emergency_contact_name: "Carlos Rodriguez",
    emergency_contact_phone: "(555) 345-6790"
  },
  {
    name: "David Williams",
    email: "david.williams@example.com",
    phone: "(555) 456-7890",
    date_of_birth: Date.new(1965, 9, 30),
    address: "321 Elm Street, Aurora, IL 60505",
    emergency_contact_name: "Patricia Williams",
    emergency_contact_phone: "(555) 456-7891"
  },
  {
    name: "Jessica Martinez",
    email: "jessica.martinez@example.com",
    phone: "(555) 567-8901",
    date_of_birth: Date.new(1988, 12, 5),
    address: "654 Birch Lane, Joliet, IL 60435",
    emergency_contact_name: "Antonio Martinez",
    emergency_contact_phone: "(555) 567-8902"
  },
  {
    name: "Michael Brown",
    email: "michael.brown@example.com",
    phone: "(555) 678-9012",
    date_of_birth: Date.new(1995, 4, 18),
    address: "987 Cedar Court, Rockford, IL 61101",
    emergency_contact_name: "Susan Brown",
    emergency_contact_phone: "(555) 678-9013"
  },
  {
    name: "Amanda Taylor",
    email: "amanda.taylor@example.com",
    phone: "(555) 789-0123",
    date_of_birth: Date.new(1982, 7, 25),
    address: "147 Walnut Drive, Peoria, IL 61602",
    emergency_contact_name: "James Taylor",
    emergency_contact_phone: "(555) 789-0124"
  }
]

created_clients = clients.map { |client_data| Client.create!(client_data) }
puts "Created #{created_clients.count} clients"

puts "Creating appointments..."

appointment_types = [
  "Initial Consultation",
  "Follow-up Visit",
  "Therapy Session",
  "Physical Examination",
  "Counseling Session",
  "Check-up"
]

# Helper to create appointments
def create_appointment(client, provider, date, time, type, status, duration = 60, notes = nil)
  Appointment.create!(
    client: client,
    provider: provider,
    appointment_date: date,
    appointment_time: time,
    appointment_type: type,
    status: status,
    duration: duration,
    notes: notes
  )
end

# Past appointments (completed and some cancelled)
create_appointment(created_clients[0], provider, Date.today - 14, Time.parse("09:00"), "Initial Consultation", :completed, 90, "Patient expressed concerns about stress levels.")
create_appointment(created_clients[1], provider, Date.today - 10, Time.parse("10:30"), "Physical Examination", :completed, 60)
create_appointment(created_clients[2], provider, Date.today - 7, Time.parse("14:00"), "Therapy Session", :completed, 60, "Making good progress on anxiety management.")
create_appointment(created_clients[3], provider, Date.today - 5, Time.parse("11:00"), "Follow-up Visit", :completed, 45)
create_appointment(created_clients[4], provider, Date.today - 3, Time.parse("15:30"), "Counseling Session", :cancelled, 60, "Patient cancelled due to conflict.")
create_appointment(created_clients[5], provider, Date.today - 2, Time.parse("09:30"), "Check-up", :no_show, 30)

# Today's appointments
create_appointment(created_clients[0], provider, Date.today, Time.parse("09:00"), "Follow-up Visit", :scheduled, 45)
create_appointment(created_clients[2], provider, Date.today, Time.parse("11:00"), "Therapy Session", :scheduled, 60)
create_appointment(created_clients[6], provider, Date.today, Time.parse("14:00"), "Initial Consultation", :scheduled, 90)
create_appointment(created_clients[1], provider, Date.today, Time.parse("16:00"), "Check-up", :scheduled, 30)

# Upcoming appointments
create_appointment(created_clients[3], provider, Date.today + 1, Time.parse("10:00"), "Follow-up Visit", :scheduled, 45)
create_appointment(created_clients[4], provider, Date.today + 2, Time.parse("13:00"), "Counseling Session", :scheduled, 60)
create_appointment(created_clients[5], provider, Date.today + 3, Time.parse("09:30"), "Physical Examination", :scheduled, 60)
create_appointment(created_clients[0], provider, Date.today + 4, Time.parse("11:30"), "Therapy Session", :scheduled, 60)
create_appointment(created_clients[2], provider, Date.today + 5, Time.parse("14:30"), "Follow-up Visit", :scheduled, 45)
create_appointment(created_clients[6], provider, Date.today + 7, Time.parse("10:00"), "Therapy Session", :scheduled, 60)
create_appointment(created_clients[1], provider, Date.today + 7, Time.parse("15:00"), "Counseling Session", :scheduled, 60)
create_appointment(created_clients[3], provider, Date.today + 10, Time.parse("09:00"), "Check-up", :scheduled, 30)
create_appointment(created_clients[4], provider, Date.today + 14, Time.parse("11:00"), "Follow-up Visit", :scheduled, 45)
create_appointment(created_clients[5], provider, Date.today + 14, Time.parse("13:30"), "Therapy Session", :scheduled, 60)

puts "Created #{Appointment.count} appointments"
puts "\nSeed data summary:"
puts "- Providers: #{Provider.count}"
puts "- Clients: #{Client.count}"
puts "- Appointments: #{Appointment.count}"
puts "  - Scheduled: #{Appointment.scheduled.count}"
puts "  - Completed: #{Appointment.completed.count}"
puts "  - Cancelled: #{Appointment.cancelled.count}"
puts "  - No-show: #{Appointment.no_show.count}"
puts "  - Today: #{Appointment.today.count}"
puts "  - Upcoming: #{Appointment.upcoming.count}"
puts "\nSeeding complete!"
