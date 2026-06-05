import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  FiSend, FiSearch, FiMessageCircle,
  FiUser, FiArrowLeft
} from 'react-icons/fi';
import { FaHome } from 'react-icons/fa';

const Chat = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [searchConv, setSearchConv] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (socket && activeConversation) {
      socket.emit('joinConversation', activeConversation._id);

      socket.on('newMessage', (message) => {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      });

      socket.on('userTyping', (data) => {
        setIsTyping(true);
      });

      socket.on('userStopTyping', () => {
        setIsTyping(false);
      });

      return () => {
        socket.off('newMessage');
        socket.off('userTyping');
        socket.off('userStopTyping');
      };
    }
  }, [socket, activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/chat/conversations');
      setConversations(data.conversations);
    } catch (err) {
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const openConversation = async (conversation) => {
    try {
      setActiveConversation(conversation);
      const { data } = await API.get(`/chat/conversations/${conversation._id}/messages`);
      setMessages(data.messages);
    } catch (err) {
      toast.error('Failed to load messages');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      const { data } = await API.post(
        `/chat/conversations/${activeConversation._id}/messages`,
        { text: newMessage }
      );

      setMessages(prev => [...prev, data.message]);
      setNewMessage('');
      scrollToBottom();

      // Emit via socket
      if (socket) {
        socket.emit('sendMessage', {
          conversationId: activeConversation._id,
          message: data.message
        });
        socket.emit('stopTyping', {
          conversationId: activeConversation._id,
          userId: user.id
        });
      }

      // Update conversation last message
      setConversations(prev => prev.map(c =>
        c._id === activeConversation._id
          ? { ...c, lastMessage: newMessage, lastMessageAt: new Date() }
          : c
      ));
    } catch (err) {
      toast.error('Failed to send message');
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (socket && activeConversation) {
      socket.emit('typing', {
        conversationId: activeConversation._id,
        userId: user.id,
        name: user.name
      });

      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stopTyping', {
          conversationId: activeConversation._id,
          userId: user.id
        });
      }, 1500);
    }
  };

  const getOtherParticipant = (conversation) => {
    return conversation.participants?.find(p => p._id !== user.id);
  };

  const filteredConversations = conversations.filter(c => {
    const other = getOtherParticipant(c);
    return other?.name?.toLowerCase().includes(searchConv.toLowerCase()) ||
      c.listing?.title?.toLowerCase().includes(searchConv.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <FiMessageCircle className="text-indigo-600" /> Messages
        </h1>

        <div className="bg-white rounded-2xl shadow-sm overflow-hidden flex" style={{ height: '70vh' }}>

          {/* Conversations List */}
          <div className={`w-full md:w-80 border-r border-gray-100 flex flex-col ${activeConversation ? 'hidden md:flex' : 'flex'}`}>

            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2">
                <FiSearch className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  value={searchConv}
                  onChange={e => setSearchConv(e.target.value)}
                  className="w-full outline-none bg-transparent text-sm text-gray-700"
                />
              </div>
            </div>

            {/* Conversation List */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <FiMessageCircle className="text-gray-300 text-5xl mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">No conversations yet!</p>
                  <p className="text-gray-300 text-xs mt-1">Start a chat from a listing page</p>
                </div>
              ) : (
                filteredConversations.map(conv => {
                  const other = getOtherParticipant(conv);
                  const isActive = activeConversation?._id === conv._id;
                  return (
                    <div
                      key={conv._id}
                      onClick={() => openConversation(conv)}
                      className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition border-b border-gray-50 ${
                        isActive ? 'bg-indigo-50 border-r-2 border-r-indigo-600' : ''
                      }`}
                    >
                      {/* Avatar */}
                      <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-indigo-600 font-bold text-lg">
                          {other?.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-semibold text-gray-800 text-sm truncate">{other?.name}</p>
                          <span className="text-xs text-gray-400">
                            {conv.lastMessageAt && new Date(conv.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 truncate">
                          🏠 {conv.listing?.title}
                        </p>
                        {conv.lastMessage && (
                          <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage}</p>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Chat Window */}
          <div className={`flex-1 flex flex-col ${!activeConversation ? 'hidden md:flex' : 'flex'}`}>
            {!activeConversation ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <FiMessageCircle className="text-gray-300 text-6xl mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Select a conversation</p>
                  <p className="text-gray-300 text-sm">to start messaging</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-white">
                  <button
                    onClick={() => setActiveConversation(null)}
                    className="md:hidden text-gray-500 hover:text-gray-700"
                  >
                    <FiArrowLeft />
                  </button>
                  <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-bold">
                      {getOtherParticipant(activeConversation)?.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">
                      {getOtherParticipant(activeConversation)?.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      🏠 {activeConversation.listing?.title}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.map((msg, i) => {
                    const isMine = msg.sender?._id === user.id || msg.sender === user.id;
                    return (
                      <div
                        key={msg._id || i}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isMine && (
                          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center mr-2 flex-shrink-0 self-end">
                            <span className="text-indigo-600 font-bold text-xs">
                              {msg.sender?.name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className={`max-w-xs lg:max-w-md ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                            isMine
                              ? 'bg-indigo-600 text-white rounded-br-sm'
                              : 'bg-white text-gray-800 shadow-sm rounded-bl-sm'
                          }`}>
                            {msg.text}
                          </div>
                          <span className="text-xs text-gray-400 mt-1 px-1">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })}

                  {/* Typing indicator */}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white rounded-2xl px-4 py-3 shadow-sm">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 bg-white">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={newMessage}
                      onChange={handleTyping}
                      className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-indigo-500 transition"
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FiSend />
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chat;