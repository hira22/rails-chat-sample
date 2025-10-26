class Message < ApplicationRecord
  belongs_to :room

  validates :username, presence: true
  validates :body, presence: true

  # Turbo Streamsでブロードキャストするためのコールバック
  after_create_commit { broadcast_message }

  private

  def broadcast_message
    broadcast_append_to "room_#{room.id}_messages",
                        target: "messages",
                        partial: "messages/message",
                        locals: { message: self }
  end
end
