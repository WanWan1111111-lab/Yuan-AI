import { useChatContext } from "../context/ChatContext";

// useChat 封装发送消息的入口，组件只需要调这一个 hook
export function useChat() {
  const { sendMessage, isLoading, messages } = useChatContext();
  return { sendMessage, isLoading, messages };
}
