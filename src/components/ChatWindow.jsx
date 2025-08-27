import { useState, useRef, useEffect } from 'react';
import { FiSend } from 'react-icons/fi';

// A simple component for displaying a single message
const Message = ({ text, sender }) => {
  const isUser = sender === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`rounded-lg px-4 py-2 max-w-sm ${
          // Using slate for a subtler dark mode message bubble
          isUser
            ? 'bg-blue-500 text-white'
            : 'bg-gray-200 text-gray-800 dark:bg-slate-700 dark:text-gray-300'
        }`}
      >
        {text}
      </div>
    </div>
  );
};


const ChatWindow = ({ onSendMessage, messages, isLoading, docStatus }) => {
  console.log("3. ChatWindow received docStatus prop:", docStatus);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const isChatDisabled = docStatus !== 'ready';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };


  return (
    // Using slate for the main chat window background
    <div className="flex flex-col h-full bg-white dark:bg-slate-800 rounded-lg shadow-md">
      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg, index) => (
          <Message key={index} text={msg.text} sender={msg.sender} />
        ))}
        {isLoading && <Message text="..." sender="bot" />}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-slate-700 flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyUp={handleKeyPress}
          onKeyDown={handleKeyPress}
          placeholder={isChatDisabled ? "Please wait for the document to be processed..." : "Ask a question about the PDF..."}
          disabled={isChatDisabled || isLoading}
          className="flex-1 px-4 py-2 border ... disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          className="ml-4 p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-400"
          disabled={isLoading || !input.trim()}
        >
          <FiSend className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;