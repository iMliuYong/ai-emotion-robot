import React from "react";
import ReactDOM from "react-dom/client";
import { Activity, Bot, HeartPulse, RotateCcw, Send, ShieldCheck, Sparkles } from "lucide-react";
import "./styles.css";

type EmotionLabel = "calm" | "joy" | "sadness" | "anger" | "anxiety" | "fatigue" | "loneliness" | "unknown";

interface Message {
  id: string;
  role: "user" | "robot";
  text: string;
}

interface ChatResponse {
  reply: {
    text: string;
    suggestedAction: "listen" | "grounding" | "celebrate" | "deescalate" | "safety";
    robotMotion: "idle" | "nod" | "soft_wave" | "slow_breathe" | "alert";
  };
  signal: {
    label: EmotionLabel;
    confidence: number;
    valence: number;
    arousal: number;
    riskLevel: "none" | "low" | "high";
  };
  state: {
    mood: EmotionLabel;
    valence: number;
    arousal: number;
    trust: number;
    turns: number;
  };
  sessionId: string;
}

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8787";
const sessionId = crypto.randomUUID();

const emotionText: Record<EmotionLabel, string> = {
  calm: "平静",
  joy: "愉悦",
  sadness: "低落",
  anger: "生气",
  anxiety: "焦虑",
  fatigue: "疲惫",
  loneliness: "孤独",
  unknown: "识别中"
};

const actionText = {
  listen: "倾听",
  grounding: "回到当下",
  celebrate: "正向强化",
  deescalate: "降温",
  safety: "安全支持"
};

const starterMessages: Message[] = [
  {
    id: "welcome",
    role: "robot",
    text: "你好，我是你的情绪陪伴机器人原型。今天你的心情更接近平静、焦虑、开心，还是有点说不清？"
  }
];

function App() {
  const [messages, setMessages] = React.useState<Message[]>(starterMessages);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [snapshot, setSnapshot] = React.useState<ChatResponse | null>(null);

  const sendMessage = async () => {
    const message = input.trim();
    if (!message || busy) return;

    setBusy(true);
    setInput("");
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", text: message }]);

    try {
      const response = await fetch(`${apiUrl}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message })
      });

      if (!response.ok) throw new Error("API request failed");

      const data = (await response.json()) as ChatResponse;
      setSnapshot(data);
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "robot", text: data.reply.text }]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "robot",
          text: "我暂时连不上后端服务。请确认 API 已在 8787 端口运行。"
        }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setMessages(starterMessages);
    setSnapshot(null);
    setInput("");
    await fetch(`${apiUrl}/api/session/${sessionId}/reset`, { method: "POST" }).catch(() => undefined);
  };

  const mood = snapshot?.state.mood ?? "calm";
  const confidence = Math.round((snapshot?.signal.confidence ?? 0.42) * 100);
  const trust = Math.round((snapshot?.state.trust ?? 0.45) * 100);
  const arousal = Math.round((snapshot?.state.arousal ?? 0.25) * 100);
  const valence = Math.round(((snapshot?.state.valence ?? 0) + 1) * 50);

  return (
    <main className="app-shell">
      <section className="companion-panel" aria-label="Companion status">
        <div className="brand-row">
          <span className="brand-mark">
            <Bot size={22} />
          </span>
          <div>
            <h1>AI Emotion Robot</h1>
            <p>开源情绪陪伴机器人</p>
          </div>
        </div>

        <div className="robot-stage">
          <img src="/companion-robot.png" alt="AI emotional companion robot" />
          <span className={`pulse pulse-${snapshot?.reply.robotMotion ?? "idle"}`} />
        </div>

        <div className="status-grid">
          <Metric icon={<HeartPulse size={18} />} label="情绪" value={emotionText[mood]} />
          <Metric icon={<Sparkles size={18} />} label="策略" value={actionText[snapshot?.reply.suggestedAction ?? "listen"]} />
          <Metric icon={<Activity size={18} />} label="唤醒度" value={`${arousal}%`} />
          <Metric icon={<ShieldCheck size={18} />} label="可信度" value={`${trust}%`} />
        </div>

        <div className="meters" aria-label="Emotion meters">
          <Meter label="积极度" value={valence} tone="coral" />
          <Meter label="强度" value={arousal} tone="teal" />
          <Meter label="置信度" value={confidence} tone="blue" />
        </div>
      </section>

      <section className="chat-panel" aria-label="Chat">
        <header className="chat-header">
          <div>
            <span className="eyebrow">Session</span>
            <h2>情绪对话</h2>
          </div>
          <button className="icon-button" type="button" onClick={reset} aria-label="重置会话" title="重置会话">
            <RotateCcw size={18} />
          </button>
        </header>

        <div className="messages">
          {messages.map((message) => (
            <article className={`message ${message.role}`} key={message.id}>
              <span>{message.role === "robot" ? "Robot" : "You"}</span>
              <p>{message.text}</p>
            </article>
          ))}
          {busy ? (
            <article className="message robot thinking">
              <span>Robot</span>
              <p>正在感知情绪...</p>
            </article>
          ) : null}
        </div>

        <form
          className="composer"
          onSubmit={(event) => {
            event.preventDefault();
            void sendMessage();
          }}
        >
          <textarea
            value={input}
            rows={2}
            placeholder="输入你现在想说的话"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void sendMessage();
              }
            }}
          />
          <button className="send-button" type="submit" disabled={!input.trim() || busy} aria-label="发送">
            <Send size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="metric">
      <span className="metric-icon">{icon}</span>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Meter({ label, value, tone }: { label: string; value: number; tone: "coral" | "teal" | "blue" }) {
  return (
    <label className="meter">
      <span>
        {label}
        <strong>{value}%</strong>
      </span>
      <i className={`meter-track ${tone}`}>
        <b style={{ width: `${Math.max(4, Math.min(100, value))}%` }} />
      </i>
    </label>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
