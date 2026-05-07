import MessageList from "../components/MessageList";
import ChatBox from "../components/ChatBox";

const ChatPage = () => (
  <div className="flex flex-col flex-1 min-h-0">
    <MessageList />
    <ChatBox />
  </div>
);

export default ChatPage;
