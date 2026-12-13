import {
  Plus,
  Search,
  Send,
  X,
} from "lucide-react";
import { apiRequest, navigate } from "../../utils";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "../../components/BrandLogo";
import { CroppedImage } from "../../components/CroppedImage";
import { crop } from "../../data/catalog";

export function ChatbotPage() {
  const [messages, setMessages] = useState([
    ["assistant", "Ayubowan! How can I help you with your furniture order today?"],
    ["user", "I'd like to check the shipping cost for Kandy."],
    ["assistant", "Delivery to Kandy for the Maharaja Bed Frame is LKR 4,500. Would you like me to add this to your quote?"],
  ]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [suggestions, setSuggestions] = useState(["Track My Order", "Find Teak Furniture", "Check Production", "Help with Payment"]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [messages, isThinking]);
  const startNewChat = () => {
    setMessages((rows) => rows.slice(0, 1));
    setInput("");
    setSuggestions(["Track My Order", "Find Teak Furniture", "Check Production", "Help with Payment"]);
  };
  const send = async (text) => {
    const message = text.trim();
    if (!message || isThinking) return;
    setMessages((rows) => [...rows, ["user", message]]);
    setInput("");
    setIsThinking(true);

    try {
      const result = await apiRequest("/api/ai/chat", { method: "POST", body: JSON.stringify({ message, context: { role: "customer", page: "chatbot" } }) });
      setMessages((rows) => [...rows, ["assistant", result.reply || "I can help with WoodVerse orders and support."]]);
      if (Array.isArray(result.suggestions) && result.suggestions.length) setSuggestions(result.suggestions);
    } catch {
      setMessages((rows) => [...rows, ["assistant", "I can help with product search, delivery estimates, payment options, vendor contact, order tracking, and stock/manufacturing decisions."]]);
      setSuggestions(["Track My Order", "Search Products", "Check Stock", "Contact Support"]);
    } finally {
      setIsThinking(false);
    }
  };
  return (
    <main className="page-shell grid grid-cols-[230px_minmax(0,1fr)_260px] gap-4 py-3 max-lg:h-[calc(100svh-170px)] max-lg:min-h-[400px] max-lg:grid-cols-1 lg:h-[calc(100svh-112px)] lg:min-h-[520px] lg:py-7">
      <aside className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#202624] max-lg:hidden"><h1><BrandLogo imageClassName="h-9 w-9" textClassName="text-xl text-forest dark:text-emerald-200" subtitle="Assistant" subtitleClassName="text-sm font-bold text-slate-500 dark:text-stone-400" /></h1><button onClick={startNewChat} className="mt-8 flex w-full min-w-0 items-center justify-center gap-2 rounded-lg bg-forest px-3 py-3 font-bold leading-tight text-white"><Plus className="h-5 w-5 shrink-0" /> <span className="min-w-0 break-words">New Chat</span></button></aside>
      <section className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-[#202624]">
        <header className="flex min-w-0 items-center justify-between gap-4 border-b border-slate-200 p-3 dark:border-slate-700"><h2><BrandLogo imageClassName="h-8 w-8" textClassName="text-xl text-forest dark:text-emerald-200" subtitle="Assistant" subtitleClassName="text-xs font-bold text-slate-500 dark:text-stone-400" /></h2><div className="flex shrink-0 items-center gap-2"><button onClick={startNewChat} className="flex min-h-10 items-center gap-1 rounded-lg border border-slate-200 px-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-stone-200 dark:hover:bg-slate-800"><Plus className="h-4 w-4" /><span>New chat</span></button><button className="shrink-0" onClick={() => navigate("/")} aria-label="Close chat"><X /></button></div></header>
        <div className="grid min-h-0 content-start gap-3 overflow-y-auto overscroll-contain bg-[#fffdf9] p-3 sm:gap-4 sm:p-4 dark:bg-[#1d2422]" aria-live="polite">
          <div className="grid grid-cols-2 gap-2 sm:gap-3">{suggestions.map((prompt) => <button onClick={() => send(prompt)} key={prompt} className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-emerald-200 px-2.5 py-2 text-left text-sm font-bold leading-snug text-forest hover:bg-emerald-50 sm:px-4 sm:py-3 dark:border-emerald-900 dark:text-emerald-200 dark:hover:bg-emerald-950/30"><Search className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" /><span className="min-w-0 break-words">{prompt}</span></button>)}</div>
          {messages.map(([role, text], index) => <article key={index} className={`max-w-[92%] min-w-0 sm:max-w-[78%] ${role === "user" ? "justify-self-end" : ""}`}><p className={`break-words rounded-lg p-3 leading-relaxed sm:p-4 ${role === "user" ? "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-stone-100" : "bg-[#E7F2EB] text-[#173E31] dark:bg-[#24453A] dark:text-emerald-50"}`}>{text}</p><time className="text-xs text-slate-500 dark:text-stone-400">10:02 AM</time></article>)}
          {isThinking && <article className="max-w-[78%] min-w-0"><p className="break-words rounded-lg bg-[#E7F2EB] p-3 leading-relaxed text-[#173E31] sm:p-4 dark:bg-[#24453A] dark:text-emerald-50">Checking WoodVerse AI service...</p><time className="text-xs text-slate-500 dark:text-stone-400">Now</time></article>}
          <div ref={messagesEndRef} />
        </div>
        <form onSubmit={(event) => { event.preventDefault(); send(input); }} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-slate-200 bg-white p-3 sm:gap-3 dark:border-slate-700 dark:bg-[#202624]"><input value={input} onChange={(event) => setInput(event.target.value)} className="min-h-12 min-w-0 rounded-lg border border-slate-200 bg-blue-50 px-3 text-slate-900 outline-none placeholder:text-slate-500 focus:border-forest focus:ring-2 focus:ring-forest/20 sm:px-4 dark:border-slate-700 dark:bg-[#1d2422] dark:text-stone-100 dark:placeholder:text-stone-400" placeholder="Type your message..." /><button type="submit" disabled={isThinking || !input.trim()} aria-label="Send message" className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-forest text-white disabled:cursor-not-allowed disabled:bg-slate-400"><Send className="h-5 w-5" /></button></form>
      </section>
      <aside className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-[#202624] max-lg:hidden"><h2 className="text-xl font-bold">Active Order</h2><div className="mt-3 overflow-hidden rounded-lg"><CroppedImage crop={crop.bed} src="/assets/bedroom-soft-neutral.webp" label="Active order" className="h-40" /></div><button onClick={() => navigate("/cart")} className="mt-3 w-full rounded-md bg-forest py-3 font-bold text-white">Open Cart</button></aside>
    </main>
  );
}

