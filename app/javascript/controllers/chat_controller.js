import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

// Connects to data-controller="chat"
export default class extends Controller {
  static targets = ["messages", "input", "username"]
  static values = { roomId: Number }

  connect() {
    this.scrollToBottom()

    // ユーザー名をlocalStorageから取得または生成
    if (!localStorage.getItem("chat_username")) {
      localStorage.setItem("chat_username", `ゲスト${Math.floor(Math.random() * 1000)}`)
    }
    if (this.hasUsernameTarget) {
      this.usernameTarget.value = localStorage.getItem("chat_username")
    }

    // ActionCable接続を確立
    this.createSubscription()
  }

  disconnect() {
    // コントローラーが破棄される時にWebSocket接続をクリーンアップ
    if (this.subscription) {
      this.subscription.unsubscribe()
    }
  }

  createSubscription() {
    const roomId = this.element.dataset.roomId

    this.subscription = consumer.subscriptions.create(
      { channel: "RoomChannel", room_id: roomId },
      {
        connected() {
          console.log("Connected to room " + roomId)
        },

        disconnected() {
          console.log("Disconnected from room")
        },

        received(data) {
          // 入力中表示の処理
          if (data.type === "typing") {
            this.showTypingIndicator(data.username)
          }
        },

        // メッセージ送信
        speak(username, body) {
          this.perform("speak", { username: username, body: body })
        },

        // 入力中通知
        notifyTyping(username) {
          this.perform("typing", { username: username })
        },

        // 入力中インジケーター表示
        showTypingIndicator(username) {
          const typingDiv = document.getElementById("typing-indicator")
          if (typingDiv) {
            typingDiv.textContent = `${username}が入力中...`
            typingDiv.style.display = "block"

            // 3秒後に非表示
            setTimeout(() => {
              typingDiv.style.display = "none"
            }, 3000)
          }
        }
      }
    )
  }

  // メッセージ送信
  submit(event) {
    event.preventDefault()

    const username = this.usernameTarget.value.trim()
    const body = this.inputTarget.value.trim()

    if (!username || !body) return

    // ユーザー名を保存
    localStorage.setItem("chat_username", username)

    // WebSocketでメッセージ送信
    if (this.subscription) {
      this.subscription.speak(username, body)
    }

    // 入力欄をクリア
    this.inputTarget.value = ""
  }

  // 入力中の通知
  typing() {
    const username = this.usernameTarget.value.trim()
    if (username && this.subscription) {
      this.subscription.notifyTyping(username)
    }
  }

  // 新しいメッセージが追加されたら自動スクロール
  messagesTargetConnected() {
    this.scrollToBottom()
  }

  scrollToBottom() {
    if (this.hasMessagesTarget) {
      this.messagesTarget.scrollTop = this.messagesTarget.scrollHeight
    }
  }
}
