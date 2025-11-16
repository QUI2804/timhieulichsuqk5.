import React from 'react';
import { ChatMessage } from '../types';
import { UserIcon } from './icons/UserIcon';
import { BotIcon } from './icons/BotIcon';

export const Message: React.FC<ChatMessage> = ({ role, content, sources }) => {
  const isModel = role === 'model';

  return (
    <div className={`flex items-start space-x-4 ${isModel ? '' : 'flex-row-reverse space-x-reverse'}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isModel ? 'bg-green-800' : 'bg-blue-800'}`}>
        {isModel ? <BotIcon className="w-5 h-5 text-green-300" /> : <UserIcon className="w-5 h-5 text-blue-300" />}
      </div>
      <div className={`p-4 rounded-xl max-w-lg w-full ${isModel ? 'bg-gray-800 rounded-tl-none' : 'bg-blue-600/50 text-white rounded-tr-none'}`}>
        <p className="text-base whitespace-pre-wrap">{content}</p>
        {sources && sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-700">
            <h4 className="text-xs font-semibold text-gray-400 uppercase mb-2">Nguồn tham khảo:</h4>
            <ul className="space-y-2">
              {sources.map((source, index) => (
                <li key={index} className="text-sm">
                  <a 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="flex items-start text-blue-300 hover:text-blue-200 hover:underline transition-colors"
                  >
                    <i className="fa-solid fa-link text-xs mr-2 mt-1 flex-shrink-0"></i>
                    <span className="truncate">{source.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};