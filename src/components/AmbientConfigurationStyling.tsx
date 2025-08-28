import React, { useEffect } from 'react';
import { AmbientTheme } from './AmbientEnvironment';

interface AmbientConfigurationStylingProps {
  currentTheme: AmbientTheme;
  isActive: boolean;
}

const AmbientConfigurationStyling: React.FC<AmbientConfigurationStylingProps> = ({
  currentTheme,
  isActive
}) => {
  useEffect(() => {
    const configurationPanel = document.querySelector('.configuration-panel') || 
                              document.querySelector('[class*="bg-white"]') ||
                              document.querySelector('.sidebar');
    
    if (configurationPanel && isActive && currentTheme.id !== 'none') {
      // Add ambient styling class
      configurationPanel.classList.add('ambient-active');
      
      // Apply theme-specific styling
      const style = document.createElement('style');
      style.id = 'ambient-config-styling';
      
      const themeColor = getThemeColor(currentTheme);
      
      style.textContent = `
        .ambient-active {
          background: ${themeColor.background} !important;
          backdrop-filter: blur(20px) !important;
          border-right: 1px solid ${themeColor.border} !important;
          color: ${themeColor.text} !important;
        }
        
        .ambient-active input,
        .ambient-active select,
        .ambient-active textarea {
          background: ${themeColor.inputBackground} !important;
          border: 1px solid ${themeColor.inputBorder} !important;
          color: #333 !important;
          backdrop-filter: blur(10px) !important;
        }
        
        .ambient-active label,
        .ambient-active h1,
        .ambient-active h2,
        .ambient-active h3 {
          color: ${themeColor.text} !important;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3) !important;
        }
        
        .ambient-active select {
          -webkit-appearance: none !important;
          -moz-appearance: none !important;
          appearance: none !important;
          background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e") !important;
          background-repeat: no-repeat !important;
          background-position: right 0.7rem center !important;
          background-size: 1rem !important;
          padding-right: 2.5rem !important;
          transition: none !important;
        }
        
        .ambient-active button {
          background: ${themeColor.buttonBackground} !important;
          border: 1px solid ${themeColor.buttonBorder} !important;
          color: ${themeColor.buttonText} !important;
          backdrop-filter: blur(10px) !important;
        }
        
        .ambient-active button:hover {
          background: ${themeColor.buttonHover} !important;
        }
      `;
      
      // Remove existing style and add new one
      const existing = document.getElementById('ambient-config-styling');
      if (existing) {
        existing.remove();
      }
      document.head.appendChild(style);
      
      return () => {
        const styleToRemove = document.getElementById('ambient-config-styling');
        if (styleToRemove) {
          styleToRemove.remove();
        }
        configurationPanel.classList.remove('ambient-active');
      };
    } else if (configurationPanel) {
      configurationPanel.classList.remove('ambient-active');
    }
  }, [currentTheme, isActive]);

  return null;
};

// Helper function to get theme-specific colors
function getThemeColor(theme: AmbientTheme) {
  switch (theme.id) {
    case 'ocean-calm':
      return {
        background: 'rgba(70, 130, 180, 0.15)',
        border: 'rgba(135, 206, 235, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(135, 206, 235, 0.4)',
        buttonBackground: 'rgba(70, 130, 180, 0.3)',
        buttonBorder: 'rgba(135, 206, 235, 0.4)',
        buttonText: 'rgba(255, 255, 255, 0.9)',
        buttonHover: 'rgba(70, 130, 180, 0.4)'
      };
    case 'rain-night':
      return {
        background: 'rgba(44, 62, 80, 0.15)',
        border: 'rgba(52, 73, 94, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(52, 73, 94, 0.4)',
        buttonBackground: 'rgba(44, 62, 80, 0.3)',
        buttonBorder: 'rgba(52, 73, 94, 0.4)',
        buttonText: 'rgba(255, 255, 255, 0.9)',
        buttonHover: 'rgba(44, 62, 80, 0.4)'
      };
    case 'forest-sunrise':
      return {
        background: 'rgba(39, 174, 96, 0.15)',
        border: 'rgba(243, 156, 18, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(243, 156, 18, 0.4)',
        buttonBackground: 'rgba(39, 174, 96, 0.3)',
        buttonBorder: 'rgba(243, 156, 18, 0.4)',
        buttonText: 'rgba(255, 255, 255, 0.9)',
        buttonHover: 'rgba(39, 174, 96, 0.4)'
      };
    case 'fireplace-cozy':
      return {
        background: 'rgba(211, 84, 0, 0.15)',
        border: 'rgba(139, 69, 19, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(139, 69, 19, 0.4)',
        buttonBackground: 'rgba(211, 84, 0, 0.3)',
        buttonBorder: 'rgba(139, 69, 19, 0.4)',
        buttonText: 'rgba(255, 255, 255, 0.9)',
        buttonHover: 'rgba(211, 84, 0, 0.4)'
      };
    case 'zen-garden':
      return {
        background: 'rgba(189, 195, 199, 0.15)',
        border: 'rgba(236, 240, 241, 0.3)',
        text: 'rgba(44, 62, 80, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(189, 195, 199, 0.4)',
        buttonBackground: 'rgba(189, 195, 199, 0.3)',
        buttonBorder: 'rgba(236, 240, 241, 0.4)',
        buttonText: 'rgba(44, 62, 80, 0.9)',
        buttonHover: 'rgba(189, 195, 199, 0.4)'
      };
    default:
      return {
        background: 'rgba(255, 255, 255, 0.15)',
        border: 'rgba(255, 255, 255, 0.3)',
        text: 'rgba(255, 255, 255, 0.9)',
        inputBackground: 'rgba(255, 255, 255, 0.9)',
        inputBorder: 'rgba(255, 255, 255, 0.4)',
        buttonBackground: 'rgba(255, 255, 255, 0.3)',
        buttonBorder: 'rgba(255, 255, 255, 0.4)',
        buttonText: 'rgba(255, 255, 255, 0.9)',
        buttonHover: 'rgba(255, 255, 255, 0.4)'
      };
  }
}

export default AmbientConfigurationStyling;
