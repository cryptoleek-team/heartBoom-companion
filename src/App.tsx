import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Link } from 'react-router-dom';
import ConfigurableAvatar from './ConfigurableAvatar';
import AutoInitAvatar from './AutoInitAvatar';
import AmbientEnvironment from './components/AmbientEnvironment';
import AmbientControls from './components/AmbientControls';
import AmbientAvatarIntegration from './components/AmbientAvatarIntegration';
import AmbientConfigurationStyling from './components/AmbientConfigurationStyling';
import { useAmbientEnvironment } from './hooks/useAmbientEnvironment';
import './App.css';

const App: React.FC = () => {
  const [showNav, setShowNav] = useState(false);
  const [keySequence, setKeySequence] = useState('');
  
  // Ambient environment state
  const {
    currentTheme,
    isActive: isAmbientActive,
    volume,
    setTheme,
    toggleActive,
    setVolume,
    enableTherapeuticMode
  } = useAmbientEnvironment();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        setKeySequence(prev => prev + 'n');
      } else if (event.ctrlKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setKeySequence(prev => prev + 'a');
      } else {
        setKeySequence('');
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === 'Control') {
        if (keySequence === 'nn') {
          setShowNav(prev => !prev);
        } else if (keySequence === 'aa') {
          toggleActive();
        }
        setKeySequence('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [keySequence]);

  return (
    <Router>
      <div className="relative min-h-screen w-full">
        {/* Ambient Environment Background */}
        <AmbientEnvironment
          theme={currentTheme}
          isActive={isAmbientActive}
          volume={volume}
        />

        {/* Ambient Controls - Fixed Position */}
        <AmbientControls
          currentTheme={currentTheme}
          isActive={isAmbientActive}
          volume={volume}
          onThemeChange={setTheme}
          onToggleActive={toggleActive}
          onVolumeChange={setVolume}
        />

        {/* Ambient Avatar Integration - Automatically syncs avatar with ambient theme */}
        <AmbientAvatarIntegration
          currentTheme={currentTheme}
          isAmbientActive={isAmbientActive}
          onAvatarConfigChange={() => {}} // This will be properly connected when we add the avatar config context
          avatarConfig={{}}
        />

        {/* Ambient Configuration Styling - Makes sidebar match ambient theme */}
        <AmbientConfigurationStyling
          currentTheme={currentTheme}
          isActive={isAmbientActive}
        />

        {/* Main Content */}
        <div className="relative z-20 min-h-screen w-full">
          {showNav && (
            <nav className="p-4">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4 border border-gray-200">
                <ul className="flex space-x-4 mb-4">
                  <li><Link className="text-blue-600 hover:text-blue-800 underline font-medium" to="/">Configurable Avatar</Link></li>
                  <li><Link className="text-blue-600 hover:text-blue-800 underline font-medium" to="/auto-init">Auto Init Avatar</Link></li>
                </ul>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-2 text-gray-800">Keyboard Shortcuts</h3>
                    <ul className="space-y-1 text-sm text-gray-700">
                      <li><span className="font-mono bg-gray-200 px-1 rounded">Ctrl + S + S</span> End Avatar Session</li>
                      <li><span className="font-mono bg-gray-200 px-1 rounded">Ctrl + M + M</span> Unmute / Mute Mic</li>
                      <li><span className="font-mono bg-gray-200 px-1 rounded">Ctrl + N + N</span> Show / Hide Nav</li>
                      <li><span className="font-mono bg-gray-200 px-1 rounded">Ctrl + A + A</span> Toggle Ambient Environment</li>
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-2 text-gray-800">Quick Ambient Presets</h3>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => enableTherapeuticMode()}
                        className="px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                      >
                        🌊 Therapeutic Mode
                      </button>
                      <button 
                        onClick={() => setTheme(currentTheme.id === 'rain-night' ? currentTheme : { id: 'rain-night', name: 'rain-night', displayName: 'Rainy Night', description: 'Soft rain sounds with a cozy nighttime atmosphere', backgroundColor: 'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)', backgroundVideo: '/ambient/rain-window.mp4', ambientSound: '/ambient/sounds/rain-gentle.mp3', backgroundMusic: '/ambient/music/rain-piano.mp3', textColor: '#ffffff', overlayColor: 'rgba(44, 62, 80, 0.3)' })}
                        className="px-3 py-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg text-sm font-medium transition-colors"
                      >
                        🌧️ Rain & Focus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </nav>
          )}
          
          <Routes>
            <Route path="/" element={<ConfigurableAvatar />} />
            <Route path="/auto-init" element={<AutoInitAvatar />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
};

export default App;