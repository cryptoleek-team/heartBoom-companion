import { useState, useCallback, useEffect, useRef } from 'react';
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';
import AppConfig from '../config';
import { Subject } from 'rxjs';

export const useSpeechRecognition = (sttLocales: string) => {
  const [speechRecognizer, setSpeechRecognizer] = useState<SpeechSDK.SpeechRecognizer | null>(null);
  const [backgroundRecognizer, setBackgroundRecognizer] = useState<SpeechSDK.SpeechRecognizer | null>(null);
  const recognizerRef = useRef<SpeechSDK.SpeechRecognizer | null>(null);
  const backgroundRecognizerRef = useRef<SpeechSDK.SpeechRecognizer | null>(null);
  const keywordRecognizedSubject = useRef(new Subject<any>());

  const createSpeechConfig = useCallback(async () => {
    const response = await fetch(`${AppConfig.apiBaseUrl}/api/getSpeechToken`, { method: 'GET' });
    if (!response.ok) {
      throw new Error(`Failed fetching speech token: ${response.status} ${response.statusText}`);
    }

    const { speech_token, speech_region, speech_private_endpoint } = await response.json();

    if (speech_private_endpoint) {
      return SpeechSDK.SpeechConfig.fromEndpoint(
        new URL(`wss://${speech_private_endpoint.replace('https://', '')}/stt/speech/universal/v2`),
        speech_token
      );
    } else if (speech_region) {
      return SpeechSDK.SpeechConfig.fromAuthorizationToken(speech_token, speech_region);
    } else {
      throw new Error('Neither speech region nor private endpoint available');
    }
  }, []);

  const createRecognizer = useCallback(async (isBackground: boolean) => {
    try {
      const currentRef = isBackground ? backgroundRecognizerRef : recognizerRef;
      if (currentRef.current) return currentRef.current;

      const speechRecognitionConfig = await createSpeechConfig();
      speechRecognitionConfig.setProperty(SpeechSDK.PropertyId.SpeechServiceConnection_LanguageIdMode, "Continuous");

      const locales = sttLocales.split(',').map(locale => locale.trim());
      if (locales.length === 0 || locales[0].length < 4) return null;

      const autoDetectSourceLanguageConfig = SpeechSDK.AutoDetectSourceLanguageConfig.fromLanguages(locales);

      const newRecognizer = SpeechSDK.SpeechRecognizer.FromConfig(
        speechRecognitionConfig,
        autoDetectSourceLanguageConfig,
        SpeechSDK.AudioConfig.fromDefaultMicrophoneInput()
      );

      if (isBackground) {
        setupBackgroundRecognizer(newRecognizer);
      }

      currentRef.current = newRecognizer;
      isBackground ? setBackgroundRecognizer(newRecognizer) : setSpeechRecognizer(newRecognizer);
      return newRecognizer;
    } catch (error) {
      console.error(`Error creating ${isBackground ? 'background ' : ''}speech recognizer:`, error);
      return null;
    }
  }, [sttLocales, createSpeechConfig]);

  const setupBackgroundRecognizer = useCallback((recognizer: SpeechSDK.SpeechRecognizer) => {
    const startTalkingPhrases = import.meta.env.VITE_START_TALKING_PHRASES?.split(',').map((phrase: string) => phrase.trim().toLowerCase()) || [];
    const stopTalkingPhrases = import.meta.env.VITE_STOP_TALKING_PHRASES?.split(',').map((phrase: string) => phrase.trim().toLowerCase()) || [];

    recognizer.recognized = (_, event) => {
      if (event.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
        const text = event.result.text
          .trim()
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, "")
          .replace(/\s+/g, " ");

        console.log("background heard text", text);
        
        const matchedStartPhrase = startTalkingPhrases.find((phrase: string) => text.includes(phrase));
        const matchedStopPhrase = stopTalkingPhrases.find((phrase: string) => text.includes(phrase));
        
        if (matchedStartPhrase) {
          keywordRecognizedSubject.current.next({ type: 'start_talking', phrase: matchedStartPhrase });
        } else if (matchedStopPhrase) {
          keywordRecognizedSubject.current.next({ type: 'stop_talking', phrase: matchedStopPhrase });
        }
      }
    };
  }, []);

  useEffect(() => {
    createRecognizer(false); // set normal
    createRecognizer(true); // set background listener
    return () => {
      [recognizerRef, backgroundRecognizerRef].forEach(ref => {
        if (ref.current) {
          ref.current.close();
          ref.current = null;
        }
      });
    };
  }, [createRecognizer]);

  return { speechRecognizer, backgroundRecognizer, keywordRecognizedSubject: keywordRecognizedSubject.current };
};