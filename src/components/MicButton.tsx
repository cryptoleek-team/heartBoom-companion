import React, { useState, useEffect, useCallback } from 'react';
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';
import { Mic, MicOff } from 'react-feather';
import styles from './MicButton.module.css';

interface MicButtonProps {
  speechRecognizer: SpeechSDK.SpeechRecognizer | null;
  onRecognizedSpeech: (text: string) => void;
  continuousConversation: boolean;
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isBackgroundListening: boolean;
}

const MicButton: React.FC<MicButtonProps> = ({
  speechRecognizer,
  onRecognizedSpeech,
  continuousConversation,
  isOpen,
  setIsOpen,
  isBackgroundListening
}) => {
  const [isListening, setIsListening] = useState(false);

  const startListening = useCallback(async () => {
    if (!speechRecognizer) {
      console.error('Speech recognizer is not initialized');
      return;
    }

    setIsListening(true);
    try {
      console.log('Starting speech recognition...');
      
      speechRecognizer.recognized = async (_ , e) => {
        if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
          const userQuery = e.result.text.trim();
          if (userQuery !== '') {
            onRecognizedSpeech(userQuery);
            
            if (!continuousConversation) {
              await stopListening();
            }
          }
        }
      };

      await speechRecognizer.startContinuousRecognitionAsync();
    } catch (error) {
      console.error('Speech recognition error:', error);
      setIsListening(false);
    }
  }, [speechRecognizer, onRecognizedSpeech, continuousConversation]);

  const stopListening = useCallback(async () => {
    if (!speechRecognizer) return;

    try {
      await speechRecognizer.stopContinuousRecognitionAsync();
    } catch (err) {
      console.log("Failed to stop continuous recognition:", err);
    } finally {
      setIsListening(false);
      setIsOpen(false);
    }
  }, [speechRecognizer, setIsOpen]);

  useEffect(() => {
    if (isOpen && !isListening) {
      startListening();
    }

    if (!isOpen && isListening) {
      stopListening();
    }
  }, [isOpen, isListening, startListening]);

  const toggleListening = async () => {
    setIsOpen(prev => !prev); 
  };

  return (
    <button
      onClick={toggleListening}
      disabled={!speechRecognizer}
      className={`${styles.micButton} ${isListening ? styles.listening : ''} ${isBackgroundListening ? styles.backgroundListening : ''}`}
      aria-label={isListening ? 'Stop Microphone' : 'Start Microphone'}
    >
      {isListening ? (
        <Mic className={styles.icon} />
      ) : (
        <MicOff className={styles.icon} />
      )}
      {isBackgroundListening && <div className={styles.backgroundIndicator} />}
    </button>
  );
};

export default MicButton;