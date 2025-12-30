class Api::ClientsController < ApplicationController
  before_action :set_client, only: [:show, :update, :destroy]

  # GET /api/clients
  def index
    @clients = Client.recent

    # Optional search by name
    if params[:search].present?
      @clients = @clients.search_by_name(params[:search])
    end

    render json: @clients.map { |client|
      client.as_json.merge(
        appointment_count: client.appointment_count,
        next_appointment: client.upcoming_appointments.first
      )
    }
  end

  # GET /api/clients/:id
  def show
    render json: @client.as_json.merge(
      upcoming_appointments: @client.upcoming_appointments,
      appointment_count: @client.appointment_count
    )
  end

  # POST /api/clients
  def create
    @client = Client.new(client_params)

    if @client.save
      render json: @client, status: :created
    else
      render json: {
        error: "Failed to create client",
        details: @client.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /api/clients/:id
  def update
    if @client.update(client_params)
      render json: @client
    else
      render json: {
        error: "Failed to update client",
        details: @client.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/clients/:id
  def destroy
    appointment_count = @client.appointments.count

    if @client.destroy
      render json: {
        message: "Client #{@client.name} successfully deleted",
        appointments_deleted: appointment_count
      }, status: :ok
    else
      render json: {
        error: "Failed to delete client",
        details: @client.errors.full_messages
      }, status: :unprocessable_entity
    end
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Client not found"
    }, status: :not_found
  end

  private

  def set_client
    @client = Client.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Client not found"
    }, status: :not_found
  end

  def client_params
    params.require(:client).permit(
      :name,
      :email,
      :phone,
      :date_of_birth,
      :address,
      :emergency_contact_name,
      :emergency_contact_phone
    )
  end
end
