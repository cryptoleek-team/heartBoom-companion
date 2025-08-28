// components/SpeechConfiguration.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface SpeechConfigurationProps {
  config: {
    sttLocales: string;
    ttsVoice: string;
    customVoiceDeploymentId: string;
    personalVoiceSpeakerProfileId: string;
    continuousConversation: boolean;
  };
  setConfig: React.Dispatch<React.SetStateAction<any>>;
}

const languageOptions = [
  { value: 'en-US', label: 'English' },
  { value: 'zh-CN', label: 'Chinese' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },  
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'de-DE', label: 'German' },
  { value: 'vi-VN', label: 'Vietnamese' },
];

const ttsVoiceOptions = [
  { value: 'zh-CN-XiaoxiaoMultilingualNeural', label: 'Xiaoxiao (F)', lang: 'zh-CN' },
  { value: 'zh-CN-XiaochenMultilingualNeural', label: 'Xiaochen (F)', lang: 'zh-CN' },
  { value: 'zh-CN-XiaoyuMultilingualNeural', label: 'Xiaoyu (F)', lang: 'zh-CN' },
  { value: 'zh-CN-YunyiMultilingualNeural', label: 'Yunyi (M)', lang: 'zh-CN' },
  { value: 'zh-CN-YunfanMultilingualNeural', label: 'Yunfan (M)', lang: 'zh-CN' },
  { value: 'zh-CN-YunxiaoMultilingualNeural', label: 'Yunxiao (M)', lang: 'zh-CN' },
  { value: 'en-US-AvaMultilingualNeural', label: 'Ava (F)', lang: 'en-US' },
  { value: 'en-US-AndrewMultilingualNeural', label: 'Andrew (M)', lang: 'en-US' },
  { value: 'en-US-EmmaMultilingualNeural', label: 'Emma (F)', lang: 'en-US' },
  { value: 'en-US-BrianMultilingualNeural', label: 'Brian (M)', lang: 'en-US' },
  { value: 'es-ES-ArabellaMultilingualNeural', label: 'Arabella (F)', lang: 'es-ES' },
  { value: 'es-ES-IsidoraMultilingualNeural', label: 'Isidora (F)', lang: 'es-ES' },
  { value: 'es-ES-AlvaroNeural', label: 'Alvaro (M)', lang: 'es-ES' },
  { value: 'fr-FR-RemyMultilingualNeural', label: 'Remy (M)', lang: 'fr-FR' },
  { value: 'fr-FR-VivienneMultilingualNeural', label: 'Vivienne (F)', lang: 'fr-FR' },
  { value: 'ja-JP-MasaruMultilingualNeural', label: 'Masaru (M)', lang: 'ja-JP' },
  { value: 'ja-JP-NanamiNeural', label: 'Nanami (F)', lang: 'ja-JP' },
  { value: 'de-DE-FlorianMultilingualNeural', label: 'Florian (M)', lang: 'de-DE' },
  { value: 'de-DE-SeraphinaMultilingualNeural', label: 'Seraphina (F)', lang: 'de-DE' },
  { value: 'vi-VN-HoaiMyNeural', label: 'Hoai My (F)', lang: 'vi-VN' },
  { value: 'vi-VN-NamMinhNeural', label: 'Nam Minh (M)', lang: 'vi-VN' },
];

const SpeechConfiguration: React.FC<SpeechConfigurationProps> = ({ config, setConfig }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [availableTtsVoices, setAvailableTtsVoices] = useState(ttsVoiceOptions);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize selected languages from config
    setSelectedLanguages(config.sttLocales.split(',').filter(Boolean));
  }, [config.sttLocales]);

  useEffect(() => {
    // Filter available TTS voices based on selected languages
    const filteredVoices = ttsVoiceOptions.filter(voice => 
      selectedLanguages.includes(voice.lang)
    );
    setAvailableTtsVoices(filteredVoices);

    // If the current TTS voice is not in the filtered list, select the first available voice
    if (filteredVoices.length > 0 && !filteredVoices.some(voice => voice.value === config.ttsVoice)) {
      setConfig((prev: SpeechConfigurationProps['config']) => ({ ...prev, ttsVoice: filteredVoices[0].value }));
    }
  }, [selectedLanguages, config.ttsVoice, setConfig]);

  const handleLanguageToggle = useCallback((value: string) => {
    setSelectedLanguages(prev => 
      prev.includes(value) ? prev.filter(lang => lang !== value) : [...prev, value]
    );
  }, []);

  // Debounced config update to prevent flickering
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setConfig((prev: SpeechConfigurationProps['config']) => ({ ...prev, sttLocales: selectedLanguages.join(',') }));
    }, 100); // 100ms delay to prevent rapid updates

    return () => clearTimeout(timeoutId);
  }, [selectedLanguages, setConfig]);

  // Click outside handler to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig((prevConfig: any) => ({ ...prevConfig, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setConfig((prevConfig: any) => ({ ...prevConfig, [name]: checked }));
  };

  return (
    <div className="bg-white p-4 rounded shadow speech-config-section">
      <h2 className="text-lg font-semibold mb-2">Speech Configuration</h2>
      <div className="space-y-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Languages</label>
          <div className="custom-dropdown relative mt-1" ref={dropdownRef}>
            <button
              type="button"
              className="relative w-full bg-white border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span className="block truncate">
                {selectedLanguages.length > 0
                  ? selectedLanguages.map(lang => languageOptions.find(opt => opt.value === lang)?.label).join(', ')
                  : 'Select languages'}
              </span>
              <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </span>
            </button>
            {isOpen && (
              <div className="dropdown-menu absolute z-50 mt-1 w-full bg-white shadow-lg max-h-60 rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                {languageOptions.map((option) => (
                  <div
                    key={option.value}
                    className="dropdown-item flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleLanguageToggle(option.value)}
                    style={{ userSelect: 'none' }}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      checked={selectedLanguages.includes(option.value)}
                      onChange={() => {}}
                      readOnly
                      style={{ pointerEvents: 'none' }}
                    />
                    <label className="ml-3 block text-sm font-medium text-gray-700">
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="tts-voice-section">
          <label className="block text-sm font-medium text-gray-700">TTS Voice</label>
          <select
            name="ttsVoice"
            value={config.ttsVoice}
            onChange={handleInputChange}
            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
          >
            {availableTtsVoices.map((voice) => (
              <option key={voice.value} value={voice.value}>
                {voice.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Custom Voice Deployment ID</label>
          <input
            type="text"
            name="customVoiceDeploymentId"
            value={config.customVoiceDeploymentId}
            onChange={handleInputChange}
            className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Personal Voice Speaker Profile ID</label>
          <input
            type="text"
            name="personalVoiceSpeakerProfileId"
            value={config.personalVoiceSpeakerProfileId}
            onChange={handleInputChange}
            className="mt-1 p-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
          />
        </div>
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="continuousConversation"
              checked={config.continuousConversation}
              onChange={handleCheckboxChange}
              className="mr-2"
            />
            Continuous Conversation
          </label>
        </div>
      </div>
    </div>
  );
};

export default SpeechConfiguration;