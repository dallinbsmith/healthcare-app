class Api::AppointmentsController < ApplicationController
  before_action :set_appointment, only: [:show, :update, :destroy]

  # GET /api/appointments
  def index
    @appointments = Appointment.includes(:client)

    # Filter by client_id
    if params[:client_id].present?
      @appointments = @appointments.where(client_id: params[:client_id])
    end

    # Filter by status
    if params[:status].present?
      @appointments = @appointments.by_status(params[:status])
    end

    # Filter by date range
    if params[:start_date].present? && params[:end_date].present?
      @appointments = @appointments.by_date_range(params[:start_date], params[:end_date])
    elsif params[:date].present?
      # Filter by specific date
      @appointments = @appointments.where(appointment_date: params[:date])
    end

    # Filter by time period
    case params[:period]
    when 'today'
      @appointments = @appointments.today
    when 'upcoming'
      @appointments = @appointments.upcoming
    when 'past'
      @appointments = @appointments.past
    else
      @appointments = @appointments.recent
    end

    render json: @appointments.as_json(include: {
      client: { only: [:id, :name, :email, :phone] }
    })
  end

  # GET /api/appointments/:id
  def show
    render json: @appointment.as_json(include: {
      client: {
        only: [:id, :name, :email, :phone, :date_of_birth, :address],
        methods: [:upcoming_appointments]
      }
    })
  end

  # POST /api/appointments
  def create
    @appointment = Appointment.new(appointment_params)

    if @appointment.save
      render json: @appointment.as_json(include: {
        client: { only: [:id, :name, :email, :phone] }
      }), status: :created
    else
      render json: {
        error: "Failed to create appointment",
        details: @appointment.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /api/appointments/:id
  def update
    if @appointment.update(appointment_params)
      render json: @appointment.as_json(include: {
        client: { only: [:id, :name, :email, :phone] }
      })
    else
      render json: {
        error: "Failed to update appointment",
        details: @appointment.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/appointments/:id
  def destroy
    appointment_info = {
      client_name: @appointment.client.name,
      date: @appointment.appointment_date,
      time: @appointment.appointment_time
    }

    if @appointment.destroy
      render json: {
        message: "Appointment successfully deleted",
        appointment: appointment_info
      }, status: :ok
    else
      render json: {
        error: "Failed to delete appointment",
        details: @appointment.errors.full_messages
      }, status: :unprocessable_entity
    end
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Appointment not found"
    }, status: :not_found
  end

  private

  def set_appointment
    @appointment = Appointment.includes(:client).find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Appointment not found"
    }, status: :not_found
  end

  def appointment_params
    params.require(:appointment).permit(
      :client_id,
      :appointment_date,
      :appointment_time,
      :duration,
      :appointment_type,
      :status,
      :notes
    )
  end
end
