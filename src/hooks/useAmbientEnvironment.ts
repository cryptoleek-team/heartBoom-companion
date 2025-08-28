import { useState, useEffect } from 'react';
import { AmbientTheme, ambientThemes } from '../components/AmbientEnvironment';

interface AmbientState {
  currentTheme: AmbientTheme;
  isActive: boolean;
  volume: {
    ambient: number;
    music: number;
  };
}

const STORAGE_KEY = 'empathetic-companion-ambient';

export const useAmbientEnvironment = () => {
  const [state, setState] = useState<AmbientState>(() => {
    // Load from localStorage on initialization
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure the theme still exists in our themes list
        const theme = ambientThemes.find(t => t.id === parsed.currentTheme?.id) || ambientThemes[0];
        return {
          currentTheme: theme,
          isActive: parsed.isActive ?? false,
          volume: {
            ambient: parsed.volume?.ambient ?? 0.3,
            music: parsed.volume?.music ?? 0.2
          }
        };
      } catch (error) {
        console.warn('Failed to parse ambient settings from localStorage:', error);
      }
    }
    
    // Default state
    return {
      currentTheme: ambientThemes[0], // Default to first theme (ocean-calm)
      isActive: false,
      volume: {
        ambient: 0.3,
        music: 0.2
      }
    };
  });

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setTheme = (theme: AmbientTheme) => {
    setState(prev => ({ ...prev, currentTheme: theme }));
  };

  const toggleActive = () => {
    setState(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const setVolume = (type: 'ambient' | 'music', value: number) => {
    setState(prev => ({
      ...prev,
      volume: {
        ...prev.volume,
        [type]: Math.max(0, Math.min(1, value)) // Clamp between 0 and 1
      }
    }));
  };

  const setIsActive = (active: boolean) => {
    setState(prev => ({ ...prev, isActive: active }));
  };

  // Preset configurations for different moods
  const applyPreset = (preset: 'focus' | 'relax' | 'energize' | 'sleep') => {
    switch (preset) {
      case 'focus':
        setState(prev => ({
          ...prev,
          currentTheme: ambientThemes.find(t => t.id === 'zen-garden') || ambientThemes[0],
          isActive: true,
          volume: { ambient: 0.2, music: 0.1 }
        }));
        break;
      case 'relax':
        setState(prev => ({
          ...prev,
          currentTheme: ambientThemes.find(t => t.id === 'ocean-calm') || ambientThemes[0],
          isActive: true,
          volume: { ambient: 0.4, music: 0.3 }
        }));
        break;
      case 'energize':
        setState(prev => ({
          ...prev,
          currentTheme: ambientThemes.find(t => t.id === 'forest-sunrise') || ambientThemes[0],
          isActive: true,
          volume: { ambient: 0.3, music: 0.4 }
        }));
        break;
      case 'sleep':
        setState(prev => ({
          ...prev,
          currentTheme: ambientThemes.find(t => t.id === 'rain-night') || ambientThemes[0],
          isActive: true,
          volume: { ambient: 0.5, music: 0.2 }
        }));
        break;
    }
  };

  // Auto-start ambient when empathetic companion is selected
  const enableTherapeuticMode = () => {
    setState(prev => ({
      ...prev,
      currentTheme: ambientThemes.find(t => t.id === 'ocean-calm') || ambientThemes[0],
      isActive: true,
      volume: { ambient: 0.3, music: 0.2 }
    }));
  };

  return {
    ...state,
    setTheme,
    toggleActive,
    setIsActive,
    setVolume,
    applyPreset,
    enableTherapeuticMode
  };
};
