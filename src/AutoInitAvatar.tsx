import React, { useEffect, useState, useRef, useCallback } from 'react';
import TalkingAvatar from './components/TalkingAvatar';
import { useChat } from './hooks/useChat';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useAvatarSession } from './hooks/useAvatarSession';
import MicButton from './components/MicButton';
import ChatHistory from './components/ChatHistory';
import config from './avatar-config.json';
import AppConfig from './config';


const AutoInitAvatar: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string }>>([]);
  const initRef = useRef(false);
  const [isMicOpen, setIsMicOpen] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isBackgroundListening, setIsBackgroundListening] = useState(false);

  const {
    sessionClientId,
    peerConnection,    
    isSpeaking,
    lastSpeakTime,
    initClientId,
    connectAvatar,
    setIsSpeaking,
    setLastSpeakTime,
    stopSession
  } = useAvatarSession(config.avatarConfig, config.chatConfig, config.speechConfig);
  
  const { speechRecognizer, backgroundRecognizer, keywordRecognizedSubject } = useSpeechRecognition(config.speechConfig.sttLocales);
  const { sendMessage, isLoading, error } = useChat(
    config.chatConfig.azureOpenAIDeploymentName,
    config.chatConfig.systemPrompt,
    config.chatConfig.brainId,
    config.chatConfig.chatId
  );

  const initSession = useCallback(async () => {
    if (!initRef.current) {
      initRef.current = true;
      setIsConnecting(true);
      setConnectionError(null);
      try {
        const clientId = await initClientId();

        // Generate a chatId if a brainId is selected
        if (config.chatConfig.brainId) {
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
            // Update the config with the new chatId
            config.chatConfig.chatId = data.chat_id;
          } catch (error) {
            console.error('Failed to create new chat:', error);
            // You might want to handle this error, e.g., show a notification to the user
          }
        }

        await connectAvatar(clientId);
        setSessionActive(true);

        // Start background recognition after user interaction
        if (backgroundRecognizer) {
          backgroundRecognizer.startContinuousRecognitionAsync(
            () => {
              console.log('Background recognition started');
              setIsBackgroundListening(true);
            },
            (error) => {
              console.error('Error starting background recognition:', error);
              setIsBackgroundListening(false);
            }
          );
        }
      } catch (error) {
        console.error('Failed to initialize session:', error);
        setConnectionError('Failed to connect to avatar service. Please try again.');
      } finally {
        setIsConnecting(false);
      }
    }
  }, [initClientId, connectAvatar, backgroundRecognizer]);

  useEffect(() => {
    return () => {
      if (backgroundRecognizer) {
        backgroundRecognizer.stopContinuousRecognitionAsync(
          () => console.log('Background recognition stopped'),
          (error) => console.error('Error stopping background recognition:', error)
        );
      }
    };
  }, [backgroundRecognizer]);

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

  useEffect(() => {
    // Add event listeners for Ctrl + S + S and Ctrl + M + M
    let sKeyPressCount = 0;
    let mKeyPressCount = 0;
    let ctrlKeyPressed = false;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey) {
        ctrlKeyPressed = true;
      }
      if (ctrlKeyPressed) {
        if (event.key.toLowerCase() === 's') {
          event.preventDefault();
          sKeyPressCount++;
          if (sKeyPressCount === 2) {
            stopSession();
            console.log('Avatar session stopped');
            sKeyPressCount = 0;
          }
          setTimeout(() => { sKeyPressCount = 0; }, 500);
        } else if (event.key.toLowerCase() === 'm') {
          event.preventDefault();
          mKeyPressCount++;
          if (mKeyPressCount === 2) {
            setIsMicOpen(prev => !prev);
            console.log(`Microphone ${isMicOpen ? 'closed' : 'opened'}`);
            mKeyPressCount = 0;
          }
          setTimeout(() => { mKeyPressCount = 0; }, 500);
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!event.ctrlKey) {
        ctrlKeyPressed = false;
        sKeyPressCount = 0;
        mKeyPressCount = 0;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keyup', handleKeyUp);

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('keyup', handleKeyUp);
    };
  }, [initClientId, connectAvatar, stopSession]);

  const handleRecognizedSpeech = (text: string) => {
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    sendMessage(
      text,
      sessionClientId!,
      (chunk) => {
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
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
  };

  const clearChatHistory = async () => {
    try {
      await fetch(`${AppConfig.apiBaseUrl}/api/chat/clearHistory`, {
        method: 'POST',
        headers: {
          'ClientId': sessionClientId ?? '',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          systemPrompt: config.chatConfig.systemPrompt,
        })
      });
      setMessages([]);
    } catch (error) {
      console.error('Failed to clear chat history:', error);
    }
  };

  return (
    <div className="h-screen auto-init-avatar" style={{ backgroundColor: 'transparent' }}>      
      <div className="relative h-full avatar-container">
        {isConnecting ? (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 connection-status">
            Connecting to avatar...
          </div>
        ) : connectionError ? (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 connection-status text-red-500">
            {connectionError}
          </div>
        ) : sessionActive ? (
          <TalkingAvatar 
            peerConnection={peerConnection}
            isSpeaking={isSpeaking}
            setIsSpeaking={setIsSpeaking}
            lastSpeakTime={lastSpeakTime}
            setLastSpeakTime={setLastSpeakTime}
            avatarConfig={config.avatarConfig}
            speechConfig={config.speechConfig}
            chatConfig={config.chatConfig}
          />
        ) : (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 connection-status">
            <button 
              onClick={initSession}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
            >
              Start Session
            </button>
          </div>
        )}
        {/* {messages.length > 0 && (
          <div 
            className={`absolute overflow-y-auto chat-history transition-all duration-300 ease-in-out ${
              isSpeaking 
                ? 'bottom-32 left-1/2 transform -translate-x-1/2 w-80 h-32 speaking-mode' // Small centered box above mic when speaking
                : 'bottom-32 left-1/2 transform -translate-x-1/2 w-72 h-24'  // Small centered box at bottom when not speaking
            }`}
          >
            <ChatHistory
              messages={messages}
              clearChatHistory={clearChatHistory}
              isLoading={isLoading}
              error={error}
              backgroundColor="transparent"
            />
          </div>
        )} */}
        {speechRecognizer && (
          <div className="absolute bottom-20 inset-x-0 mx-auto w-fit mic-button">
            <MicButton 
              speechRecognizer={speechRecognizer}
              isBackgroundListening={isBackgroundListening}              
              onRecognizedSpeech={handleRecognizedSpeech}
              continuousConversation={config.speechConfig.continuousConversation}
              isOpen={isMicOpen}
              setIsOpen={setIsMicOpen}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AutoInitAvatar;