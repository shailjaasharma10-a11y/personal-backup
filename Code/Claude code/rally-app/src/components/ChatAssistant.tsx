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
    if (navigator.vibrate) navigator.vibrate(10);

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
            "I'm your Rally assistant. Try asking me to find a game, show challenges, or browse clubs!";
        }

        setMessages((prev) => [...prev, responseMsg]);
        if (navigator.vibrate) navigator.vibrate([10, 30, 10]);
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
              {msg.text && (
                <div
                  className={`flex items-end gap-2 max-w-[88%] ${
                    msg.sender === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  {msg.sender === "assistant" && (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-[#3FB57F] flex items-center justify-center text-white shrink-0 shadow-md shadow-brand-primary/20 ring-2 ring-white">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div
                    className={`px-4 py-3 rounded-[20px] text-[15px] leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-brand-primary text-white rounded-br-md font-medium shadow-md shadow-brand-primary/20"
                        : "bg-white text-brand-ink rounded-bl-md border border-brand-border/60 shadow-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              )}

              {msg.widget === "typing" && (
                <div className="flex items-end gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-[#3FB57F] flex items-center justify-center text-white shrink-0 shadow-md shadow-brand-primary/20 ring-2 ring-white">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white px-4 py-3.5 rounded-[20px] rounded-bl-md flex gap-1.5 items-center border border-brand-border/60 shadow-sm">
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1.2 }}
                      className="w-1.5 h-1.5 bg-brand-muted rounded-full"
                    />
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.2,
                        delay: 0.2,
                      }}
                      className="w-1.5 h-1.5 bg-brand-muted rounded-full"
                    />
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.2,
                        delay: 0.4,
                      }}
                      className="w-1.5 h-1.5 bg-brand-muted rounded-full"
                    />
                  </div>
                </div>
              )}

              {msg.widget === "welcome" && (
                <div className="space-y-3 w-full">
                  <div className="flex flex-col items-center text-center pt-2 pb-4">
                    <div className="relative mb-3">
                      <motion.div
                        animate={{
                          scale: [1, 1.15, 1],
                          opacity: [0.4, 0, 0.4],
                        }}
                        transition={{ repeat: Infinity, duration: 2.4 }}
                        className="absolute inset-0 rounded-2xl bg-brand-primary"
                      />
                      <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-primary to-[#3FB57F] flex items-center justify-center text-white shadow-lg shadow-brand-primary/30 ring-2 ring-white">
                        <Sparkles className="w-7 h-7" />
                      </div>
                    </div>
                    <h3 className="text-[18px] font-black text-brand-ink">
                      Hey Andhika 👋
                    </h3>
                    <p className="text-[13px] text-brand-muted font-medium max-w-[240px] mt-1">
                      I'm your Rally Coach. I can find games, track challenges,
                      and discover clubs for you.
                    </p>
                  </div>
                  <div className="flex items-end gap-2 max-w-[88%]">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-[#3FB57F] flex items-center justify-center text-white shrink-0 shadow-md shadow-brand-primary/20 ring-2 ring-white">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div className="bg-white px-4 py-3 rounded-[20px] rounded-bl-md border border-brand-border/60 shadow-sm">
                      <p className="text-brand-ink text-[14px] leading-relaxed font-medium">
                        You have 2 pending invites and the Stepathon ends in 3
                        days. What would you like to do?
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1 pl-9">
                    {["Find a game", "Log steps", "Leaderboard"].map((chip) => (
                      <motion.button
                        key={chip}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSend(chip)}
                        className="bg-white border border-brand-border px-4 py-2.5 rounded-full text-[13px] font-bold text-brand-primary shadow-sm hover:bg-brand-primary-light transition-colors"
                      >
                        {chip}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {msg.widget === "challenge" && (
                <div className="w-full bg-white rounded-[24px] p-5 elevation-1 border border-brand-border">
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
                      className="w-full bg-white rounded-[20px] p-4 elevation-1 flex justify-between items-center group cursor-pointer border border-brand-border"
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
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2.5 px-0.5">
          {["Find a game", "Show challenges", "Browse clubs", "My RSVPs"].map(
            (chip) => (
              <motion.button
                key={chip}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend(chip)}
                className="shrink-0 bg-white border border-brand-border px-3.5 py-2 rounded-full text-[12px] font-bold text-brand-primary shadow-sm hover:bg-brand-primary-light transition-colors"
              >
                {chip}
              </motion.button>
            ),
          )}
        </div>
        <div className="bg-white rounded-full flex items-center gap-2 px-2 py-1.5 shadow-lg shadow-brand-ink/5 border border-brand-border">
          <button className="p-2 text-brand-muted hover:text-brand-primary transition-colors rounded-full">
            <Mic className="w-5 h-5" />
          </button>
          <input
            type="text"
            placeholder="Ask Rally Coach anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend(inputValue)}
            className="flex-1 bg-transparent border-none outline-none text-brand-ink placeholder:text-brand-muted text-[14px] font-medium min-w-0"
          />
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => handleSend(inputValue)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shrink-0 ${
              inputValue.trim()
                ? "bg-gradient-to-br from-brand-primary to-[#3FB57F] text-white shadow-md shadow-brand-primary/30"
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
