class Api::WeeklySchedulesController < ApplicationController
  before_action :set_provider
  before_action :set_weekly_schedule, only: [:update, :destroy]

  # GET /api/providers/:provider_id/weekly_schedules
  def index
    @schedules = @provider.weekly_schedules.active.ordered

    render json: @schedules.map { |schedule|
      schedule.as_json(only: [:id, :start_time, :end_time, :active, :created_at, :updated_at]).merge(
        day_of_week: WeeklySchedule.day_of_weeks[schedule.day_of_week]
      )
    }
  end

  # POST /api/providers/:provider_id/weekly_schedules
  def create
    @schedule = @provider.weekly_schedules.new(weekly_schedule_params)

    if @schedule.save
      render json: @schedule.as_json(only: [:id, :start_time, :end_time, :active, :created_at, :updated_at]).merge(
        day_of_week: WeeklySchedule.day_of_weeks[@schedule.day_of_week]
      ), status: :created
    else
      render json: {
        error: "Failed to create weekly schedule",
        details: @schedule.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /api/providers/:provider_id/weekly_schedules/:id
  def update
    if @schedule.update(weekly_schedule_params)
      render json: @schedule.as_json(only: [:id, :start_time, :end_time, :active, :created_at, :updated_at]).merge(
        day_of_week: WeeklySchedule.day_of_weeks[@schedule.day_of_week]
      )
    else
      render json: {
        error: "Failed to update weekly schedule",
        details: @schedule.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/providers/:provider_id/weekly_schedules/:id
  def destroy
    if @schedule.destroy
      render json: {
        message: "Weekly schedule successfully deleted"
      }, status: :ok
    else
      render json: {
        error: "Failed to delete weekly schedule",
        details: @schedule.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  private

  def set_provider
    @provider = Provider.find(params[:provider_id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Provider not found"
    }, status: :not_found
  end

  def set_weekly_schedule
    @schedule = @provider.weekly_schedules.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Weekly schedule not found"
    }, status: :not_found
  end

  def weekly_schedule_params
    params.require(:weekly_schedule).permit(
      :day_of_week,
      :start_time,
      :end_time,
      :active
    )
  end
end
