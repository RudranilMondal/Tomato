import { useState, useEffect, useRef, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';

interface VoiceSearchHook {
  isListening: boolean;
  isSupported: boolean;
  transcript: string;
  errorMessage: string | null;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
}

export function useVoiceSearch(onResult?: (text: string) => void): VoiceSearchHook {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const hasNativeBridge =
    typeof window !== 'undefined' &&
    Capacitor.isNativePlatform() &&
    Boolean((window as any).G1NativeVoice?.startListening);

  const hasWebSpeech =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const isSupported = hasNativeBridge || hasWebSpeech;

  // Listen for native Android RecognizerIntent events
  useEffect(() => {
    if (!hasNativeBridge) return;

    const handleNativeResult = (e: any) => {
      const text = (e?.detail?.text || '').trim();
      setIsListening(false);
      if (text) {
        setTranscript(text);
        setErrorMessage(null);
        onResultRef.current?.(text);
      } else {
        setErrorMessage('No speech detected. Please tap mic and try again.');
      }
    };

    const handleNativeError = (e: any) => {
      const msg = e?.detail?.text || 'Voice search cancelled.';
      setIsListening(false);
      setErrorMessage(msg);
    };

    window.addEventListener('g1-native-voice-result', handleNativeResult);
    window.addEventListener('g1-native-voice-error', handleNativeError);
    return () => {
      window.removeEventListener('g1-native-voice-result', handleNativeResult);
      window.removeEventListener('g1-native-voice-error', handleNativeError);
    };
  }, [hasNativeBridge]);

  // Web Speech API setup (only initialized once; uses onResultRef to avoid aborting on re-render)
  useEffect(() => {
    if (hasNativeBridge || !hasWebSpeech) return;

    const SpeechRecognitionClass =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognitionClass();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    recognition.onstart = () => {
      setIsListening(true);
      setErrorMessage(null);
    };

    recognition.onresult = (event: any) => {
      let currentText = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        currentText += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          isFinal = true;
        }
      }
      setTranscript(currentText);
      if (isFinal && currentText.trim()) {
        onResultRef.current?.(currentText.trim());
      }
    };

    recognition.onerror = (event: any) => {
      console.warn('[VoiceSearch] Speech error:', event.error);
      if (event.error === 'not-allowed') {
        setErrorMessage('Microphone access was denied. Please check your browser permissions.');
      } else if (event.error === 'no-speech') {
        setErrorMessage('No speech detected. Please tap mic and try again.');
      } else {
        setErrorMessage(`Voice search error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, [hasNativeBridge, hasWebSpeech]);

  const startListening = useCallback(async () => {
    if (!isSupported) {
      setErrorMessage('Voice search is not supported on this device/browser. Please type to search.');
      return;
    }

    setTranscript('');
    setErrorMessage(null);

    if (hasNativeBridge) {
      setIsListening(true);
      (window as any).G1NativeVoice.startListening();
      return;
    }

    // Explicitly request runtime microphone permission on web/WebView first
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (permErr: any) {
        console.warn('[VoiceSearch] Microphone permission error:', permErr);
        const name = permErr?.name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setErrorMessage('Microphone permission denied. Please allow microphone access in your device/browser settings.');
        } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          setErrorMessage('No microphone found on this device.');
        } else {
          setErrorMessage('Unable to access microphone. Please check app permissions.');
        }
        setIsListening(false);
        return;
      }
    }

    setIsListening(true);
    try {
      recognitionRef.current?.start();
    } catch (err: any) {
      console.warn('[VoiceSearch] Already started or busy:', err);
    }
  }, [isSupported, hasNativeBridge]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setErrorMessage(null);
  }, []);

  return {
    isListening,
    isSupported,
    transcript,
    errorMessage,
    startListening,
    stopListening,
    resetTranscript
  };
}
