import { useChatContext } from "../context/ChatContext";

// useHistory 是对 ChatContext 会话管理方法的薄封装
// 让 Sidebar 等组件不需要直接依赖 ChatContext 的全部内容
export function useHistory() {
  const { sessions, currentSessionId, newSession, switchSession, deleteSession, clearAll } =
    useChatContext();

  return { sessions, currentSessionId, newSession, switchSession, deleteSession, clearAll };
}
