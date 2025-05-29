// src/hooks/speechrecog/useSpeechRecognition.ts
import { useEffect, useRef, useState } from "react";

interface TranscriptionResponse {
  transcript?: string;
  error?: string;
}

const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [volumeLevel, setVolumeLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // New function to reset the transcript
  const resetTranscript = () => {
    setTranscript("");
  };

  const cleanupAudioResources = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (analyserRef.current) {
      analyserRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    setVolumeLevel(0);
  };


  const startListening = async () => {
    if (isListening) return;

    try {
      cleanupAudioResources(); // Clean up any lingering resources before starting

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setIsListening(true);
      setTranscript(""); // Clear transcript when starting a new listening session

      const recorderOptions = { mimeType: 'audio/webm' };
      if (!MediaRecorder.isTypeSupported(recorderOptions.mimeType)) {
          console.warn(`${recorderOptions.mimeType} is not supported, trying default.`);
      }

      const mediaRecorder = new MediaRecorder(stream, recorderOptions);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
          handleSilenceDetection(); // Keep silence detection active
        }
      };

      mediaRecorder.onstop = async () => {
        if (audioChunksRef.current.length === 0) {
            cleanupAudioResources();
            setIsListening(false);
            return;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: recorderOptions.mimeType });
        audioChunksRef.current = [];

        const formData = new FormData();
        formData.append("file", audioBlob, `audio.${recorderOptions.mimeType.split('/')[1] || 'webm'}`);

        try {
          const response = await fetch("/api/openai/transcribe", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) {
            const errorData: TranscriptionResponse = await response.json();
            console.error('Error calling /api/openai/transcribe:', errorData);
            throw new Error(errorData.error || `API call failed with status ${response.status}`);
          }

          const data: TranscriptionResponse = await response.json();

          if (data.transcript) {
             const isEnglish = (str: string): boolean => {
                 const regex = /^[A-Za-z0-9\s.,?!'";:()&-]*$/;
                 return regex.test(str);
             };
             if (isEnglish(data.transcript)) {
                 setTranscript(data.transcript.trim());
             } else {
                 console.warn("Transcript received might not be English:", data.transcript);
             }
          } else if (data.error) {
            console.error("Transcription API returned an error:", data.error);
          } else {
            console.warn("Transcription API returned no transcript or error.");
          }

        } catch (error) {
          console.error("Error during transcription request:", error);
          setTranscript("");
        } finally {
            cleanupAudioResources();
        }
      };

      mediaRecorder.start(1000); // Collect data in 1-second chunks for silence detection

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;
      source.connect(analyser);

      analyser.fftSize = 256;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const processAudioData = () => {
        if (!analyserRef.current || !isListening) {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
            return;
        }
        analyserRef.current.getByteFrequencyData(dataArray);
        let sum = 0;
        for(let i = 0; i < bufferLength; i++) {
            sum += dataArray[i];
        }
        const average = sum / bufferLength;
        const volume = (average / 128.0) * 100; // Scale to 0-100
        setVolumeLevel(volume);

        animationFrameRef.current = requestAnimationFrame(processAudioData);
      };

      processAudioData();
      handleSilenceDetection(); // Start initial silence detection check

    } catch (error) {
      console.error("Error accessing microphone or starting listener:", error);
      setIsListening(false);
      cleanupAudioResources();
    }
  };

  const stopListening = () => {
    if (!isListening) return;

    setIsListening(false);

    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    // Stop MediaRecorder only if it's recording. The onstop event will handle cleanup.
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    } else {
        // If not recording (e.g., failed to start or already stopped), just cleanup
        cleanupAudioResources();
    }
  };

  const handleSilenceDetection = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    silenceTimeoutRef.current = setTimeout(() => {
      // Only stop if still listening (prevents stopping if user manually stopped already)
      if (isListening) {
        stopListening();
      }
    }, 1500); // 1.5 seconds of silence
  };

  useEffect(() => {
    return () => {
        if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
        }
        stopListening(); // Ensure listening is stopped
        cleanupAudioResources(); // Clean up all audio resources
    };
  }, []);

  return { isListening, transcript, startListening, stopListening, volumeLevel, resetTranscript };
};

export default useSpeechRecognition;