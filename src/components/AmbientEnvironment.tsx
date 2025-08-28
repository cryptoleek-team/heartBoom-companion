import React, { useEffect, useRef } from 'react';

export interface AmbientTheme {
  id: string;
  name: string;
  displayName: string;
  description: string;
  backgroundColor: string;
  backgroundImage?: string;
  backgroundVideo?: string;
  ambientSound: string;
  backgroundMusic?: string;
  textColor: string;
  overlayColor?: string;
}

export const ambientThemes: AmbientTheme[] = [
  {
    id: 'ocean-calm',
    name: 'ocean-calm',
    displayName: 'Calm Ocean',
    description: 'Gentle waves and peaceful blue waters',
    backgroundColor: 'linear-gradient(180deg, #87CEEB 0%, #4682B4 100%)',
    backgroundVideo: '/ambient/ocean-waves.mp4',
    ambientSound: '/ambient/sounds/ocean-waves-gentle.mp3',
    backgroundMusic: '/ambient/music/ocean-meditation.mp3',
    textColor: '#ffffff',
    overlayColor: 'rgba(70, 130, 180, 0.2)'
  },
  {
    id: 'rain-night',
    name: 'rain-night',
    displayName: 'Rainy Night',
    description: 'Soft rain sounds with a cozy nighttime atmosphere',
    backgroundColor: 'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)',
    backgroundVideo: '/ambient/rain-window.mp4',
    ambientSound: '/ambient/sounds/rain-gentle.mp3',
    backgroundMusic: '/ambient/music/rain-piano.mp3',
    textColor: '#ffffff',
    overlayColor: 'rgba(44, 62, 80, 0.3)'
  },
  {
    id: 'forest-sunrise',
    name: 'forest-sunrise',
    displayName: 'Forest Sunrise',
    description: 'Peaceful forest with morning birds and gentle light',
    backgroundColor: 'linear-gradient(180deg, #f39c12 0%, #27ae60 100%)',
    backgroundVideo: '/ambient/forest-sunrise.mp4',
    ambientSound: '/ambient/sounds/forest-birds.mp3',
    backgroundMusic: '/ambient/music/nature-harmony.mp3',
    textColor: '#ffffff',
    overlayColor: 'rgba(39, 174, 96, 0.2)'
  },
  {
    id: 'fireplace-cozy',
    name: 'fireplace-cozy',
    displayName: 'Cozy Fireplace',
    description: 'Warm fireplace with gentle crackling sounds',
    backgroundColor: 'linear-gradient(180deg, #d35400 0%, #8b4513 100%)',
    backgroundVideo: '/ambient/fireplace.mp4',
    ambientSound: '/ambient/sounds/fireplace-crackling.mp3',
    backgroundMusic: '/ambient/music/warm-acoustic.mp3',
    textColor: '#ffffff',
    overlayColor: 'rgba(211, 84, 0, 0.2)'
  },
  {
    id: 'zen-garden',
    name: 'zen-garden',
    displayName: 'Zen Garden',
    description: 'Minimalist and peaceful with soft meditation sounds',
    backgroundColor: 'linear-gradient(180deg, #ecf0f1 0%, #bdc3c7 100%)',
    backgroundImage: '/ambient/zen-garden.jpg',
    ambientSound: '/ambient/sounds/zen-bells.mp3',
    backgroundMusic: '/ambient/music/meditation-flute.mp3',
    textColor: '#2c3e50',
    overlayColor: 'rgba(236, 240, 241, 0.3)'
  },
  {
    id: 'none',
    name: 'none',
    displayName: 'None',
    description: 'No ambient environment',
    backgroundColor: 'transparent',
    ambientSound: '',
    textColor: '#000000'
  }
];

interface AmbientEnvironmentProps {
  theme: AmbientTheme;
  isActive: boolean;
  volume: {
    ambient: number;
    music: number;
  };
}

const AmbientEnvironment: React.FC<AmbientEnvironmentProps> = ({
  theme,
  isActive,
  volume
}) => {
  const ambientAudioRef = useRef<HTMLAudioElement>(null);
  const musicAudioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isActive && theme.ambientSound) {
      // Initialize ambient sound
      if (ambientAudioRef.current) {
        ambientAudioRef.current.volume = volume.ambient;
        ambientAudioRef.current.loop = true;
        ambientAudioRef.current.play().catch(console.error);
      }

      // Initialize background music
      if (musicAudioRef.current && theme.backgroundMusic) {
        musicAudioRef.current.volume = volume.music;
        musicAudioRef.current.loop = true;
        musicAudioRef.current.play().catch(console.error);
      }

      // Initialize background video
      if (videoRef.current && theme.backgroundVideo) {
        videoRef.current.play().catch(console.error);
      }
    } else {
      // Stop all audio when inactive
      if (ambientAudioRef.current) {
        ambientAudioRef.current.pause();
      }
      if (musicAudioRef.current) {
        musicAudioRef.current.pause();
      }
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
  }, [isActive, theme, volume]);

  useEffect(() => {
    // Update volume when it changes
    if (ambientAudioRef.current) {
      ambientAudioRef.current.volume = volume.ambient;
    }
    if (musicAudioRef.current) {
      musicAudioRef.current.volume = volume.music;
    }
  }, [volume]);

  if (theme.id === 'none') {
    return null;
  }

  return (
    <div 
      className="ambient-background-override transition-all duration-1000 ease-in-out"
      style={{
        background: theme.backgroundColor,
        color: theme.textColor,
        zIndex: -999,
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none'
      }}
    >
      {/* Background Video */}
      {theme.backgroundVideo && (
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          loop
          playsInline
          poster={theme.backgroundImage}
          style={{ zIndex: -8 }}
        >
          <source src={theme.backgroundVideo} type="video/mp4" />
        </video>
      )}

      {/* Background Image (fallback) */}
      {theme.backgroundImage && !theme.backgroundVideo && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${theme.backgroundImage})`,
            zIndex: -8
          }}
        />
      )}

      {/* Overlay for better text readability */}
      {theme.overlayColor && (
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundColor: theme.overlayColor,
            zIndex: -7
          }}
        />
      )}

      {/* Ambient Sound */}
      {theme.ambientSound && (
        <audio
          ref={ambientAudioRef}
          preload="auto"
          className="hidden"
        >
          <source src={theme.ambientSound} type="audio/mpeg" />
        </audio>
      )}

      {/* Background Music */}
      {theme.backgroundMusic && (
        <audio
          ref={musicAudioRef}
          preload="auto"
          className="hidden"
        >
          <source src={theme.backgroundMusic} type="audio/mpeg" />
        </audio>
      )}

      {/* Subtle Animation Overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: -6 }}>
        {theme.id === 'ocean-calm' && (
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-blue-500/20 to-transparent wave-animation" />
        )}
        {theme.id === 'rain-night' && (
          <div className="absolute inset-0 opacity-30">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-px h-4 bg-blue-200 rain-drop"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random()}s`
                }}
              />
            ))}
          </div>
        )}
        {theme.id === 'fireplace-cozy' && (
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-16 bg-orange-400/30 rounded-full fire-glow" />
        )}
      </div>
    </div>
  );
};

export default AmbientEnvironment;

// Add global style injection for ambient backgrounds
if (typeof window !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    .ambient-background-override {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      z-index: -999 !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(style);
}
