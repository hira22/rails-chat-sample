class Room < ApplicationRecord
  has_many :messages, dependent: :destroy

  validates :name, presence: true, uniqueness: true

  # 最新メッセージ順に取得
  def recent_messages(limit = 50)
    messages.order(created_at: :desc).limit(limit).reverse
  end
end
