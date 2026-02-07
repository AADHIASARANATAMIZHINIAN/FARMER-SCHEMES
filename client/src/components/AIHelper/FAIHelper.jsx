/**
 * FAIHelper Component
 * AI-powered chatbot assistant for farmers with ML-based responses
 * Features: Real-time chat, predictive memory, keyword-based responses
 * 
 * @component
 * @module components/AIHelper/FAIHelper
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageCircle, Send, X, Loader, AlertCircle, Minimize2, Maximize2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { APIService } from '../../services/apiService';
import './FAIHelper.css';

const FAIHelper = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! 👋 I\'m your AI farming assistant. I can help you with questions about crops, schemes, applications, and farming practices. How can I help you today?',
      timestamp: new Date(),
      confidence: 1.0,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [botMemory, setBotMemory] = useState({
    userProfile: {},
    previousQuestions: [],
    preferences: {},
  });
  const messagesEndRef = useRef(null);

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * Load bot's memory/context about the user
   */
  const loadBotMemory = useCallback(async () => {
    try {
      const response = await APIService.get('/api/ai/memory', {
        userId: user.uid,
      });
      if (response.success) {
        setBotMemory(response.data);
      }
    } catch (err) {
      console.error('[FAIHelper] Error loading bot memory:', err);
    }
  }, [user?.uid]);

  // Load initial bot context
  useEffect(() => {
    if (user && isOpen) {
      loadBotMemory();
    }
  }, [user, isOpen, loadBotMemory]);

  /**
   * Send message to AI bot
   */
  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    setError(null);

    // Add user message
    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      // Send to backend ML model
      const response = await APIService.post('/api/ai/chat', {
        userId: user.uid,
        message: inputValue,
        context: botMemory,
        conversationHistory: messages.slice(-10), // Last 10 messages for context
      });

      if (response.success) {
        const botMessage = {
          id: messages.length + 2,
          sender: 'bot',
          text: response.data.response,
          timestamp: new Date(),
          confidence: response.data.confidence || 0.8,
          keywords: response.data.keywords || [],
          suggestions: response.data.suggestions || [],
        };

        setMessages(prev => [...prev, botMessage]);

        // Update bot memory with new interaction
        if (response.data.updatedMemory) {
          setBotMemory(response.data.updatedMemory);
        }

        console.log('[FAIHelper] Bot response:', response.data);
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (err) {
      console.error('[FAIHelper] Error sending message:', err);
      setError('Sorry, I encountered an error. Please try again.');
      
      // Add error message from bot
      setMessages(prev => [...prev, {
        id: messages.length + 2,
        sender: 'bot',
        text: 'Sorry, I\'m having trouble processing your request. Please try again or contact support.',
        timestamp: new Date(),
        isError: true,
      }]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle suggestion click
   */
  const handleSuggestionClick = (suggestion) => {
    setInputValue(suggestion);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 z-40 flex items-center gap-2 group"
        title="Open AI Assistant"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="hidden group-hover:inline text-sm font-semibold max-w-xs">Ask AI Helper</span>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-8 right-8 bg-white rounded-lg shadow-2xl transition-all duration-200 z-40 flex flex-col ${
      isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'
    }`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white p-4 rounded-t-lg flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          <div>
            <h3 className="font-semibold">AI Farm Assistant</h3>
            <p className="text-xs text-primary-100">Powered by ML</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="hover:bg-primary-700 p-2 rounded transition-colors"
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => {
              setIsOpen(false);
              setIsMinimized(false);
            }}
            className="hover:bg-primary-700 p-2 rounded transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.sender === 'user'
                      ? 'bg-primary-600 text-white rounded-br-none'
                      : msg.isError
                      ? 'bg-red-100 text-red-800 rounded-bl-none border border-red-300'
                      : 'bg-white text-gray-900 rounded-bl-none border border-gray-200'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  {msg.confidence && msg.confidence < 0.8 && (
                    <p className="text-xs mt-1 opacity-75">
                      Confidence: {Math.round(msg.confidence * 100)}%
                    </p>
                  )}
                </div>
              </div>
            ))}
            
            {/* Suggestions */}
            {messages.length > 0 && messages[messages.length - 1].sender === 'bot' && 
             messages[messages.length - 1].suggestions && 
             messages[messages.length - 1].suggestions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs text-gray-600 font-semibold">Suggested questions:</p>
                <div className="space-y-1">
                  {messages[messages.length - 1].suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs bg-primary-50 hover:bg-primary-100 text-primary-700 px-3 py-1 rounded-full border border-primary-200 transition-colors w-full text-left"
                    >
                      → {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-900 px-4 py-2 rounded-lg rounded-bl-none border border-gray-200 flex items-center gap-2">
                  <Loader className="w-4 h-4 animate-spin text-primary-600" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error Display */}
          {error && (
            <div className="px-4 py-2 bg-red-50 border-t border-red-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="border-t border-gray-200 p-3 bg-white rounded-b-lg">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything about farming..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-600 text-sm"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white p-2 rounded-lg transition-colors"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default FAIHelper;
