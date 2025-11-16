
import React, { useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { Message } from './Message';
import { BotIcon } from './icons/BotIcon';

interface ChatWindowProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto w-full">
      {messages.map((msg, index) => (
        <Message key={index} role={msg.role} content={msg.content} />
      ))}
      {isLoading && (
        <div className="flex items-start space-x-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-800 flex items-center justify-center">
            <BotIcon className="w-5 h-5 text-green-300" />
          </div>
          <div className="flex items-center space-x-1 mt-2">
              <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></span>
          </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};
