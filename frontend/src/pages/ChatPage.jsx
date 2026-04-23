import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchChat, fetchMyChats, sendMessage } from "../services/chatService";
import { useAuth } from "../context/AuthContext";
import { getImageUrl, getInitials, formatTime } from "../utils/formatting";

const ChatPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chatData, setChatData] = useState(null);
  const [myChats, setMyChats] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingChat, setLoadingChat] = useState(false);
  const [content, setContent] = useState("");

  const activeChatSummary = useMemo(
    () => myChats.find((chat) => chat._id === id),
    [myChats, id]
  );

  const loadChatList = async () => {
    setLoadingList(true);
    const { data } = await fetchMyChats();
    setMyChats(data);
    setLoadingList(false);
    if (!id && data.length > 0) {
      navigate(`/chat/${data[0]._id}`, { replace: true });
    }
  };

  const loadChat = async (chatId) => {
    if (!chatId) return;
    setLoadingChat(true);
    const { data } = await fetchChat(chatId);
    setChatData(data);
    setLoadingChat(false);
  };

  useEffect(() => {
    loadChatList();
  }, []);

  useEffect(() => {
    setChatData(null);
    loadChat(id);
  }, [id]);

  if (loadingList) return <p className="p-6">Loading chats...</p>;
  if (myChats.length === 0) {
    return (
      <div className="max-w-3xl mx-auto mt-6 bg-white rounded shadow p-4">
        <h1 className="font-bold text-xl mb-2">No chats yet</h1>
        <p className="text-slate-600 mb-3">Accepted requests ke baad chat yahan show hogi.</p>
        <Link to="/requests" className="inline-block bg-blue-600 text-white px-3 py-2 rounded">
          Go to Requests
        </Link>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;

  return (
    <div className="max-w-6xl mx-auto mt-6 bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
      <div className="grid md:grid-cols-[360px_1fr] min-h-[620px]">
        <aside className="border-r border-slate-200">
          <div className="px-4 py-3 border-b border-slate-200">
            <h1 className="font-bold text-lg">Chats</h1>
            <p className="text-xs text-slate-500">Your recent conversations</p>
          </div>
          <div className="max-h-[560px] overflow-y-auto">
            {myChats.map((chat) => (
              <button
                key={chat._id}
                className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                  chat._id === id ? "bg-blue-50" : ""
                }`}
                onClick={() => navigate(`/chat/${chat._id}`)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex items-start gap-2">
                    {chat.participant?.profilePicture ? (
                      <img
                        src={getImageUrl(chat.participant.profilePicture)}
                        alt={chat.participant?.name || "User"}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center shrink-0">
                        {getInitials(chat.participant?.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {chat.participant?.name || "Unknown user"}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {chat.product?.title || "Product chat"}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap">
                    {formatTime(chat.lastActivityAt)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-col">
          {!id ? (
            <div className="p-6 text-slate-600">Select a chat to start messaging.</div>
          ) : loadingChat || !chatData ? (
            <div className="p-6 text-slate-600">Loading conversation...</div>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-slate-200 flex items-center gap-3">
                {activeChatSummary?.participant?.profilePicture ? (
                  <img
                    src={getImageUrl(activeChatSummary.participant.profilePicture)}
                    alt={activeChatSummary?.participant?.name || "User"}
                    className="w-10 h-10 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center">
                    {getInitials(activeChatSummary?.participant?.name)}
                  </div>
                )}
                <div>
                  <p className="font-semibold text-slate-900">
                    {activeChatSummary?.participant?.name || "Conversation"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {chatData.chat.product?.title || "Product chat"}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
                {chatData.messages.map((m) => {
                  const isMine = (m.sender?._id || m.sender?.id) === currentUserId;
                  return (
                    <div
                      key={m._id}
                      className={`max-w-[80%] rounded-xl p-3 text-sm ${
                        isMine
                          ? "ml-auto bg-blue-600 text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}
                    >
                      <p className={`text-xs mb-1 ${isMine ? "text-blue-100" : "text-slate-500"}`}>
                        {m.sender?.name || "Unknown"} - {formatTime(m.createdAt)}
                      </p>
                      <p>{m.content}</p>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 border-t border-slate-200 flex gap-2 bg-white">
                <input
                  className="border p-2 rounded w-full"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Type message"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      document.getElementById("sendBtn").click();
                    }
                  }}
                />
                <button
                  id="sendBtn"
                  className="bg-blue-600 text-white px-4 rounded"
                  onClick={async () => {
                    if (!content.trim() || !id) return;
                    await sendMessage(id, content);
                    setContent("");
                    await loadChat(id);
                    await loadChatList();
                  }}
                >
                  Send
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default ChatPage;
