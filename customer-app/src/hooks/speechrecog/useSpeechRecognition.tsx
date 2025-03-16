import { useEffect, useRef, useState } from "react";

const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [volumeLevel, setVolumeLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const silenceTimeoutRef = useRef<number | null>(null);

  const convertToWav = (audioBlob: Blob): Blob => {
    return new Blob([audioBlob], { type: "audio/wav" });
  };

  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsListening(true);
  
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
  
      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
  
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
  
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
  
      const processAudioData = () => {
        analyser.getByteFrequencyData(dataArray);
        const maxVolume = Math.max(...dataArray) / 255;
        setVolumeLevel(maxVolume * 100);
        requestAnimationFrame(processAudioData);
      };
  
      processAudioData();
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  };
  
  const stopListening = async () => {
    setIsListening(false);
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  
    setTimeout(async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      audioChunksRef.current = [];
  
      const wavBlob = convertToWav(audioBlob);
  
      const formData = new FormData();
      formData.append("file", audioBlob, "audio.webm");
      formData.append("model", "whisper-1");
  
      try {
        const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENAI_API_KEY}`,
          },
          body: formData,
        });
  
        if (!response.ok) {
          throw new Error("Error with transcription request");
        }
  
        const data = await response.json();
        const isEnglish = (str: string): boolean => {
          const regex = /^[A-Za-z0-9\s.,?!'";:()&-]*$/;
          return regex.test(str);
        };
        if (isEnglish(data.text)) {
          setTranscript(data.text);
        }
      } catch (error) {
        console.error("Error transcribing audio:", error);
      }
    }, 2000);
  };

  const handleSilenceDetection = () => {
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
    }
    silenceTimeoutRef.current = window.setTimeout(() => {
      if (isListening) {
        stopListening(); 
      }
    }, 1500); 
  };

  useEffect(() => {
    if (volumeLevel > 0) {
      handleSilenceDetection();
    }
  }, [volumeLevel]);

  return { isListening, transcript, startListening, stopListening, volumeLevel };
};

export default useSpeechRecognition;