class RoomsController < ApplicationController
  def index
    @rooms = Room.all
    @room = Room.new
  end

  def show
    # セッションからroom_idを取得
    room_id = session[:current_room_id]

    if room_id.blank?
      redirect_to rooms_path, alert: "ルームを選択してください"
      return
    end

    @room = Room.find_by(id: room_id)

    if @room.nil?
      session.delete(:current_room_id)
      redirect_to rooms_path, alert: "ルームが見つかりません"
      return
    end

    @messages = @room.recent_messages
    @message = Message.new
  end

  def select
    @room = Room.find(params[:id])
    session[:current_room_id] = @room.id
    redirect_to room_path
  end

  def create
    @room = Room.new(room_params)
    if @room.save
      session[:current_room_id] = @room.id
      redirect_to room_path, notice: "ルームを作成しました"
    else
      @rooms = Room.all
      render :index, status: :unprocessable_entity
    end
  end

  private

  def room_params
    params.require(:room).permit(:name)
  end
end
