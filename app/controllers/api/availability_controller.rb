class Api::AvailabilityController < ApplicationController
  before_action :set_provider

  # GET /api/providers/:provider_id/availability
  # Query params: date (required), duration (optional, default 60), interval (optional, default 30)
  def show
    unless params[:date].present?
      return render json: {
        error: "Date parameter is required"
      }, status: :bad_request
    end

    begin
      date = Date.parse(params[:date])
    rescue ArgumentError
      return render json: {
        error: "Invalid date format. Use YYYY-MM-DD"
      }, status: :bad_request
    end

    duration = params[:duration].present? ? params[:duration].to_i : 60
    interval = params[:interval].present? ? params[:interval].to_i : 30

    service = AvailabilityService.new(@provider)

    render json: {
      date: date,
      provider: {
        id: @provider.id,
        name: @provider.name
      },
      available_slots: service.available_slots(date, duration: duration, interval: interval),
      schedule: service.day_schedule(date)
    }
  end

  # GET /api/providers/:provider_id/availability/check
  # Query params: date, time, duration (optional, default 60)
  def check
    unless params[:date].present? && params[:time].present?
      return render json: {
        error: "Date and time parameters are required"
      }, status: :bad_request
    end

    begin
      date = Date.parse(params[:date])
      time = Time.parse(params[:time])
    rescue ArgumentError
      return render json: {
        error: "Invalid date or time format"
      }, status: :bad_request
    end

    duration = params[:duration].present? ? params[:duration].to_i : 60

    service = AvailabilityService.new(@provider)
    available = service.time_available?(date, time, duration)

    render json: {
      date: date,
      time: time,
      duration: duration,
      available: available,
      provider: {
        id: @provider.id,
        name: @provider.name
      }
    }
  end

  private

  def set_provider
    @provider = Provider.find(params[:provider_id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Provider not found"
    }, status: :not_found
  end
end
