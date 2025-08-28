// App.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import AppConfig from './config';
import ConfigSidePanel from './components/ConfigSidePanel';
import TalkingAvatar from './components/TalkingAvatar';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useChat } from './hooks/useChat';
import { MoreVertical } from 'react-feather';
import MicButton from './components/MicButton';
import ChatHistory from './components/ChatHistory';
import { saveAs } from 'file-saver';
import { useAvatarSession } from './hooks/useAvatarSession';

const ConfigurableAvatar: React.FC = () => {
  const [isMicOpen, setIsMicOpen] = useState(false);

  const [avatarConfig, setAvatarConfig] = useState({
    character: 'Lisa',
    style: 'casual-sitting',
    customAvatar: false,
    backgroundImageUrl: '',
    transparentBackground: false,
    videoCrop: false,
    autoReconnect: false,
    useLocalVideoForIdle: false,
  });

  const [speechConfig, setSpeechConfig] = useState({
    sttLocales: '',
    ttsVoice: 'zh-CN-XiaoyuMultilingualNeural',
    customVoiceDeploymentId: '',
    personalVoiceSpeakerProfileId: '',
    continuousConversation: false
  });

  const [chatConfig, setChatConfig] = useState({
    azureOpenAIDeploymentName: '',
    systemPrompt: '',
    enableOnYourData: false,
    cognitiveSearchIndexName: '',
    brainId: '',
    chatId: ''
  });


  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(25); // Initial width in percentage
  const [isDragging, setIsDragging] = useState(false);
  const splitterRef = useRef<HTMLDivElement>(null);
  const [chatWidth, setChatWidth] = useState(30); // Initial chat width in percentage
  const [isMainDragging, setIsMainDragging] = useState(false);
  const mainSplitterRef = useRef<HTMLDivElement>(null);
  const { speechRecognizer, backgroundRecognizer, keywordRecognizedSubject } = useSpeechRecognition(speechConfig.sttLocales);
  const isSpeechRecognizerReady = speechRecognizer && typeof speechRecognizer.recognizeOnceAsync === 'function';
  const { sendMessage, isLoading, error } = useChat(
    chatConfig.azureOpenAIDeploymentName,
    chatConfig.systemPrompt,
    chatConfig.brainId,
    chatConfig.chatId    
  );

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const lastMessageRef = useRef<string | null>(null);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const {
    sessionClientId,
    peerConnection,
    sessionActive,
    isSpeaking,
    lastSpeakTime,
    initClientId,
    connectAvatar,
    stopSession,
    setIsSpeaking,
    setLastSpeakTime
  } = useAvatarSession(avatarConfig, chatConfig, speechConfig);

  const saveConfiguration = useCallback(() => {
    const config = {
      avatarConfig,
      speechConfig,
      chatConfig,
      darkMode,
      sidebarWidth,
      chatWidth
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    saveAs(blob, 'avatar-config.json');
  }, [avatarConfig, speechConfig, chatConfig, darkMode, sidebarWidth, chatWidth]);

  const startSession = useCallback(async () => {
    try {
      // saveConfiguration();
      let currentSessionClientId = sessionClientId;
      if (!currentSessionClientId) {
        currentSessionClientId = await initClientId();
      }
      if (!currentSessionClientId) {
        throw new Error("Failed to initialize client ID");
      }

      // Generate a chatId only if a brainId is selected
      if (chatConfig.brainId) {
        try {
          const response = await fetch(`${AppConfig.apiBaseUrl}/api/createChat`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              name: 'New Chat'
            }),
          });

          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }

          const data = await response.json();
          setChatConfig(prevConfig => ({
            ...prevConfig,
            chatId: data.chat_id
          }));
        } catch (error) {
          console.error('Failed to create new chat:', error);
          // Handle the error appropriately, e.g., show an error message to the user
        }
      }


      await connectAvatar(currentSessionClientId);
    } catch (error) {
      console.error("Error starting session:", error);
    }
  }, [sessionClientId, initClientId, connectAvatar, saveConfiguration]);

  const handleLocalVideo = () => {
    if (lastSpeakTime && avatarConfig.useLocalVideoForIdle) {
      const currentTime = new Date();
      if (currentTime.getTime() - lastSpeakTime.getTime() > 15000 && sessionActive && !isSpeaking) {
        // Implement logic to switch to local video
        stopSession();
        // You might need to update the UI to show local video here
      }
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    const newWidth = (e.clientX / window.innerWidth) * 100;
    setSidebarWidth(Math.min(Math.max(newWidth, 10), 90));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMainMouseMove = useCallback((e: MouseEvent) => {
    if (!isMainDragging) return;
    const containerWidth = window.innerWidth - (isSidebarOpen ? sidebarWidth / 100 * window.innerWidth : 0);
    const newWidth = ((e.clientX - (isSidebarOpen ? sidebarWidth / 100 * window.innerWidth : 0)) / containerWidth) * 100;
    setChatWidth(100 - Math.min(Math.max(newWidth, 10), 90));
  }, [isMainDragging, isSidebarOpen, sidebarWidth]);

  const handleMainMouseUp = useCallback(() => {
    setIsMainDragging(false);
  }, []);

  const handleMainMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsMainDragging(true);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    } else {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (isMainDragging) {
      document.addEventListener('mousemove', handleMainMouseMove);
      document.addEventListener('mouseup', handleMainMouseUp);
    } else {
      document.removeEventListener('mousemove', handleMainMouseMove);
      document.removeEventListener('mouseup', handleMainMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMainMouseMove);
      document.removeEventListener('mouseup', handleMainMouseUp);
    };
  }, [isMainDragging, handleMainMouseMove, handleMainMouseUp]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (sessionActive) {
        handleLocalVideo();
      }
    }, 60000); // Check every 5 seconds

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousemove', handleMainMouseMove);
      document.removeEventListener('mouseup', handleMainMouseUp);
    };
  }, [sessionActive, sessionClientId, avatarConfig.useLocalVideoForIdle, isDragging, isMainDragging]);

  const handleRecognizedSpeech = useCallback((text: string) => {
    // Check if this message is different from the last one    
    if (lastMessageRef.current !== text) {
      setMessages(prev => [...prev, { role: 'user', content: text }]);
      lastMessageRef.current = text;
  
      sendMessage(
        text,
        sessionClientId!,
        (chunk) => {
          setMessages(prev => {
            console.log("chunk", chunk)
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            // console.log(lastMessage.content)
            if (lastMessage && lastMessage.role === 'assistant') {
              // Check if the chunk is not already at the end of the last message
              if (!lastMessage.content.endsWith(chunk)) {
                lastMessage.content += chunk;
              }
            } else {
              newMessages.push({ role: 'assistant', content: chunk });
            }
            return newMessages;
          });
        }
      );
    }
  }, [sessionClientId, sendMessage]);

  const clearChatHistory = async () => {
    try {
      // Call the clearHistory endpoint
      await fetch(`${AppConfig.apiBaseUrl}/api/chat/clearHistory`, {
        method: 'POST',
        headers: {
          'ClientId': sessionClientId ?? '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          systemPrompt: chatConfig.systemPrompt,
        })
      });

      // Clear the local messages state
      setMessages([]);
      lastMessageRef.current = null;
    } catch (error) {
      console.error('Failed to clear chat history:', error);
      // Optionally, show an error message to the user
    }
  };

  useEffect(() => {
    if (backgroundRecognizer) {
      backgroundRecognizer.startContinuousRecognitionAsync();
    }
    return () => {
      if (backgroundRecognizer) {
        backgroundRecognizer.stopContinuousRecognitionAsync();
      }
    };
  }, [backgroundRecognizer]);

  useEffect(() => {
    const subscription = keywordRecognizedSubject.subscribe((keywordObj) => {
      if (keywordObj.type === 'start_talking') {
        setIsMicOpen(true);
        console.log(`Started talking with phrase: ${keywordObj.phrase}`);
      } else if (keywordObj.type === 'stop_talking') {
        setIsMicOpen(false);
        console.log(`Stopped talking with phrase: ${keywordObj.phrase}`);
      }
    });
  
    return () => subscription.unsubscribe();
  }, [keywordRecognizedSubject]);

  return (
    <div className={`flex h-screen ${darkMode ? 'dark' : ''}`}>
      <div 
        className={`relative bg-white dark:bg-gray-800 ${isDragging ? '' : 'transition-all duration-300 ease-in-out'}`}
        style={{ width: `${isSidebarOpen ? sidebarWidth : 3}%` }}
      >
        <ConfigSidePanel
          chatConfig={chatConfig}
          setChatConfig={setChatConfig}
          speechConfig={speechConfig}
          setSpeechConfig={setSpeechConfig}
          avatarConfig={avatarConfig}
          setAvatarConfig={setAvatarConfig}
          toggleSidebar={toggleSidebar}
          isSidebarOpen={isSidebarOpen}          
          toggleDarkMode={toggleDarkMode}
          darkMode={darkMode}           
          saveConfiguration={saveConfiguration}
        />
      </div>
      
      <div 
        ref={splitterRef}
        className="w-1 bg-gray-200 dark:bg-gray-700 cursor-col-resize flex items-center justify-center"
        onMouseDown={handleMouseDown}
      >
        <MoreVertical size={20} className="text-gray-400 dark:text-gray-600" />
      </div>

      <div 
        className={`flex flex-grow relative bg-gray-100 dark:bg-gray-900 ${isDragging ? '' : 'transition-all duration-300 ease-in-out'}`}
        style={{ width: `${isSidebarOpen ? 100 - sidebarWidth : 100}%` }}
      >
        <div className="flex-grow p-4" style={{ width: `${100 - chatWidth}%` }}>
          {sessionActive ? (
            <TalkingAvatar 
              peerConnection={peerConnection}
              isSpeaking={isSpeaking}
              setIsSpeaking={setIsSpeaking}
              lastSpeakTime={lastSpeakTime}
              setLastSpeakTime={setLastSpeakTime}
              avatarConfig={avatarConfig}
              speechConfig={speechConfig}
              chatConfig={chatConfig}
            />
          ) : (
            <button 
              onClick={startSession} 
              disabled={sessionActive}
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
            >
              Start Session
            </button>
          )}
          {sessionActive && (
            <button onClick={stopSession} className="bg-red-500 text-white px-4 py-2 rounded ml-2">
              Stop Session
            </button>
          )}
          {isSpeechRecognizerReady ? (
            <MicButton 
              speechRecognizer={speechRecognizer}
              onRecognizedSpeech={handleRecognizedSpeech}
              continuousConversation={speechConfig.continuousConversation}
              isOpen={isMicOpen}
              setIsOpen={setIsMicOpen}
              isBackgroundListening={!!backgroundRecognizer}
            />
          ) : (
            <div>Speech recognizer is not ready</div>
          )}
        </div>

        <div 
          ref={mainSplitterRef}
          className="w-1 bg-gray-200 dark:bg-gray-700 cursor-col-resize flex items-center justify-center"
          onMouseDown={handleMainMouseDown}
        >
          <MoreVertical size={20} className="text-gray-400 dark:text-gray-600" />
        </div>

        <div className="border-l border-gray-200 dark:border-gray-700" style={{ width: `${chatWidth}%` }}>
          <ChatHistory
            messages={messages}
            clearChatHistory={clearChatHistory}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>      
    </div>
  );
};

export default ConfigurableAvatar;