import { lazy, Suspense } from "react";
import { ChatProvider } from "./context/ChatContext";
import Sidebar from "./components/Sidebar";

const ChatPage = lazy(() => import("./pages/ChatPage"));

function App() {
  return (
    <ChatProvider>
      <div className="flex h-screen bg-white overflow-hidden font-sans">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 bg-white">
          <Suspense fallback={
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              加载中...
            </div>
          }>
            <ChatPage />
          </Suspense>
        </div>
      </div>
    </ChatProvider>
  );
}

export default App;
