import React, { useEffect } from 'react';
import { AmbientTheme } from './AmbientEnvironment';

interface AmbientAvatarIntegrationProps {
  currentTheme: AmbientTheme;
  isAmbientActive: boolean;
  onAvatarConfigChange: (config: any) => void;
  avatarConfig: any;
}

const AmbientAvatarIntegration: React.FC<AmbientAvatarIntegrationProps> = ({
  currentTheme,
  isAmbientActive,
  onAvatarConfigChange,
  avatarConfig
}) => {
  
  useEffect(() => {
    // When ambient environment is active, automatically enable transparent background
    // or set background to match the theme
    if (isAmbientActive && currentTheme.id !== 'none') {
      const updatedConfig = {
        ...avatarConfig,
        transparentBackground: true,
        // Optionally set a subtle background that matches the theme
        backgroundImageUrl: ''
      };
      
      onAvatarConfigChange(updatedConfig);
    }
  }, [currentTheme, isAmbientActive, avatarConfig, onAvatarConfigChange]);

  // Inject CSS to make the avatar area blend with ambient theme
  useEffect(() => {
    if (isAmbientActive && currentTheme.id !== 'none') {
      const style = document.createElement('style');
      style.id = 'ambient-avatar-integration';
      style.textContent = `
        /* Make avatar container blend with ambient background */
        .avatar-container,
        .talking-avatar-container,
        video[data-avatar="true"] {
          background: transparent !important;
          border-radius: 12px;
          overflow: hidden;
        }
        
        /* Add subtle overlay that matches the ambient theme */
        .avatar-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: ${currentTheme.backgroundColor};
          opacity: 0.1;
          pointer-events: none;
          border-radius: 12px;
        }
        
        /* Enhance the avatar area with theme-matching effects */
        .ambient-enhanced-avatar {
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.05);
        }
      `;
      
      // Remove existing style and add new one
      const existing = document.getElementById('ambient-avatar-integration');
      if (existing) {
        existing.remove();
      }
      document.head.appendChild(style);
      
      return () => {
        const styleToRemove = document.getElementById('ambient-avatar-integration');
        if (styleToRemove) {
          styleToRemove.remove();
        }
      };
    }
  }, [currentTheme, isAmbientActive]);

  return null; // This component only manages styling, no UI
};

export default AmbientAvatarIntegration;
