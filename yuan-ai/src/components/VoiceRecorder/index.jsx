import { useVoice } from "../../hooks/useVoice";

const VoiceRecorder = ({ onTranscript }) => {
  const { isListening, isSupported, startListening, stopListening } =
    useVoice(onTranscript);

  // 浏览器不支持时不渲染（仅 Chrome/Edge 支持）
  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={isListening ? stopListening : startListening}
      title={isListening ? "停止录音" : "语音输入"}
      className={`p-2 rounded-lg transition-colors shrink-0
        ${isListening
          ? "bg-red-100 text-red-500 animate-pulse"
          : "text-gray-400 hover:text-violet-600 hover:bg-violet-50"
        }`}
    >
      {/* 麦克风图标 */}
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="23" />
        <line x1="8" y1="23" x2="16" y2="23" />
      </svg>
    </button>
  );
};

export default VoiceRecorder;
