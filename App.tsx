
import React, { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { InputBar } from './components/InputBar';
import { AppMode, ChatMessage, StoredFile } from './types';
import { getIntroMessage } from './constants';
import { generateResponse } from './services/geminiService';
import { parseFiles } from './services/fileParser';
import { AdminLoginModal } from './components/AdminLoginModal';

const ADMIN_PASSWORD = '0986207759';

export default function App(): React.ReactElement {
  const [activeMode, setActiveMode] = useState<AppMode>(AppMode.QA);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // New state management for local files and admin
  const [storedFiles, setStoredFiles] = useState<StoredFile[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [useWebSearch, setUseWebSearch] = useState<boolean>(false);
  const [showAdminLogin, setShowAdminLogin] = useState<boolean>(false);
  
  // State for logo
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  
  // Load files and logo from localStorage on initial render
  useEffect(() => {
    try {
      const savedFiles = localStorage.getItem('storedFiles');
      if (savedFiles) {
        setStoredFiles(JSON.parse(savedFiles));
      }
      const savedLogo = localStorage.getItem('appLogo');
      if (savedLogo) {
        setLogoUrl(savedLogo);
      }
    } catch (e) {
      console.error("Failed to load data from local storage", e);
    }
  }, []);

  // Update localStorage when storedFiles change
  useEffect(() => {
    try {
      localStorage.setItem('storedFiles', JSON.stringify(storedFiles));
    } catch (e) {
      console.error("Failed to save files to local storage", e);
    }
  }, [storedFiles]);
  
  // Update localStorage when logoUrl changes
  useEffect(() => {
    try {
      if (logoUrl) {
        localStorage.setItem('appLogo', logoUrl);
      }
    } catch (e) {
      console.error("Failed to save logo to local storage", e);
    }
  }, [logoUrl]);
  
  useEffect(() => {
    setMessages([{ role: 'model', content: getIntroMessage(activeMode) }]);
    setError(null);
  }, [activeMode]);
  
  const handleAdminLoginAttempt = (password: string) => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowAdminLogin(false); // Close modal on success
      alert('Đăng nhập Admin thành công!');
    } else {
      alert('Mật khẩu không chính xác.');
    }
  };
  
  const handleAdminLogout = () => {
    setIsAdmin(false);
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLogoUrl(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setIsLoading(true);
    setError(null);
    try {
      const newFiles = await parseFiles(files);
      setStoredFiles(prevFiles => [...prevFiles, ...newFiles]);
      if(newFiles.length < files.length) {
        setError(`Đã tải lên thành công ${newFiles.length}/${files.length} file. Một số file không được hỗ trợ hoặc đã bị lỗi.`);
      }
    } catch (err) {
      console.error("Error parsing files:", err);
      setError("Đã xảy ra lỗi khi xử lý một hoặc nhiều file.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRemoveFile = (fileId: string) => {
    setStoredFiles(prevFiles => prevFiles.filter(f => f.id !== fileId));
  };

  const handleSendMessage = useCallback(async (inputText: string): Promise<void> => {
    if (!inputText.trim() || isLoading) return;

    setError(null);
    setIsLoading(true);
    const newUserMessage: ChatMessage = { role: 'user', content: inputText };
    setMessages(prevMessages => [...prevMessages, newUserMessage]);
    
    if (storedFiles.length === 0 && !useWebSearch) {
        const errorMsg = "Kho tư liệu đang trống. Vui lòng đăng nhập Admin và tải lên tài liệu, hoặc bật chức năng tìm kiếm web.";
        setError(errorMsg);
        setIsLoading(false);
        setMessages(prev => [...prev, {role: 'model', content: errorMsg}]);
        return;
    }

    const fullContext = storedFiles.length > 0
      ? storedFiles.map(f => `--- Bắt đầu tài liệu: ${f.name} ---\n\n${f.content}\n\n--- Kết thúc tài liệu: ${f.name} ---`).join('\n\n')
      : null;


    try {
      const { text, sources } = await generateResponse(inputText, activeMode, fullContext, useWebSearch);
      const newModelMessage: ChatMessage = { role: 'model', content: text, sources: sources || undefined };
      setMessages(prevMessages => [...prevMessages, newModelMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.';
      setError(errorMessage);
      const newErrorMessage: ChatMessage = { role: 'model', content: `Lỗi: ${errorMessage}` };
      setMessages(prevMessages => [...prevMessages, newErrorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, activeMode, storedFiles, useWebSearch]);

  return (
    <div className="flex h-screen font-sans bg-gray-900 text-gray-100">
      <Sidebar 
        activeMode={activeMode} 
        setActiveMode={setActiveMode}
        files={storedFiles}
        isAdmin={isAdmin}
        onAdminLogin={() => setShowAdminLogin(true)}
        onAdminLogout={handleAdminLogout}
        onFileUpload={handleFileUpload}
        onRemoveFile={handleRemoveFile}
        useWebSearch={useWebSearch}
        setUseWebSearch={setUseWebSearch}
        logoUrl={logoUrl}
        onLogoUpload={handleLogoUpload}
      />
      <main className="flex-1 flex flex-col h-screen">
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <ChatWindow messages={messages} isLoading={isLoading} />
        </div>
        <div className="p-4 md:p-6 border-t border-gray-700 bg-gray-900/80 backdrop-blur-sm">
          {error && <p className="text-red-400 text-center text-sm mb-2">{error}</p>}
          <InputBar 
            onSendMessage={handleSendMessage} 
            isLoading={isLoading} 
            activeMode={activeMode}
            />
        </div>
      </main>
      <AdminLoginModal 
        isOpen={showAdminLogin}
        onClose={() => setShowAdminLogin(false)}
        onSubmit={handleAdminLoginAttempt}
      />
    </div>
  );
}
