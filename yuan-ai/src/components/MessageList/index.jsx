import { useEffect, useRef, useCallback, memo, useState } from "react";
import { VariableSizeList } from "react-window";
import { useChatContext } from "../../context/ChatContext";
import MessageItem from "../MessageItem";
import TypingIndicator from "../TypingIndicator";

// 用 React.memo 包裹行组件，避免无关消息跟着重渲染
const Row = memo(({ index, style, data }) => {
  const { messages, onHeightChange } = data;
  const msg = messages[index];
  const rowRef = useRef(null);

  // 每次渲染后量出真实高度，如果和缓存不一致就通知列表更新
  useEffect(() => {
    if (rowRef.current) {
      const height = rowRef.current.getBoundingClientRect().height;
      onHeightChange(index, height);
    }
  });

  return (
    <div style={style}>
      <div ref={rowRef} className="px-6">
        <MessageItem message={msg} />
      </div>
    </div>
  );
});

Row.displayName = "Row";

const MessageList = () => {
  const { messages, isLoading } = useChatContext();
  const listRef = useRef(null);
  const heightCache = useRef({});
  const containerRef = useRef(null);
  const [containerHeight, setContainerHeight] = useState(600);

  // 用 ResizeObserver 动态监听容器高度，确保列表高度始终准确
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // 获取每行高度，没有缓存时用估算值
  const getItemSize = useCallback((index) => {
    return heightCache.current[index] ?? 80;
  }, []);

  // 行高变化时更新缓存并通知列表重新计算
  const onHeightChange = useCallback((index, height) => {
    const prev = heightCache.current[index];
    if (prev !== height) {
      heightCache.current[index] = height;
      listRef.current?.resetAfterIndex(index);
    }
  }, []);

  // 新消息或加载状态变化时滚动到底部
  useEffect(() => {
    if (listRef.current && messages.length > 0) {
      listRef.current.scrollToItem(messages.length - 1, "end");
    }
  }, [messages.length, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600
                        flex items-center justify-center shadow-md">
          <span className="text-white text-xl font-bold">Y</span>
        </div>
        <h2 className="text-xl font-semibold text-gray-800">有什么可以帮你的？</h2>
        <p className="text-sm text-gray-400">发送消息开始对话</p>
      </div>
    );
  }

  const itemData = { messages, onHeightChange };

  return (
    <div ref={containerRef} className="flex-1 min-h-0">
      <VariableSizeList
        ref={listRef}
        height={containerHeight}
        itemCount={messages.length}
        itemSize={getItemSize}
        itemData={itemData}
        width="100%"
        overscanCount={3}
      >
        {Row}
      </VariableSizeList>
      {isLoading && (
        <div className="px-6">
          <TypingIndicator />
        </div>
      )}
    </div>
  );
};

export default MessageList;
