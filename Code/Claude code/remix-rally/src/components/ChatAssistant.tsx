import { motion, AnimatePresence } from "motion/react";
import { useState, useRef, useEffect } from "react";
import {
  Send,
  MapPin,
  Calendar,
  Trophy,
  ChevronRight,
  Mic,
  Sparkles,
  Bot,
} from "lucide-react";

type Message = {
  id: string;
  sender: "user" | "assistant";
  text?: string;
  widget?: "welcome" | "challenge" | "events" | "typing";
};

export function ChatAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", sender: "assistant", widget: "welcome" },
  ]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;
    try {
      if (navigator.vibrate) navigator.vibrate(10);
    } catch (e) {
      // Ignore vibration errors in sandboxed iframes
    }

    const newUserMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text,
    };
    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue("");

    const typingId = Date.now().toString() + "-typing";
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: typingId, sender: "assistant", widget: "typing" },
      ]);

      setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== typingId));

        let responseMsg: Message = {
          id: Date.now().toString(),
          sender: "assistant",
          text: "I can help with that!",
        };

        if (
          text.toLowerCase().includes("game") ||
          text.toLowerCase().includes("play") ||
          text.toLowerCase().includes("badminton") ||
          text.toLowerCase().includes("tennis")
        ) {
          responseMsg = {
            id: Date.now().toString(),
            sender: "assistant",
            text: "Here are some upcoming games you can join:",
            widget: "events",
          };
        } else if (
          text.toLowerCase().includes("challenge") ||
          text.toLowerCase().includes("steps")
        ) {
          responseMsg = {
            id: Date.now().toString(),
            sender: "assistant",
            text: "The Company Stepathon is active right now!",
            widget: "challenge",
          };
        } else {
          responseMsg.text =
            "I'm your Rally assistant. Try asking me to find a game, show challenges, or start a coffee roulette!";
        }

        setMessages((prev) => [...prev, responseMsg]);
        try {
          if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
        } catch (e) {
          // Ignore vibration errors in sandboxed iframes
        }
      }, 1200);
    }, 400);
  };

  return (
    <div className="flex flex-col h-full relative bg-transparent">
      <div className="flex-1 overflow-y-auto no-scrollbar pt-4 pb-24 px-4 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"} max-w-full`}
            >
              {msg.sender === "assistant" && (
                <div className="flex items-center gap-2 mb-2 px-1">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary-light flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-[12px] font-bold text-brand-muted">
                    Rally AI
                  </span>
                </div>
              )}
              {msg.text && (
                <div
                  className={`px-4 py-3 rounded-[20px] text-[15px] max-w-[85%] leading-relaxed elevation-1 ${
                    msg.sender === "user"
                      ? "bg-brand-onyx text-white rounded-tr-sm font-medium"
                      : "bg-brand-paper text-brand-ink rounded-tl-sm border border-brand-border"
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {msg.widget === "typing" && (
                <div className="bg-brand-paper px-4 py-3.5 rounded-[20px] rounded-tl-sm flex gap-1.5 items-center elevation-1 border border-brand-border">
                  <motion.div
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                    className="w-1.5 h-1.5 bg-brand-primary rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: 0.2 }}
                    className="w-1.5 h-1.5 bg-brand-primary rounded-full"
                  />
                  <motion.div
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: 0.4 }}
                    className="w-1.5 h-1.5 bg-brand-primary rounded-full"
                  />
                </div>
              )}

              {msg.widget === "welcome" && (
                <div className="space-y-3 w-full mt-2">
                  <div className="bg-gradient-to-br from-white to-brand-surface p-5 rounded-[24px] rounded-tl-sm elevation-1 border border-brand-border relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-2xl -mr-8 -mt-8" />
                    <p className="text-brand-ink text-[14px] leading-relaxed font-medium relative z-10">
                      Hi Andhika! I'm your Rally AI assistant. You have 2
                      pending invites and the Stepathon ends in 3 days. What
                      would you like to do?
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {["Find a game", "Log steps", "Leaderboard"].map((chip) => (
                      <motion.button
                        key={chip}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSend(chip)}
                        className="bg-brand-paper border border-brand-primary/20 px-4 py-2.5 rounded-full text-[13px] font-bold text-brand-primary shadow-sm hover:bg-brand-primary-light transition-colors"
                      >
                        {chip}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {msg.widget === "challenge" && (
                <div className="w-full bg-brand-paper rounded-[24px] p-5 elevation-1 border border-brand-border">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] font-bold tracking-widest uppercase text-brand-primary">
                        Company Challenge
                      </span>
                      <h3 className="text-lg font-black mt-1 text-brand-ink">
                        Q3 Stepathon
                      </h3>
                    </div>
                    <div className="bg-brand-primary-light p-2.5 rounded-full">
                      <Trophy className="w-5 h-5 text-brand-primary" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-[13px]">
                      <span className="text-brand-muted font-bold">
                        Your progress
                      </span>
                      <span className="font-bold text-brand-ink">
                        42k / 100k
                      </span>
                    </div>
                    <div className="h-2 bg-brand-surface rounded-full overflow-hidden inset-shadow-sm">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "42.5%" }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-brand-primary rounded-full"
                      />
                    </div>
                    <button className="w-full mt-4 py-3 rounded-full bg-brand-primary text-white font-bold text-sm shadow-md shadow-brand-primary/20 hover:opacity-90 transition-opacity">
                      Log Steps
                    </button>
                  </div>
                </div>
              )}

              {msg.widget === "events" && (
                <div className="w-full space-y-3">
                  {[
                    {
                      title: "Tennis Doubles",
                      loc: "Indira Nagar",
                      time: "Today, 6 PM",
                      tag: "High match",
                    },
                    {
                      title: "Basketball Pickup",
                      loc: "Central Court",
                      time: "Tomorrow, 7 AM",
                      tag: "Open",
                    },
                  ].map((evt, i) => (
                    <div
                      key={i}
                      className="w-full bg-brand-paper rounded-[20px] p-4 elevation-1 flex justify-between items-center group cursor-pointer border border-brand-border"
                    >
                      <div>
                        <h4 className="font-bold text-[15px] text-brand-ink mb-1.5">
                          {evt.title}
                        </h4>
                        <div className="flex gap-3 text-[12px] text-brand-muted font-semibold">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-brand-primary" />{" "}
                            {evt.time}
                          </span>
                        </div>
                        <div className="flex gap-3 text-[12px] text-brand-muted font-semibold mt-1">
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-brand-primary" />{" "}
                            {evt.loc}
                          </span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-brand-primary-light flex items-center justify-center text-brand-primary transition-colors">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area within the widget */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-brand-surface via-brand-surface to-transparent z-20">
        <div className="bg-brand-paper rounded-full flex items-center gap-2 px-2 py-1.5 shadow-md border border-brand-border/50">
          <button className="p-2 text-brand-muted hover:text-brand-primary transition-colors rounded-full">
            <Mic className="w-5 h-5" />
          </button>
          <input
            type="text"
            placeholder="Ask your coach..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend(inputValue)}
            className="flex-1 bg-transparent border-none outline-none text-brand-ink placeholder:text-brand-muted text-[14px] font-medium min-w-0"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSend(inputValue)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
              inputValue.trim()
                ? "bg-brand-primary text-white shadow-md shadow-brand-primary/30"
                : "bg-brand-surface text-brand-muted"
            }`}
          >
            <Send className="w-4 h-4 ml-0.5" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
