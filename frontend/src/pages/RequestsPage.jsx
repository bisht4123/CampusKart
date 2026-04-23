import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createChat } from "../services/chatService";
import { fetchMyRequests, updateRequestStatus } from "../services/requestService";
import { getImageUrl, getInitials, formatTime, getStatusClass } from "../utils/formatting";

const RequestsPage = () => {
  const navigate = useNavigate();
  const [sent, setSent] = useState([]);
  const [received, setReceived] = useState([]);
  const [actionError, setActionError] = useState("");

  const load = async () => {
    const { data } = await fetchMyRequests();
    setSent(data.sent);
    setReceived(data.received);
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id, status) => {
    try {
      setActionError("");
      await updateRequestStatus(id, status);
      if (status === "accepted") {
        const { data } = await createChat(id);
        navigate(`/chat/${data._id}`);
        return;
      }
      load();
    } catch (error) {
      setActionError(error.response?.data?.message || "Could not update request");
    }
  };

  const openChat = async (requestId) => {
    const { data } = await createChat(requestId);
    navigate(`/chat/${data._id}`);
  };

  const groupedReceived = useMemo(() => {
    const map = new Map();
    received.forEach((request) => {
      const productId = request.product?._id || request._id;
      if (!map.has(productId)) {
        map.set(productId, {
          productId,
          productTitle: request.product?.title || "Product",
          requests: []
        });
      }
      map.get(productId).requests.push(request);
    });
    return Array.from(map.values());
  }, [received]);

  return (
    <div className="max-w-6xl mx-auto p-4 grid md:grid-cols-2 gap-5">
      <div className="bg-white rounded-xl shadow border border-slate-200">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Requests I Sent</h2>
          <p className="text-xs text-slate-500">Track all buy requests sent by you</p>
        </div>
        <div className="max-h-[560px] overflow-y-auto">
          {sent.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No sent requests yet.</p>
          ) : (
            sent.map((r) => (
              <div key={r._id} className="px-4 py-3 border-b border-slate-100">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex gap-3 min-w-0">
                    {r.seller?.profilePicture ? (
                      <img
                        src={getImageUrl(r.seller.profilePicture)}
                        alt={r.seller?.name || "Seller"}
                        className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center shrink-0">
                        {getInitials(r.seller?.name)}
                      </div>
                    )}
                    <div className="min-w-0">
                      {r.seller?._id ? (
                        <Link to={`/users/${r.seller._id}`} className="text-sm font-semibold text-slate-900 truncate hover:text-blue-700 hover:underline">
                          {r.seller?.name || "Seller"}
                        </Link>
                      ) : (
                        <p className="text-sm font-semibold text-slate-900 truncate">{r.seller?.name || "Seller"}</p>
                      )}
                      <p className="text-sm text-slate-700 truncate">Request for {r.product?.title || "product"}</p>
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 whitespace-nowrap">{formatTime(r.createdAt)}</span>
                </div>

                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusClass(r.status) || "bg-slate-100 text-slate-700"}`}>
                    {r.status}
                  </span>
                  {r.status === "accepted" && (
                    <button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium" onClick={() => openChat(r._id)}>
                      Open Chat
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow border border-slate-200">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Requests I Received</h2>
          <p className="text-xs text-slate-500">Approve or reject incoming buy requests</p>
        </div>
        {actionError && <p className="px-4 py-2 text-sm text-rose-700 bg-rose-50 border-b border-rose-100">{actionError}</p>}
        <div className="max-h-[560px] overflow-y-auto">
          {groupedReceived.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No received requests yet.</p>
          ) : (
            groupedReceived.map((group) => (
              <div key={group.productId} className="border-b border-slate-100">
                <div className="px-4 py-2 bg-slate-50 border-y border-slate-100">
                  <p className="text-xs font-semibold text-slate-700">
                    Product: <span className="text-slate-900">{group.productTitle}</span>
                  </p>
                </div>
                {group.requests.map((r) => (
                  <div key={r._id} className="px-4 py-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex gap-3 min-w-0">
                        {r.buyer?.profilePicture ? (
                          <img
                            src={getImageUrl(r.buyer.profilePicture)}
                            alt={r.buyer?.name || "Buyer"}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold flex items-center justify-center shrink-0">
                            {getInitials(r.buyer?.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          {r.buyer?._id ? (
                            <Link to={`/users/${r.buyer._id}`} className="text-sm font-semibold text-slate-900 truncate hover:text-blue-700 hover:underline">
                              {r.buyer?.name || "Buyer"}
                            </Link>
                          ) : (
                            <p className="text-sm font-semibold text-slate-900 truncate">{r.buyer?.name || "Buyer"}</p>
                          )}
                          <p className="text-sm text-slate-700 truncate">Request for {r.product?.title || "product"}</p>
                        </div>
                      </div>
                      <span className="text-xs text-slate-500 whitespace-nowrap">{formatTime(r.createdAt)}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className={`text-xs px-2 py-1 rounded-full capitalize ${getStatusClass(r.status) || "bg-slate-100 text-slate-700"}`}>
                        {r.status}
                      </span>
                      {r.status === "accepted" && (
                        <button className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium" onClick={() => openChat(r._id)}>
                          Open Chat
                        </button>
                      )}
                      {r.status === "pending" && (
                        <div className="flex gap-2">
                          <button className="bg-blue-600 text-white px-4 py-1.5 rounded-xl text-sm font-semibold" onClick={() => act(r._id, "accepted")}>
                            Confirm
                          </button>
                          <button className="bg-slate-200 text-slate-800 px-4 py-1.5 rounded-xl text-sm font-semibold border border-slate-300" onClick={() => act(r._id, "rejected")}>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestsPage;
