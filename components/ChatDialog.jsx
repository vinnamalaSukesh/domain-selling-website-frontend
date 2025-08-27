'use client'

import { useState, useEffect, useRef } from 'react'
import { X, Send, User } from 'lucide-react'

function ChatDialog({ isOpen, onClose, lead, currentUser, onSendMessage }) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [isOpen, lead?.chats])

  if (!isOpen) return null

  const handleSend = async () => {
    if (!message.trim() || sending) return

    setSending(true)
    try {
      await onSendMessage(lead.id, message)
      setMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const domainName = typeof lead?.domainId === 'object' 
    ? lead.domainId?.name || lead.domainId?.id 
    : lead?.domainId || 'N/A'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm" onClick={onClose}/>

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Chat - {domainName}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Lead Type: <span className="font-medium">{lead?.type}</span> • 
              Status: <span className="font-medium">{lead?.status}</span>
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {lead?.chats && lead.chats.length > 0 ? (
            lead.chats.map((chat, index) => {
              const isMyMessage = chat.userId === currentUser?.id || 
                                 (typeof chat.userId === 'object' && chat.userId?.id === currentUser?.id)
              
              return (
                <div key={index} className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${isMyMessage ? 'order-2' : 'order-1'}`}>
                    <div className={`flex items-start gap-2 ${isMyMessage ? 'flex-row' : 'flex-row-reverse'}`}>
                      <div className={`p-2 rounded-full ${isMyMessage ? 'bg-blue-100' : 'bg-gray-100'}`}>
                        <User className="w-4 h-4 text-gray-600" />
                      </div>
                      <div>
                        <div className={`rounded-2xl px-4 py-2 ${isMyMessage ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-900'}`}>
                          <p className="text-sm whitespace-pre-wrap break-words">{chat.message}</p>
                        </div>
                        <p className={`text-xs text-gray-500 mt-1 ${isMyMessage ? 'text-left' : 'text-right'}`}>
                          {chat.timestamp ? new Date(chat.timestamp).toLocaleString() : 'Just now'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No messages yet. Start the conversation!</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={sending}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            />
            <button
              onClick={handleSend}
              disabled={!message.trim() || sending}
              className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatDialog