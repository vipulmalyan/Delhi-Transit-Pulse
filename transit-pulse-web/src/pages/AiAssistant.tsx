import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Message = {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
};

const suggestedPrompts = [
  "Show active buses near Connaught Place",
  "Find buses going towards Airport",
  "Explain GTFS data format",
  "How many active buses right now?",
];

const mockResponses: Record<string, string> = {
  "show active buses near connaught place":
    "Scanning live telematics... Found 14 active vehicles operating near Connaught Place. Route 400 (Delayed: +2m), Route 505 (On-Time), and Route 522 (On-Time) are active. Average dwell time is 45s. I have pre-rendered the route vector indicators on the tracking canvas.",
  "find buses going towards airport":
    "Retrieving airport express details... There are currently 8 active buses on the Airport Express route (Route 502). Next arrival at Terminal 3 is scheduled in 12 minutes (Vehicle Registration DL-1PD-4309). Tracking vector is mapped.",
  "explain gtfs data format":
    "General Transit Feed Specification (GTFS) is a standard format for public transit schedules and geographical network layers. Delhi Transit Pulse ingests GTFS-Static data for schedules, and GTFS-Realtime feeds for live vehicle positions, trip updates, and transit alerts.",
  "how many active buses right now?":
    "Running database query on registered transit vehicle interfaces... 3,142 public buses are currently broadcasting telemetry packets to our central cluster within the NCT region. Average operations status: 94.2% Optimal.",
};

const defaultResponse =
  "I am Delhi Transit AI. I can query our GTFS-Realtime streams and help you monitor active vehicles, calculate routes, or fetch network intelligence. Please ask me about active buses, airport lines, or GTFS specs!";

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "bot",
      text: "System online. Delhi Transit AI at your service. Ask me anything about Delhi transit routes, real-time fleet operations, or GTFS data streams.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulate AI typing and responding
    setTimeout(() => {
      const cleanText = textToSend.toLowerCase().trim().replace(/[?.]/g, "");
      let replyText = mockResponses[cleanText];
      
      if (!replyText) {
        // Try fuzzy check
        const matchedKey = Object.keys(mockResponses).find(key => 
          cleanText.includes(key) || key.includes(cleanText)
        );
        replyText = matchedKey ? mockResponses[matchedKey] : defaultResponse;
      }

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1200);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <div className="page-container ai-page">
      <div className="page-header">
        <h1 className="page-title">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-cyan)" }}>
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          AI Fleet Assistant
        </h1>
        <p className="page-subtitle">Conversational transit operations engine powered by neural intelligence grids.</p>
      </div>

      <div className="ai-card">
        {/* Header */}
        <div className="ai-header">
          <div className="ai-header-title">
            <span className="ai-header-dot" />
            Transit Intelligence Core (V2)
          </div>
          <span style={{ fontSize: "0.68rem", fontWeight: 700, textTransform: "uppercase", color: "var(--accent-cyan)", letterSpacing: "0.05em" }}>
            Secure Telematics Stream
          </span>
        </div>

        {/* Message Panel */}
        <div className="ai-message-list" ref={scrollRef}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              className={`ai-message-wrapper ${msg.sender}`}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="ai-avatar">
                {msg.sender === "bot" ? "AI" : "OP"}
              </div>
              <div className="ai-message-bubble">
                <p>{msg.text}</p>
                <span style={{ fontSize: "0.6rem", display: "block", textAlign: "right", marginTop: "4px", color: "var(--text-muted)" }}>
                  {msg.timestamp}
                </span>
              </div>
            </motion.div>
          ))}

          {/* Typing Indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                className="ai-message-wrapper bot"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="ai-avatar">AI</div>
                <div className="ai-message-bubble" style={{ background: "rgba(255,255,255,0.01)" }}>
                  <div className="ai-typing-indicator">
                    <span className="ai-typing-dot" />
                    <span className="ai-typing-dot" />
                    <span className="ai-typing-dot" />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Prompts Panel */}
        <div className="ai-prompts-row">
          {suggestedPrompts.map((prompt, i) => (
            <button
              key={i}
              className="ai-prompt-pill"
              onClick={() => handleSend(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Form Input */}
        <form className="ai-input-form" onSubmit={handleFormSubmit}>
          <input
            type="text"
            className="ai-input-box"
            placeholder="Query transit status, route details or ask system specs..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="ai-send-btn" aria-label="Send message">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
