// components/TalkingAvatar.tsx
import React, { useEffect, useRef } from 'react';

interface TalkingAvatarProps {
  peerConnection: RTCPeerConnection | null;
  isSpeaking: boolean;
  setIsSpeaking: (isSpeaking: boolean) => void;
  lastSpeakTime: Date | null;
  setLastSpeakTime: (lastSpeakTime: Date | null) => void;
  avatarConfig: {
    character: string;
    style: string;
    // ... other avatar config properties
  };
  speechConfig: any; // Update this with a proper type
  chatConfig: any; // Update this with a proper type
}

const TalkingAvatar: React.FC<TalkingAvatarProps> = ({
  peerConnection,
  isSpeaking,
  setIsSpeaking,
  lastSpeakTime,
  setLastSpeakTime,
  avatarConfig,
  speechConfig,
  chatConfig
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (peerConnection) {
      peerConnection.ontrack = (event) => {
        if (event.track.kind === 'video' && videoRef.current) {
          videoRef.current.srcObject = event.streams[0];
        } else if (event.track.kind === 'audio' && videoRef.current) {
          const audioElement = document.createElement('audio');
          audioElement.srcObject = event.streams[0];
          audioElement.autoplay = true;
          videoRef.current.appendChild(audioElement);

          audioElement.onplaying = () => {
            console.log(`WebRTC ${event.track.kind} channel connected.`);
          };
        }
      };
    }
  }, [peerConnection]);

  useEffect(() => {
    // Apply avatar configuration
    if (peerConnection) {
      // Here you would update the avatar's appearance and behavior
      // based on the avatarConfig, speechConfig, and chatConfig
      // This might involve sending messages through the peerConnection
      // or calling methods on the avatar service
    }
  }, [peerConnection, avatarConfig, speechConfig, chatConfig]);

  return (
    <div className="talking-avatar-container auto-init-avatar">
      <div className="avatar-video">
        <video 
          id="videoPlayer" 
          ref={videoRef} 
          autoPlay 
          playsInline 
          style={{ background: 'transparent' }}
        />        
      </div>
    </div>
  );
};

export default TalkingAvatar;