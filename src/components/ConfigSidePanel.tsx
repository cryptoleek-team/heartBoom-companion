import React from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun } from 'react-feather';
import ChatConfiguration from './ChatConfiguration';
import SpeechConfiguration from './SpeechConfiguration';
import AvatarConfiguration from './AvatarConfiguration';

interface ConfigSidePanelProps {
  chatConfig: any;
  setChatConfig: (config: any) => void;
  speechConfig: any;
  setSpeechConfig: (config: any) => void;
  avatarConfig: any;
  setAvatarConfig: (config: any) => void;
  toggleSidebar: () => void;
  isSidebarOpen: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  saveConfiguration: () => void;
}

const ConfigSidePanel: React.FC<ConfigSidePanelProps> = ({
  chatConfig,
  setChatConfig,
  speechConfig,
  setSpeechConfig,
  avatarConfig,
  setAvatarConfig,
  toggleSidebar,
  isSidebarOpen,
  darkMode,
  toggleDarkMode,
}) => {
  return (
    <div className={`h-full overflow-y-auto relative ${isSidebarOpen ? '' : 'w-12'}`}>
      {isSidebarOpen ? (
        <div className="p-4 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold dark:text-white">Configuration</h2>
            <div className="flex items-center">
              <button onClick={toggleDarkMode} className="tool-button dark-mode-toggle mr-2">
              {darkMode ? <Sun size={24} className="text-white" /> : <Moon size={24} className="dark:text-white" />}
              </button>
              <button
                onClick={toggleSidebar}
                className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                <ChevronLeft size={24} className="dark:text-white" />
              </button>
            </div>
          </div>
          <ChatConfiguration config={chatConfig} setConfig={setChatConfig} />
          <SpeechConfiguration config={speechConfig} setConfig={setSpeechConfig} />
          <AvatarConfiguration config={avatarConfig} setConfig={setAvatarConfig} />
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center space-y-4">
          <button onClick={toggleDarkMode} className="tool-button dark-mode-toggle">
            {darkMode ? <Sun size={24} className="text-white" /> : <Moon size={24} className="dark:text-white" />}
          </button>
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <ChevronRight size={24} className="dark:text-white" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ConfigSidePanel;