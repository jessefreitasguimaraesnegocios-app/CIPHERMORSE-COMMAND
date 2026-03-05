import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { transcribeAudio } from '../lib/gemini';

interface AudioRecorderProps {
  onTranscription: (text: string) => void;
  onStatusChange: (status: string) => void;
  translations: any;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onTranscription, onStatusChange, translations }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setIsProcessing(true);
        onStatusChange(translations.statusProcessing);
        
        try {
          const text = await transcribeAudio(audioBlob);
          onTranscription(text);
          onStatusChange(translations.statusReady);
        } catch (error) {
          console.error("Transcription error:", error);
          onStatusChange("ERROR: TRANSCRIPTION FAILED");
        } finally {
          setIsProcessing(false);
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      onStatusChange(translations.statusRecording);
    } catch (err) {
      console.error("Failed to start recording:", err);
      onStatusChange("ERROR: MIC ACCESS DENIED");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <button
      onClick={isRecording ? stopRecording : startRecording}
      disabled={isProcessing}
      className={`flex items-center gap-2 px-4 py-2 border border-military-olive/50 transition-all duration-300 ${
        isRecording 
          ? 'bg-red-900/20 text-red-400 border-red-500/50 animate-pulse' 
          : 'hover:bg-military-olive/20 text-military-tan'
      } ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      {isProcessing ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isRecording ? (
        <Square className="w-4 h-4 fill-current" />
      ) : (
        <Mic className="w-4 h-4" />
      )}
      <span className="text-xs font-mono uppercase tracking-widest">
        {isProcessing 
          ? translations.statusProcessing 
          : isRecording 
            ? translations.stopRecording 
            : translations.audioInput}
      </span>
    </button>
  );
};
