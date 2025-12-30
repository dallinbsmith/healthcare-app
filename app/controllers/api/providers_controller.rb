class Api::ProvidersController < ApplicationController
  before_action :set_provider, only: [:show, :update]

  # GET /api/providers
  def index
    @providers = Provider.active.recent

    render json: @providers.map { |provider|
      provider.as_json.merge(
        appointment_count: provider.appointments.count,
        weekly_schedules_count: provider.weekly_schedules.active.count,
        time_blocks_count: provider.time_blocks.active.count
      )
    }
  end

  # GET /api/providers/:id
  def show
    render json: @provider.as_json.merge(
      weekly_schedules: @provider.weekly_schedules.active.ordered.map { |schedule|
        schedule.as_json(only: [:id, :day_of_week, :start_time, :end_time, :active])
      },
      time_blocks: @provider.time_blocks.active.map { |block|
        block.as_json(only: [:id, :block_type, :start_date, :end_date, :start_time, :end_time, :day_of_week, :title, :description, :active])
      },
      upcoming_appointments: @provider.appointments.upcoming.limit(10).includes(:client).map { |appointment|
        appointment.as_json(include: { client: { only: [:id, :name] } })
      }
    )
  end

  # PATCH/PUT /api/providers/:id
  def update
    if @provider.update(provider_params)
      render json: @provider
    else
      render json: {
        error: "Failed to update provider",
        details: @provider.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  private

  def set_provider
    @provider = Provider.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Provider not found"
    }, status: :not_found
  end

  def provider_params
    params.require(:provider).permit(
      :name,
      :email,
      :phone,
      :specialty,
      :bio,
      :active
    )
  end
end
