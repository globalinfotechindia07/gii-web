"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send, X } from "lucide-react";
import {
  getContactSettings,
  getVisitorChatMessages,
  sendVisitorChatMessage,
  startVisitorChatSession,
} from "../../services";

const STORAGE_KEY = "gii_visitor_chat_session";

function readCachedSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.sessionId && parsed?.fullName && parsed?.mobile) {
      return parsed;
    }
  } catch {
    // ignore malformed localStorage
  }
  return null;
}

function writeCachedSession(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.33-1.66a11.87 11.87 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.04-1.38l-.36-.22-3.76.99 1-3.66-.24-.38a9.87 9.87 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.91-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.9-9.89 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

const formatTime = (value) =>
  value
    ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

export default function FloatingSupportWidget() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [form, setForm] = useState({ fullName: "", mobile: "", reason: "" });
  const [formError, setFormError] = useState("");
  const bottomRef = useRef(null);

  const contactQuery = useQuery({
    queryKey: ["contactSettings"],
    queryFn: getContactSettings,
    staleTime: 60 * 1000,
  });

  const sessionQuery = useQuery({
    queryKey: ["visitorLocalSession"],
    queryFn: readCachedSession,
    staleTime: Infinity,
  });

  const cachedSession = sessionQuery.data;

  const chatQuery = useQuery({
    queryKey: ["visitorChatMessages", cachedSession?.sessionId],
    queryFn: () => getVisitorChatMessages(cachedSession.sessionId),
    enabled: Boolean(cachedSession?.sessionId),
    refetchInterval: open ? 3000 : 8000,
  });

  const startMutation = useMutation({
    mutationFn: (payload) => startVisitorChatSession(payload),
    onSuccess: (_res, variables) => {
      writeCachedSession(variables);
      queryClient.setQueryData(["visitorLocalSession"], variables);
      setFormError("");
    },
    onError: (err) => {
      setFormError(err?.response?.data?.message || "Could not start chat. Please try again.");
    },
  });

  const sendMutation = useMutation({
    mutationFn: (payload) => sendVisitorChatMessage(payload),
    onSuccess: () => {
      setText("");
      queryClient.invalidateQueries({
        queryKey: ["visitorChatMessages", cachedSession?.sessionId],
      });
    },
  });

  const messages = chatQuery.data?.messages || [];
  const unreadFromAdmin = Number(chatQuery.data?.session?.unreadByVisitor || 0);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [open, messages.length]);

  const rawPhone = contactQuery.data?.data?.phone || "+91 8788610181";
  const waDigits = rawPhone.replace(/\D/g, "") || "918788610181";
  const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    "Hello Global Infotech India, I would like to inquire about your services."
  )}`;

  const handleStartChat = (e) => {
    e.preventDefault();
    setFormError("");
    const sessionId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `gii-${Date.now()}-${Math.round(Math.random() * 1e6)}`;

    startMutation.mutate({
      sessionId,
      fullName: form.fullName.trim(),
      mobile: form.mobile.trim(),
      reason: form.reason.trim(),
    });
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !cachedSession?.sessionId || sendMutation.isPending) return;
    sendMutation.mutate({
      sessionId: cachedSession.sessionId,
      message: text.trim(),
    });
  };

  return (
    <>
      {/* Chat Popup Window */}
      {open && (
        <div className="fixed bottom-24 right-3 z-50 flex max-h-[78vh] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:bottom-28 sm:right-6 sm:w-[380px]">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#091B4C] to-[#0B2466] px-4 py-3.5 text-white">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">GII Live Support</p>
              <p className="truncate text-[11px] text-blue-100">
                {cachedSession
                  ? `${cachedSession.fullName} · ${cachedSession.mobile}`
                  : "Chat directly with our Admin team"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </div>

          {!cachedSession ? (
            /* Pre-chat Lead Capture Form */
            <form onSubmit={handleStartChat} className="space-y-3.5 overflow-y-auto p-4 sm:p-5">
              <p className="text-xs leading-relaxed text-slate-600">
                Please share your details below to start a real-time chat with our team.
              </p>
              {formError && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  required
                  minLength={2}
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  minLength={7}
                  placeholder="+91 98765 43210"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Reason for Chat *
                </label>
                <input
                  required
                  minLength={2}
                  list="visitor-chat-reasons"
                  placeholder="e.g. Product Demo, Reseller Inquiry, Support"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-600"
                />
                <datalist id="visitor-chat-reasons">
                  <option value="White-Label Reseller Inquiry" />
                  <option value="Product Demo Request" />
                  <option value="Custom Website / App Development" />
                  <option value="Pricing & Licensing" />
                  <option value="Technical Support" />
                </datalist>
              </div>
              <button
                type="submit"
                disabled={startMutation.isPending}
                className="w-full rounded-xl bg-gradient-to-r from-[#0B2466] to-[#16378F] px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
              >
                {startMutation.isPending ? "Starting chat..." : "Start Live Chat"}
              </button>
            </form>
          ) : (
            /* Live Chat Messages */
            <>
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2 text-[11px] font-medium text-slate-600">
                Topic: <span className="font-semibold text-slate-900">{cachedSession.reason}</span>
              </div>

              <div className="flex-1 space-y-2.5 overflow-y-auto bg-[#f1f5f9] p-3.5" style={{ minHeight: "240px", maxHeight: "340px" }}>
                {messages.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">
                    Welcome, {cachedSession.fullName}! Send a message and our Admin team will reply shortly.
                  </p>
                ) : (
                  messages.map((m, idx) => {
                    const isMine = m.senderType === "VISITOR";
                    return (
                      <div
                        key={m._id ?? `vmsg-${idx}`}
                        className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs shadow-xs sm:text-sm ${
                            isMine
                              ? "rounded-br-xs bg-[#0B2466] text-white"
                              : "rounded-bl-xs border border-slate-200 bg-white text-slate-900"
                          }`}
                        >
                          {!isMine && (
                            <p className="mb-0.5 text-[10px] font-bold text-[#DC2626]">
                              {m.senderName || "GII Admin"}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {m.message}
                          </p>
                          <p
                            className={`mt-1 text-right text-[10px] ${
                              isMine ? "text-blue-200" : "text-slate-400"
                            }`}
                          >
                            {formatTime(m.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
              >
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type your message..."
                  maxLength={2000}
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0B2466] focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sendMutation.isPending}
                  aria-label="Send message"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#DC2626] text-white transition hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Floating Bottom-Right Buttons: Live Chat + WhatsApp */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Open live support chat"
          title="Live Chat with Admin"
          className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#0B2466] to-[#16378F] text-white shadow-xl ring-2 ring-white transition hover:scale-105 sm:h-13 sm:w-13"
        >
          {open ? <X size={22} /> : <MessageSquare size={22} />}
          {!open && unreadFromAdmin > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white shadow">
              {unreadFromAdmin}
            </span>
          )}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl ring-2 ring-white transition hover:scale-105 hover:bg-[#1ebe5d] sm:h-13 sm:w-13"
        >
          <WhatsAppIcon />
        </a>
      </div>
    </>
  );
}
