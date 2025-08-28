import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Trash2 } from 'react-feather';

interface ChatHistoryProps {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  clearChatHistory: () => void;
  isLoading: boolean;
  error: string | null;
  backgroundColor?: string;
}

const ChatHistory: React.FC<ChatHistoryProps> = ({ messages, clearChatHistory, isLoading, error, backgroundColor }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="bg-gray-100 dark:bg-gray-800 h-full flex flex-col" style={{ backgroundColor }}>
      <div className="relative flex-grow overflow-y-auto">
        <button
          onClick={clearChatHistory}
          className="sticky top-2 right-2 float-right p-2 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 z-10"
          title="Clear Chat History"
        >
          <Trash2 size={16} />
        </button>
        <div className="p-4 h-full overflow-y-auto">  {/* Set a fixed height here */}
          {messages.map((message, index) => (
            <div
              key={index}
              className={`mb-4 ${
                message.role === 'user' ? 'text-right' : 'text-left'
              }`}
            >
              <div
                className={`inline-block p-3 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-800 dark:bg-gray-700 dark:text-white'
                }`}
              >
                <ReactMarkdown className="markdown-content">
                  {message.content}
                </ReactMarkdown>
              </div>
              <div
                className={`text-xs mt-1 ${
                  message.role === 'user' ? 'text-gray-600 dark:text-gray-400' : 'text-gray-500 dark:text-gray-300'
                }`}
              >
                {message.role === 'user' ? 'You' : 'Assistant'}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
      {isLoading && <div className="p-4 text-center">Loading...</div>}
      {error && <div className="p-4 text-center text-red-500">Error: {error}</div>}
    </div>
  );
};

export default ChatHistory;
