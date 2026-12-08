import React, { useEffect, useRef, useState } from "react";
import "./SupportChatbot.css";

const STORAGE_KEY = "tradex-support-chats-v1";
const EMPTY_MESSAGES = [];
const suggestions = [
  "How does the sample watchlist work?",
  "Are these real market prices?",
  "How do I place a demo order?",
  "Where can I see my holdings?",
  "How do I change the watchlist?",
];
const welcome = "Hi! I’m the TradeX support assistant. Ask me how the demo website, watchlist, and portfolio work.";
const apiBase = (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

function readChats() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((chat) => Array.isArray(chat.messages)) : [];
  } catch { return []; }
}

function makeChat() {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title: "New chat", updatedAt: Date.now(), messages: [{ role: "assistant", content: welcome }] };
}

export default function SupportChatbot() {
  const [chats, setChats] = useState(readChats);
  const [activeId, setActiveId] = useState(() => readChats()[0]?.id || "");
  const [open, setOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(true);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState(null);
  const [error, setError] = useState("");
  const messagesRef = useRef(null);
  const activeChat = chats.find((chat) => chat.id === activeId);
  const messages = activeChat?.messages || EMPTY_MESSAGES;

  useEffect(() => {
    if (!activeId) {
      const chat = makeChat();
      setChats([chat]);
      setActiveId(chat.id);
    }
  }, [activeId]);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats.slice(0, 30))); }, [chats]);
  useEffect(() => { messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);
  useEffect(() => {
    fetch(`${apiBase}/api/support/status`).then((response) => response.json()).then((data) => setConfigured(Boolean(data.configured))).catch(() => setConfigured(false));
  }, []);

  function updateChat(id, transform) {
    setChats((previous) => previous.map((chat) => chat.id === id ? { ...transform(chat), updatedAt: Date.now() } : chat).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 30));
  }

  function startNewChat() {
    const chat = makeChat();
    setChats((previous) => [chat, ...previous].slice(0, 30));
    setActiveId(chat.id);
    setError("");
    setHistoryOpen(false);
  }

  async function sendMessage(value = input) {
    const content = value.trim();
    if (!content || busy || !activeId) return;
    const chatId = activeId;
    const next = [...messages, { role: "user", content }];
    updateChat(chatId, (chat) => ({ ...chat, title: chat.title === "New chat" ? content.slice(0, 48) : chat.title, messages: next }));
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`${apiBase}/api/support/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.filter((message) => ["user", "assistant"].includes(message.role) && message.content !== welcome).slice(-16).map((message) => ({ role: message.role === "assistant" ? "model" : "user", text: message.content })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The support assistant could not respond. Please try again.");
      updateChat(chatId, (chat) => ({ ...chat, messages: [...chat.messages, { role: "assistant", content: data.reply }] }));
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <div className="tradex-chatbot">
    {open && <section className="tradex-chat-panel" aria-label="TradeX support chat">
      <header className="tradex-chat-header">
        <img src="/tradex-chat-emblem.png" alt="" />
        <div><strong>TradeX Support</strong><span><i className={configured === false ? "is-offline" : ""} />{configured === false ? "Setup needed" : "Gemini support"}</span></div>
        <button className="tradex-chat-close" type="button" aria-label="Close chat" onClick={() => setOpen(false)}>×</button>
      </header>
      <div className="tradex-chat-toolbar"><button type="button" onClick={startNewChat}>＋ New chat</button><button type="button" aria-expanded={historyOpen} onClick={() => setHistoryOpen(!historyOpen)}>Past chats ({chats.length})</button></div>
      {historyOpen && <div className="tradex-chat-history">{chats.length ? chats.map((chat) => <button className={`tradex-history-item ${chat.id === activeId ? "active" : ""}`} type="button" key={chat.id} onClick={() => { setActiveId(chat.id); setHistoryOpen(false); setError(""); }}><span>{chat.title}</span><small>{new Date(chat.updatedAt).toLocaleDateString()}</small></button>) : <p className="tradex-history-empty">Your chats will appear here.</p>}</div>}
      <div className="tradex-chat-messages" ref={messagesRef} aria-live="polite">{messages.map((message, index) => <div className={`tradex-chat-message from-${message.role}`} key={`${activeId}-${index}`}>{message.content}</div>)}{busy && <div className="tradex-chat-message from-assistant chat-thinking">Thinking…</div>}</div>
      <div className="tradex-chat-suggestions-heading"><span>Quick questions</span><button type="button" aria-label={suggestionsOpen ? "Hide suggestions" : "Show suggestions"} aria-expanded={suggestionsOpen} onClick={() => setSuggestionsOpen((shown) => !shown)}>{suggestionsOpen ? "⌄" : "⌃"}</button></div>
      {suggestionsOpen && !busy && <div className="tradex-chat-suggestions" aria-label="Quick questions">{suggestions.map((question) => <button type="button" key={question} onClick={() => sendMessage(question)}>{question}</button>)}</div>}
      {error && <div className="tradex-chat-error" role="alert">{error}{configured === false && <> Add <code>GEMINI_API_KEY</code> to <code>backend/.env</code>, then restart the backend.</>}</div>}
      <form className="tradex-chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><textarea aria-label="Message TradeX support" rows="1" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="Ask a quick question…" /><button type="submit" disabled={busy || !input.trim()} aria-label="Send message">↑</button></form>
      <p className="tradex-chat-privacy">Chat history stays in this browser. Messages are sent to Google Gemini. Don’t share passwords or account details.</p>
    </section>}
    <button className={`tradex-chat-launcher ${open ? "is-open" : ""}`} type="button" aria-label={open ? "Close Chat here" : "Open Chat here"} onClick={() => setOpen(!open)}>{open ? "×" : <><img src="/tradex-chat-emblem.png" alt="" /><span>Chat here</span></>}</button>
  </div>;
}

