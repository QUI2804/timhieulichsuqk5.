import React, { useState, useRef, useEffect } from 'react';
import { getPlaceholderText } from '../constants';
import { AppMode } from '../types';

interface InputBarProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  activeMode: AppMode;
}

export const InputBar: React.FC<InputBarProps> = ({ 
    onSendMessage, 
    isLoading, 
    activeMode, 
}) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const placeholder = getPlaceholderText(activeMode);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSendMessage(text);
      setText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className={`bg-gray-800 rounded-xl p-2 flex items-end border border-gray-700 focus-within:ring-2 focus-within:ring-green-500 transition-shadow`}>
          <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              rows={1}
              className="w-full bg-transparent p-2 resize-none focus:outline-none text-gray-100 placeholder-gray-500 max-h-48 self-center"
              disabled={isLoading}
          />
          <button
              type="submit"
              disabled={isLoading || !text.trim()}
              className="ml-2 w-10 h-10 flex-shrink-0 rounded-lg bg-green-600 hover:bg-green-500 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
              aria-label="Gửi"
              title="Gửi"
          >
              {isLoading ? (
                  <div className="w-5 h-5 border-2 border-gray-200 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                  <i className="fa-solid fa-paper-plane text-white"></i>
              )}
          </button>
        </form>
    </div>
  );
};