class Api::TimeBlocksController < ApplicationController
  before_action :set_provider
  before_action :set_time_block, only: [:update, :destroy]

  # GET /api/providers/:provider_id/time_blocks
  def index
    @blocks = @provider.time_blocks.active

    # Optional filtering by block_type
    if params[:block_type].present?
      @blocks = @blocks.where(block_type: params[:block_type])
    end

    # Optional filtering by date range for one_time blocks
    if params[:start_date].present? && params[:end_date].present?
      @blocks = @blocks.one_time.for_date_range(
        Date.parse(params[:start_date]),
        Date.parse(params[:end_date])
      )
    end

    # Optional filtering by day of week for recurring blocks
    if params[:day_of_week].present?
      @blocks = @blocks.recurring.for_day(params[:day_of_week].to_i)
    end

    render json: @blocks.map { |block|
      block.as_json(only: [
        :id,
        :start_date,
        :end_date,
        :start_time,
        :end_time,
        :title,
        :description,
        :active,
        :created_at,
        :updated_at
      ]).merge(
        block_type: TimeBlock.block_types[block.block_type],
        day_of_week: block.day_of_week ? TimeBlock.day_of_weeks[block.day_of_week] : nil
      )
    }
  end

  # POST /api/providers/:provider_id/time_blocks
  def create
    @block = @provider.time_blocks.new(time_block_params)

    if @block.save
      render json: @block.as_json(only: [
        :id,
        :start_date,
        :end_date,
        :start_time,
        :end_time,
        :title,
        :description,
        :active,
        :created_at,
        :updated_at
      ]).merge(
        block_type: TimeBlock.block_types[@block.block_type],
        day_of_week: @block.day_of_week ? TimeBlock.day_of_weeks[@block.day_of_week] : nil
      ), status: :created
    else
      render json: {
        error: "Failed to create time block",
        details: @block.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /api/providers/:provider_id/time_blocks/:id
  def update
    if @block.update(time_block_params)
      render json: @block.as_json(only: [
        :id,
        :start_date,
        :end_date,
        :start_time,
        :end_time,
        :title,
        :description,
        :active,
        :created_at,
        :updated_at
      ]).merge(
        block_type: TimeBlock.block_types[@block.block_type],
        day_of_week: @block.day_of_week ? TimeBlock.day_of_weeks[@block.day_of_week] : nil
      )
    else
      render json: {
        error: "Failed to update time block",
        details: @block.errors.full_messages
      }, status: :unprocessable_entity
    end
  end

  # DELETE /api/providers/:provider_id/time_blocks/:id
  def destroy
    if @block.destroy
      render json: {
        message: "Time block successfully deleted"
      }, status: :ok
    else
      render json: {
        error: "Failed to delete time block",
        details: @block.errors.full_messages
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

  def set_time_block
    @block = @provider.time_blocks.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: {
      error: "Time block not found"
    }, status: :not_found
  end

  def time_block_params
    params.require(:time_block).permit(
      :block_type,
      :start_date,
      :end_date,
      :start_time,
      :end_time,
      :day_of_week,
      :title,
      :description,
      :active
    )
  end
end
