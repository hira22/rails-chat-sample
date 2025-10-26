class RoomChannel < ApplicationCable::Channel
  def subscribed
    room = Room.find(params[:room_id])
    stream_for room
  end

  def unsubscribed
    # Any cleanup needed when channel is unsubscribed
  end

  # クライアントからメッセージを受信
  def speak(data)
    room = Room.find(params[:room_id])
    message = room.messages.create!(
      username: data["username"],
      body: data["body"]
    )
  end

  # 入力中状態を通知
  def typing(data)
    room = Room.find(params[:room_id])
    RoomChannel.broadcast_to(room, {
      type: "typing",
      username: data["username"]
    })
  end
end
