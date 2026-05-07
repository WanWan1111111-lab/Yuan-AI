import ReactMarkdown from "react-markdown";

const MessageItem = ({ message }) => {
  const { role, content } = message;
  const isUser = role === "user";
  const isError = role === "error";

  // model 消息内容为空时不渲染（等待流式内容到来，由 TypingIndicator 代替显示）
  if (role === "model" && !content) return null;

  if (isUser) {
    return (
      /* 用户消息：右对齐，深色圆角气泡，仿 ChatGPT */
      <div className="flex justify-end mb-6">
        <div className="max-w-[70%] bg-gray-100 text-gray-900 rounded-2xl rounded-br-md
                        px-4 py-3 text-sm leading-relaxed">
          <p className="whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    );
  }

  return (
    /* AI 消息：左对齐，带头像，无气泡背景，仿 Gemini */
    <div className={`flex gap-3 mb-6 ${isError ? "items-start" : "items-start"}`}>
      {/* AI 头像 */}
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600
                      flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
        <span className="text-white text-xs font-bold">Y</span>
      </div>

      <div className={`flex-1 text-sm leading-relaxed min-w-0
                       ${isError ? "text-red-500" : "text-gray-800"}`}>
        {isError ? (
          <p>{content}</p>
        ) : (
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className="mb-3 last:mb-0">{children}</p>,
              code: ({ inline, children }) =>
                inline ? (
                  <code className="bg-gray-100 text-violet-700 rounded px-1.5 py-0.5 text-xs font-mono">
                    {children}
                  </code>
                ) : (
                  <code>{children}</code>
                ),
              pre: ({ children }) => (
                <pre className="bg-gray-50 border border-gray-200 rounded-xl p-4 my-3
                                overflow-x-auto text-xs font-mono text-gray-700">
                  {children}
                </pre>
              ),
              ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
              strong: ({ children }) => <strong className="font-semibold text-gray-900">{children}</strong>,
              hr: () => null,
            }}
          >
            {content}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
};

export default MessageItem;
