import React, { useState } from 'react';
import { AmbientTheme, ambientThemes } from './AmbientEnvironment';

interface AmbientControlsProps {
  currentTheme: AmbientTheme;
  isActive: boolean;
  volume: {
    ambient: number;
    music: number;
  };
  onThemeChange: (theme: AmbientTheme) => void;
  onToggleActive: () => void;
  onVolumeChange: (type: 'ambient' | 'music', value: number) => void;
}

const AmbientControls: React.FC<AmbientControlsProps> = ({
  currentTheme,
  isActive,
  volume,
  onThemeChange,
  onToggleActive,
  onVolumeChange
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="fixed top-4 right-4" style={{ zIndex: 1000 }}>
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200"
        title="Ambient Environment Controls"
      >
        <svg 
          width="24" 
          height="24" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="2"
          className="text-gray-700"
        >
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
        </svg>
      </button>

      {/* Controls Panel */}
      {isExpanded && (
        <div 
          className="absolute top-16 right-0 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl border border-gray-200 p-6 w-80 transition-all duration-300"
          style={{ zIndex: 1001 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Ambient Environment
            </h3>
            <button
              onClick={onToggleActive}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {isActive ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Theme Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Environment
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ambientThemes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => onThemeChange(theme)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-left ${
                    currentTheme.id === theme.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="font-medium text-sm text-gray-800">
                    {theme.displayName}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {theme.description}
                  </div>
                  {theme.id !== 'none' && (
                    <div 
                      className="w-full h-2 rounded-full mt-2"
                      style={{ background: theme.backgroundColor }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Volume Controls */}
          {currentTheme.id !== 'none' && isActive && (
            <div className="space-y-4">
              {/* Ambient Sound Volume */}
              {currentTheme.ambientSound && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ambient Sound Volume
                  </label>
                  <div className="flex items-center space-x-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-500">
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    </svg>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume.ambient}
                      onChange={(e) => onVolumeChange('ambient', parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-sm text-gray-600 w-10">
                      {Math.round(volume.ambient * 100)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Background Music Volume */}
              {currentTheme.backgroundMusic && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Music Volume
                  </label>
                  <div className="flex items-center space-x-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-500">
                      <path d="M9 18V5l12-2v13"/>
                      <circle cx="6" cy="18" r="3"/>
                      <circle cx="18" cy="16" r="3"/>
                    </svg>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume.music}
                      onChange={(e) => onVolumeChange('music', parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-sm text-gray-600 w-10">
                      {Math.round(volume.music * 100)}%
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Current Theme Info */}
          {currentTheme.id !== 'none' && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-800">
                Current: {currentTheme.displayName}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                {currentTheme.description}
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="text-xs text-blue-700">
              💡 <strong>Tip:</strong> Gentle ambient sounds can enhance focus and create a calming atmosphere for meaningful conversations.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AmbientControls;
