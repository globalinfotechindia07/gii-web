"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckCheck, MessageSquare, Phone, Search, Send, Users } from "lucide-react";
import {
  apiGet,
  apiPost,
  getAdminVisitorMessages,
  getAdminVisitorSessions,
  sendAdminVisitorReply,
} from "../../../services";
import { ErrorText, Loading } from "./ui";

const formatTime = (iso) => {
  if (!iso) return "";
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatModule({ area = "admin" }) {
  const isAdmin = area === "admin";
  const client = useQueryClient();
  const [adminTab, setAdminTab] = useState("resellers"); // "resellers" | "visitors"
  const [search, setSearch] = useState("");
  const [selectedResellerId, setSelectedResellerId] = useState(null);
  const [selectedVisitorId, setSelectedVisitorId] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  // Reseller Chats
  const conversationsQuery = useQuery({
    queryKey: ["chatConversations", search],
    queryFn: () => apiGet("/chat/conversations", { q: search || undefined }),
    enabled: isAdmin,
    refetchInterval: 5000,
  });

  // Website Visitor Lead Chats
  const visitorSessionsQuery = useQuery({
    queryKey: ["visitorChatSessions", search],
    queryFn: () => getAdminVisitorSessions(search || undefined),
    enabled: isAdmin,
    refetchInterval: 4000,
  });

  const conversations = conversationsQuery.data?.items || [];
  const visitorSessions = visitorSessionsQuery.data?.items || [];
  const totalVisitorUnread = visitorSessions.reduce(
    (sum, s) => sum + Number(s.unreadByAdmin || 0),
    0
  );

  const isVisitorMode = isAdmin && adminTab === "visitors";
  const hasSelection = isVisitorMode ? Boolean(selectedVisitorId) : Boolean(selectedResellerId);

  const activeConversation = isAdmin
    ? conversations.find((c) => c.resellerId === selectedResellerId) || null
    : null;
  const activeVisitor = isVisitorMode
    ? visitorSessions.find((s) => s.sessionId === selectedVisitorId) || null
    : null;

  const activeId = isAdmin ? selectedResellerId : "self";

  const resellerMessagesQuery = useQuery({
    queryKey: ["chatMessages", activeId],
    queryFn: () =>
      apiGet("/chat/messages", isAdmin ? { resellerId: selectedResellerId } : undefined),
    enabled: !isVisitorMode && (!isAdmin || Boolean(selectedResellerId)),
    refetchInterval: 3500,
  });

  const visitorMessagesQuery = useQuery({
    queryKey: ["adminVisitorMessages", selectedVisitorId],
    queryFn: () => getAdminVisitorMessages(selectedVisitorId),
    enabled: isVisitorMode && Boolean(selectedVisitorId),
    refetchInterval: 3000,
  });

  const sendResellerMutation = useMutation({
    mutationFn: (payload) => apiPost("/chat/messages", payload),
    onSuccess: () => {
      setText("");
      setError(null);
      client.invalidateQueries({ queryKey: ["chatMessages", activeId] });
      if (isAdmin) client.invalidateQueries({ queryKey: ["chatConversations"] });
    },
    onError: (err) => setError(err),
  });

  const sendVisitorMutation = useMutation({
    mutationFn: (payload) => sendAdminVisitorReply(payload),
    onSuccess: () => {
      setText("");
      setError(null);
      client.invalidateQueries({ queryKey: ["adminVisitorMessages", selectedVisitorId] });
      client.invalidateQueries({ queryKey: ["visitorChatSessions"] });
    },
    onError: (err) => setError(err),
  });

  const messages = isVisitorMode
    ? visitorMessagesQuery.data?.messages || []
    : resellerMessagesQuery.data?.items || [];

  const isLoadingMessages = isVisitorMode
    ? visitorMessagesQuery.isPending
    : resellerMessagesQuery.isPending;

  const isSending = sendResellerMutation.isPending || sendVisitorMutation.isPending;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedResellerId, selectedVisitorId, adminTab]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (isVisitorMode) {
      if (!selectedVisitorId) return;
      sendVisitorMutation.mutate({ sessionId: selectedVisitorId, message: trimmed });
      return;
    }
    if (isAdmin && !selectedResellerId) return;
    sendResellerMutation.mutate(
      isAdmin ? { resellerId: selectedResellerId, message: trimmed } : { message: trimmed }
    );
  };

  return (
    <div className="flex h-[calc(100vh-7.5rem)] min-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Left Conversations List (Admin only) */}
      {isAdmin && (
        <aside
          className={`flex w-full flex-col border-r border-slate-200 bg-white md:w-80 lg:w-96 ${
            hasSelection ? "hidden md:flex" : "flex"
          }`}
        >
          <div className="border-b border-slate-200 p-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setAdminTab("resellers")}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  adminTab === "resellers"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Users size={14} />
                <span>Resellers</span>
              </button>
              <button
                type="button"
                onClick={() => setAdminTab("visitors")}
                className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                  adminTab === "visitors"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <MessageSquare size={14} />
                <span>Website Leads</span>
                {totalVisitorUnread > 0 && (
                  <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {totalVisitorUnread}
                  </span>
                )}
              </button>
            </div>

            <div className="relative mt-3">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isVisitorMode ? "Search visitor, mobile or reason..." : "Search reseller..."}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
            {isVisitorMode ? (
              visitorSessionsQuery.isPending ? (
                <Loading label="Loading visitor leads..." />
              ) : visitorSessions.length === 0 ? (
                <p className="p-6 text-center text-sm text-slate-500">No website chat leads yet.</p>
              ) : (
                visitorSessions.map((v, idx) => {
                  const selected = v.sessionId === selectedVisitorId;
                  return (
                    <button
                      key={v.sessionId ?? `vis-${idx}`}
                      type="button"
                      onClick={() => setSelectedVisitorId(v.sessionId)}
                      className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                        selected ? "bg-blue-50" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                        {v.fullName?.trim().slice(0, 1).toUpperCase() || "V"}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-slate-900">{v.fullName}</p>
                          {v.lastMessageAt && (
                            <span className="shrink-0 text-[11px] text-slate-400">
                              {formatTime(v.lastMessageAt)}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] font-medium text-blue-700">
                          {v.mobile} · {v.reason}
                        </p>
                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p className="truncate text-xs text-slate-500">
                            {v.lastMessage || "Started chat"}
                          </p>
                          {v.unreadByAdmin > 0 && (
                            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-bold text-white">
                              {v.unreadByAdmin}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )
            ) : conversationsQuery.isPending ? (
              <Loading label="Loading chats..." />
            ) : conversations.length === 0 ? (
              <p className="p-6 text-center text-sm text-slate-500">No resellers found.</p>
            ) : (
              conversations.map((c, idx) => {
                const selected = c.resellerId === selectedResellerId;
                return (
                  <button
                    key={c.resellerId ?? c.userId ?? `conv-${idx}`}
                    type="button"
                    disabled={!c.resellerId}
                    onClick={() => c.resellerId && setSelectedResellerId(c.resellerId)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                      selected ? "bg-blue-50" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                      {c.name?.trim().slice(0, 1).toUpperCase() || "R"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900">{c.name}</p>
                        {c.lastMessageAt && (
                          <span className="shrink-0 text-[11px] text-slate-400">
                            {formatTime(c.lastMessageAt)}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-slate-500">
                          {c.lastMessage || c.companyName || c.email}
                        </p>
                        {c.unreadCount > 0 && (
                          <span className="portal-brand-badge flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>
      )}

      {/* Right Chat Thread */}
      <section
        className={`flex min-w-0 flex-1 flex-col bg-slate-50 ${
          isAdmin && !hasSelection ? "hidden md:flex" : "flex"
        }`}
      >
        {isAdmin && !hasSelection ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-600">
              <MessageSquare size={26} />
            </span>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {isVisitorMode ? "Select a website lead to chat" : "Select a reseller to start chatting"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {isVisitorMode
                ? "Choose any website visitor from the left list to view their inquiry and reply in real time."
                : "Choose any reseller from the left list to view messages and reply in real time."}
            </p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {isAdmin && (
                  <button
                    type="button"
                    aria-label="Back to chats"
                    onClick={() =>
                      isVisitorMode ? setSelectedVisitorId(null) : setSelectedResellerId(null)
                    }
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
                  >
                    <ArrowLeft size={16} />
                  </button>
                )}
                <span className="portal-brand-badge grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
                  {isVisitorMode
                    ? activeVisitor?.fullName?.trim().slice(0, 1).toUpperCase() || "V"
                    : isAdmin
                      ? activeConversation?.name?.trim().slice(0, 1).toUpperCase() || "R"
                      : "G"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {isVisitorMode
                      ? activeVisitor?.fullName || "Website Visitor"
                      : isAdmin
                        ? activeConversation?.name || "Reseller"
                        : "GII Admin Support"}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {isVisitorMode
                      ? `${activeVisitor?.mobile || ""} · Reason: ${activeVisitor?.reason || ""}`
                      : isAdmin
                        ? activeConversation?.companyName || activeConversation?.email || ""
                        : "Direct chat with the Global Infotech India team"}
                  </p>
                </div>
              </div>
              {isVisitorMode && activeVisitor?.mobile && (
                <a
                  href={`tel:${activeVisitor.mobile.replace(/\s+/g, "")}`}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <Phone size={13} />
                  <span className="hidden sm:inline">{activeVisitor.mobile}</span>
                </a>
              )}
            </div>

            {/* Messages Canvas */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#f1f5f9] p-4 sm:p-5">
              {error && <ErrorText error={error} />}
              {isLoadingMessages ? (
                <Loading label="Loading messages..." />
              ) : messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((m, idx) => {
                  const isMine = isVisitorMode
                    ? m.senderType === "ADMIN"
                    : isAdmin
                      ? m.senderRole === "SUPER_ADMIN" || m.senderRole === "ADMIN"
                      : m.senderRole === "RESELLER";

                  return (
                    <div
                      key={m.id ?? m._id ?? `msg-${idx}`}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-xs sm:max-w-[70%] ${
                          isMine
                            ? "portal-primary-btn rounded-br-xs bg-blue-600 text-white"
                            : "rounded-bl-xs border border-slate-200 bg-white text-slate-900"
                        }`}
                      >
                        {!isMine && (
                          <p className="mb-0.5 text-[11px] font-semibold text-blue-600">
                            {m.senderName}
                          </p>
                        )}
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {m.message}
                        </p>
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                            isMine ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          <span>{formatTime(m.createdAt)}</span>
                          {isMine && <CheckCheck size={13} />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-slate-200 bg-white p-3 sm:px-4"
            >
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                maxLength={2000}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={!text.trim() || isSending}
                aria-label="Send message"
                className="portal-primary-btn inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Send size={16} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
