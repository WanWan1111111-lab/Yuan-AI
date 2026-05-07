import { useState } from "react";
import { useChatContext } from "../../context/ChatContext";
import VoiceRecorder from "../VoiceRecorder";

const ChatBox = () => {
  const [input, setInput] = useState("");
  const { sendMessage, isLoading } = useChatContext();

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    sendMessage(input);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTranscript = (text) => setInput((prev) => prev + text);

  return (
    <div className="px-4 pb-5 pt-3 bg-white">
      <div className="w-full">
        {/* 输入区域容器 — 仿 ChatGPT 圆角卡片风格 */}
        <div className="flex items-end gap-2 bg-white border border-gray-200 rounded-2xl
                        px-4 py-3 shadow-sm focus-within:border-gray-300 focus-within:shadow-md
                        transition-all">
          <textarea
            className="flex-1 resize-none bg-transparent text-sm text-gray-800
                       leading-normal outline-none placeholder-gray-400 max-h-40 min-h-[24px] py-0"
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              // 自动撑高 textarea
              e.target.style.height = "auto";
              e.target.style.height = e.target.scrollHeight + "px";
            }}
            onKeyDown={handleKeyDown}
            placeholder="给 YuanAI 发送消息"
            disabled={isLoading}
          />

          <div className="flex items-center gap-1 shrink-0">
            <VoiceRecorder onTranscript={handleTranscript} />
            {/* 发送按钮 — 圆形图标风格 */}
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="w-8 h-8 rounded-full bg-gray-900 text-white flex items-center justify-center
                         hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 mt-2">
          YuanAI 可能会出错，请核实重要信息
        </p>
      </div>
    </div>
  );
};

export default ChatBox;
