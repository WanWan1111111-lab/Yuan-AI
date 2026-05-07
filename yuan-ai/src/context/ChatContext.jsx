import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { sendMessageWithRetry } from "../api/deepseek";

const ChatContext = createContext(null);

const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const STORAGE_KEY = "yuan-ai-sessions";

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function createSession() {
  return {
    id: genId(),
    title: "新对话",
    messages: [],
    createdAt: Date.now(),
  };
}

export function ChatProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    const saved = loadSessions();
    return saved.length > 0 ? saved : [createSession()];
  });

  const [currentSessionId, setCurrentSessionId] = useState(
    () => sessions[0].id
  );

  const [isLoading, setIsLoading] = useState(false);

  const currentSession = sessions.find((s) => s.id === currentSessionId);
  const messages = currentSession?.messages ?? [];

  // sessions 变化时同步到 localStorage
  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  const sendMessage = useCallback(async (text) => {
    if (!text.trim() || isLoading) return;

    const userMsg = { id: genId(), role: "user", content: text, timestamp: Date.now() };
    const modelMsg = { id: genId(), role: "model", content: "", timestamp: Date.now() };

    // 先把用户消息和空占位消息插入列表
    setSessions((prev) =>
      prev.map((s) =>
        s.id === currentSessionId
          ? {
              ...s,
              title: s.messages.length === 0 ? text.slice(0, 20) : s.title,
              messages: [...s.messages, userMsg, modelMsg],
            }
          : s
      )
    );

    setIsLoading(true);

    try {
      // 把当前会话历史转成 DeepSeek 格式（role: user/assistant）
      const history = [
        ...(currentSession?.messages ?? [])
          .filter((m) => m.role !== "error")
          .map((m) => ({
            role: m.role === "model" ? "assistant" : "user",
            content: m.content,
          })),
        { role: "user", content: text },
      ];

      // 流式响应：每收到一个 chunk 就追加到占位消息
      await sendMessageWithRetry(history, (chunk) => {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === currentSessionId
              ? {
                  ...s,
                  messages: s.messages.map((m) =>
                    m.id === modelMsg.id
                      ? { ...m, content: m.content + chunk }
                      : m
                  ),
                }
              : s
          )
        );
      });
    } catch {
      // 出错时把占位消息替换成错误提示
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? {
                ...s,
                messages: s.messages.map((m) =>
                  m.id === modelMsg.id
                    ? { ...m, role: "error", content: "请求失败，请稍后重试。" }
                    : m
                ),
              }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentSessionId, currentSession, isLoading]);

  const newSession = useCallback(() => {
    const session = createSession();
    setSessions((prev) => [session, ...prev]);
    setCurrentSessionId(session.id);
  }, []);

  const switchSession = useCallback((id) => {
    setCurrentSessionId(id);
  }, []);

  const deleteSession = useCallback((id) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (id === currentSessionId) {
        const fallback = next.length > 0 ? next[0] : createSession();
        setCurrentSessionId(fallback.id);
        return next.length === 0 ? [fallback] : next;
      }
      return next;
    });
  }, [currentSessionId]);

  const clearAll = useCallback(() => {
    const fresh = createSession();
    setSessions([fresh]);
    setCurrentSessionId(fresh.id);
  }, []);

  const value = useMemo(() => ({
    sessions,
    currentSessionId,
    messages,
    isLoading,
    sendMessage,
    newSession,
    switchSession,
    deleteSession,
    clearAll,
  }), [sessions, currentSessionId, messages, isLoading, sendMessage, newSession, switchSession, deleteSession, clearAll]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChatContext 必须在 ChatProvider 内部使用");
  return ctx;
}
