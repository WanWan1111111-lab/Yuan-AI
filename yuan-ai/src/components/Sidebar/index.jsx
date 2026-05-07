import { useHistory } from "../../hooks/useHistory";
import { FixedSizeList } from "react-window";

function formatTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  return isToday
    ? d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString("zh-CN", { month: "numeric", day: "numeric" });
}

const ITEM_HEIGHT = 56; // 每条会话固定高度 px

const Sidebar = () => {
  const { sessions, currentSessionId, newSession, switchSession, deleteSession } = useHistory();

  // FixedSizeList 的行渲染函数，必须用 style 控制定位
  const Row = ({ index, style }) => {
    const session = sessions[index];
    return (
      <div style={style} className="px-2">
        <div
          onClick={() => switchSession(session.id)}
          className={`group flex items-center justify-between px-3 py-2
                      rounded-lg cursor-pointer transition-colors h-[48px]
                      ${session.id === currentSessionId
                        ? "bg-white shadow-sm border border-gray-200 text-gray-900"
                        : "hover:bg-gray-200 text-gray-600"
                      }`}
        >
          <div className="flex-1 min-w-0">
            <p className="text-sm truncate leading-snug">{session.title}</p>
            <p className="text-xs text-gray-400 mt-0.5">{formatTime(session.createdAt)}</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); deleteSession(session.id); }}
            className="ml-1 p-1 rounded opacity-0 group-hover:opacity-100
                       hover:bg-red-50 hover:text-red-400 transition-all shrink-0 text-gray-400"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  return (
    <aside className="w-60 h-screen flex flex-col bg-[#f9f9f9] border-r border-gray-100 shrink-0">
      {/* Logo + 新建按钮 */}
      <div className="px-4 pt-5 pb-3 shrink-0">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600
                          flex items-center justify-center">
            <span className="text-white text-xs font-bold">Y</span>
          </div>
          <span className="text-sm font-semibold text-gray-800">YuanAI</span>
        </div>
        <button
          onClick={newSession}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm
                     text-gray-600 hover:bg-gray-200 transition-colors border border-gray-200 bg-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          新建对话
        </button>
      </div>

      <p className="text-xs text-gray-400 px-4 mb-1 font-medium shrink-0">历史对话</p>

      {/* FixedSizeList 虚拟列表，固定行高 56px */}
      <div className="flex-1 min-h-0">
        <FixedSizeList
          height={window.innerHeight - 140} // 减去顶部区域高度
          itemCount={sessions.length}
          itemSize={ITEM_HEIGHT}
          width="100%"
        >
          {Row}
        </FixedSizeList>
      </div>
    </aside>
  );
};

export default Sidebar;
