import React, { useRef } from 'react';
import { AppMode, StoredFile } from '../types';
import { LogoIcon } from './icons/LogoIcon';

interface SidebarProps {
  activeMode: AppMode;
  setActiveMode: (mode: AppMode) => void;
  files: StoredFile[];
  isAdmin: boolean;
  onAdminLogin: () => void;
  onAdminLogout: () => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: (id: string) => void;
  useWebSearch: boolean;
  setUseWebSearch: (enabled: boolean) => void;
  logoUrl: string | null;
  onLogoUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const NavButton: React.FC<{
    iconClass: string;
    label: AppMode;
    isActive: boolean;
    onClick: () => void;
}> = ({ iconClass, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center w-full text-left px-4 py-3 rounded-lg transition-colors duration-200 ${
            isActive
                ? 'bg-green-600/80 text-white shadow-lg'
                : 'text-gray-300 hover:bg-gray-700/50 hover:text-white'
        }`}
    >
        <i className={`w-6 text-center ${iconClass} mr-3`}></i>
        <span className="flex-1">{label}</span>
    </button>
);

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const { 
    activeMode, setActiveMode, files,
    isAdmin, onAdminLogin, onAdminLogout, onFileUpload, onRemoveFile,
    useWebSearch, setUseWebSearch, logoUrl, onLogoUpload
  } = props;
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);


  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogoUploadClick = () => {
    logoInputRef.current?.click();
  };

  return (
    <aside className="w-64 md:w-80 bg-gray-800/50 backdrop-blur-lg p-4 flex flex-col hidden sm:flex border-r border-gray-700">
      <div className="flex items-center mb-8 px-2">
        <LogoIcon src={logoUrl} className="h-10 w-10 mr-3" />
        <h1 className="text-xl font-bold text-white tracking-wider uppercase">
          Lịch Sử QK5
        </h1>
      </div>
      
      <nav className="flex-shrink-0 space-y-2">
        <NavButton iconClass="fa-solid fa-comments" label={AppMode.QA} isActive={activeMode === AppMode.QA} onClick={() => setActiveMode(AppMode.QA)} />
        <NavButton iconClass="fa-solid fa-file-lines" label={AppMode.SUMMARY} isActive={activeMode === AppMode.SUMMARY} onClick={() => setActiveMode(AppMode.SUMMARY)} />
        <NavButton iconClass="fa-solid fa-pen-nib" label={AppMode.WRITE} isActive={activeMode === AppMode.WRITE} onClick={() => setActiveMode(AppMode.WRITE)} />
        <NavButton iconClass="fa-solid fa-microphone-lines" label={AppMode.SPEECH} isActive={activeMode === AppMode.SPEECH} onClick={() => setActiveMode(AppMode.SPEECH)} />
      </nav>

      {isAdmin && (
        <div className="mt-8 flex-1 flex flex-col min-h-0">
          <h2 className="px-2 text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Kho Tư Liệu
          </h2>
          <div className="space-y-2 text-sm text-gray-300 bg-gray-700/30 p-3 rounded-lg flex-1 overflow-y-auto">
            {files.length > 0 ? files.map(file => (
              <div 
                  key={file.id} 
                  className={`flex items-center justify-between px-2 py-2 rounded-md`}
                >
                  <div className="flex items-center truncate">
                      <i className={`fa-solid fa-file-lines mr-3 text-gray-400`}></i>
                      <span className="truncate font-medium">{file.name}</span>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); onRemoveFile(file.id); }} className="ml-2 text-gray-400 hover:text-red-400 flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center">
                      <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
              </div>
            )) : (
              <div className="flex items-center px-1 py-1 text-gray-400 text-center h-full justify-center">
                  <p className="text-xs">
                      Chưa có tài liệu nào. Hãy tải lên.
                  </p>
              </div>
            )}
          </div>
        </div>
      )}
      
       <div className="mt-4 flex-shrink-0">
        <label htmlFor="web-search-toggle" className="flex items-center justify-between px-4 py-3 bg-gray-700/30 rounded-lg cursor-pointer">
          <span className="text-sm font-medium text-gray-300">Kết hợp Tìm kiếm Web</span>
          <div className="relative">
            <input id="web-search-toggle" type="checkbox" className="sr-only" checked={useWebSearch} onChange={(e) => setUseWebSearch(e.target.checked)} />
            <div className="block bg-gray-600 w-10 h-6 rounded-full"></div>
            <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${useWebSearch ? 'transform translate-x-4 bg-green-400' : ''}`}></div>
          </div>
        </label>
      </div>

      <div className="mt-auto pt-4 border-t border-gray-700/50 flex-shrink-0">
         <h2 className="px-2 text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
             Quản trị
         </h2>
         <div className="space-y-2">
            {isAdmin ? (
                <>
                    <input type="file" ref={fileInputRef} onChange={onFileUpload} multiple style={{ display: 'none' }} accept=".txt,.md,.pdf,.docx" />
                    <input type="file" ref={logoInputRef} onChange={onLogoUpload} style={{ display: 'none' }} accept="image/*" />

                    <button onClick={handleUploadClick} className="w-full flex items-center justify-center px-3 py-2 rounded-md text-sm font-semibold transition-colors bg-green-600 hover:bg-green-500 text-white">
                        <i className="fa-solid fa-upload mr-2"></i> Tải lên tài liệu
                    </button>
                     <button onClick={handleLogoUploadClick} className="w-full flex items-center justify-center px-3 py-2 rounded-md text-sm font-semibold transition-colors bg-gray-600 hover:bg-gray-500 text-white">
                        <i className="fa-solid fa-image mr-2"></i> Thay đổi Logo
                    </button>
                    <button onClick={onAdminLogout} className="w-full flex items-center justify-center px-3 py-2 rounded-md text-sm font-semibold transition-colors bg-red-600 hover:bg-red-500 text-white mt-4">
                       <i className="fa-solid fa-right-from-bracket mr-2"></i> Đăng xuất
                    </button>
                </>
            ) : (
                <button onClick={onAdminLogin} className="w-full flex items-center justify-center px-3 py-2 rounded-md text-sm font-semibold transition-colors bg-blue-600 hover:bg-blue-500 text-white">
                   <i className="fa-solid fa-user-shield mr-2"></i> Đăng nhập Admin
                </button>
            )}
         </div>
     </div>
    </aside>
  );
};
