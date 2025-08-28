import { useState, useCallback, useEffect } from 'react';
import AppConfig from '../config';
import { AvatarServiceConfig, setupWebRTC } from '../webrtc';

export const useAvatarSession = (avatarConfig: any, chatConfig: any, speechConfig: any) => {
  const [sessionClientId, setSessionClientId] = useState<string | null>(null);  
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpeakTime, setLastSpeakTime] = useState<Date | null>(null);

  const initClientId = useCallback(async () => {
    try {
      const response = await fetch(`${AppConfig.apiBaseUrl}/api/initializeClient`);
      if (!response.ok) {
        throw new Error(`Failed fetching client ID: ${response.status} ${response.statusText}`);
      }
      const clientId = await response.text();
      console.log("Received client ID:", clientId);
      setSessionClientId(clientId);
      return clientId;
    } catch (error) {
      console.error('Error initialising clientId:', error);
      throw error;
    }
  }, []);

  const connectAvatar = useCallback(async (clientId: string) => {
    try {
      if (!clientId) {
        throw new Error("sessionClientId is not set");
      }
      const response = await fetch(`${AppConfig.apiBaseUrl}/api/getIceToken`);
      if (!response.ok) {
        throw new Error(`Failed fetching ICE token: ${response.status} ${response.statusText}`);
      }
      const data = await response.json();
      const iceServerUrl = data.Urls[0];
      const iceServerUsername = data.Username;
      const iceServerCredential = data.Password;      

      const avatarServiceConfig: AvatarServiceConfig = {
        avatarCharacter: avatarConfig.character,
        avatarStyle: avatarConfig.style,
        backgroundImageUrl: avatarConfig.backgroundImageUrl,
        transparentBackground: avatarConfig.transparentBackground,
        videoCrop: avatarConfig.videoCrop,
        isCustomAvatar: avatarConfig.customAvatar,
        enableOyd: chatConfig.enableOnYourData,
        azureOpenAIDeploymentName: chatConfig.azureOpenAIDeploymentName,
        azureCogSearchIndexName: chatConfig.cognitiveSearchIndexName,
        ttsVoice: speechConfig.ttsVoice,
        customVoiceEndpointId: speechConfig.customVoiceDeploymentId,
        personalVoiceSpeakerProfileID: speechConfig.personalVoiceSpeakerProfileId        
      };
      if (!sessionActive) {
        const pc = await setupWebRTC(iceServerUrl, iceServerUsername, iceServerCredential, clientId, avatarServiceConfig);
        setPeerConnection(pc);
        setSessionActive(true);
        return pc;
      }            
    } catch (error) {
      console.error('Error connecting avatar:', error);
      throw error;
    }
  }, [avatarConfig, chatConfig, speechConfig]);

  const checkHung = useCallback(() => {
    const videoElement = document.getElementById('videoPlayer') as HTMLVideoElement;
    if (videoElement && sessionActive) {
      const videoTime = videoElement.currentTime;
      setTimeout(() => {
        if (videoElement.currentTime === videoTime && sessionActive) {            
          if (avatarConfig.autoReconnect) {
            console.log(`[${new Date().toISOString()}] The video stream got disconnected, need reconnect.`);
            connectAvatar(sessionClientId!);
          }
        }
      }, 10000);
    }
  }, [sessionActive, avatarConfig.autoReconnect, connectAvatar, sessionClientId]);

  const checkSpeakingStatus = useCallback(async () => {
    try {
      if (!sessionClientId) return;
      const response = await fetch(`${AppConfig.apiBaseUrl}/api/fetchSpeakingStatus`, {
        headers: { 'ClientId': encodeURIComponent(sessionClientId) }
      });
      if (response.ok) {
        const data = await response.json();
        setIsSpeaking(data.isSpeaking);
        if (data.lastSpeakTime) {
          setLastSpeakTime(new Date(data.lastSpeakTime));
        }
      } else {
        console.error(`Failed to get speaking status: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error('Error checking speaking status:', error);
    }
  }, [sessionClientId]);

  const stopSession = useCallback(async () => {
    if (sessionActive) {
      try {
        if (sessionClientId) {
          await fetch(`${AppConfig.apiBaseUrl}/api/disconnectAvatar`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'ClientId': encodeURIComponent(sessionClientId)
            },
          });
        }
        setPeerConnection(null);
        setSessionActive(false);
      } catch (error) {
        console.error('Error stopping session:', error);
      }
    }
  }, [sessionActive, sessionClientId]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (sessionActive) {
        checkHung();
        checkSpeakingStatus();
      }
    }, 60000);

    return () => clearInterval(intervalId);
  }, [sessionActive, checkHung, checkSpeakingStatus]);

  return {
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
  };
};
