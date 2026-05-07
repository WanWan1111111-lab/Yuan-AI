import { useState, useRef, useCallback } from "react";

// 检查浏览器是否支持 Web Speech API
const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

export function useVoice(onTranscript) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported] = useState(() => !!SpeechRecognition);
  const recognitionRef = useRef(null);

  const startListening = useCallback(() => {
    if (!isSupported || isListening) return;

    const recognition = new SpeechRecognition();
    recognition.lang = "zh-CN"; // 中文识别
    recognition.continuous = false; // 说完一句自动停止
    recognition.interimResults = false; // 只返回最终结果

    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      console.log("识别结果:", text);
      onTranscript(text);
    };

    recognition.onerror = (e) => {
      console.error("语音识别错误:", e.error);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isSupported, isListening, onTranscript]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  return { isListening, isSupported, startListening, stopListening };
}
