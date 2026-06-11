export type EmotionLabel =
  | "calm"
  | "joy"
  | "sadness"
  | "anger"
  | "anxiety"
  | "fatigue"
  | "loneliness"
  | "unknown";

export type RiskLevel = "none" | "low" | "high";

export interface EmotionSignal {
  label: EmotionLabel;
  confidence: number;
  valence: number;
  arousal: number;
  matchedTerms: string[];
  riskLevel: RiskLevel;
}

export interface CompanionState {
  mood: EmotionLabel;
  valence: number;
  arousal: number;
  trust: number;
  turns: number;
}

export interface CompanionReply {
  text: string;
  suggestedAction: "listen" | "grounding" | "celebrate" | "deescalate" | "safety";
  robotMotion: "idle" | "nod" | "soft_wave" | "slow_breathe" | "alert";
}

const lexicon: Record<EmotionLabel, string[]> = {
  joy: ["开心", "高兴", "快乐", "兴奋", "不错", "喜欢", "love", "happy", "great"],
  sadness: ["难过", "伤心", "失落", "哭", "崩溃", "低落", "sad", "depressed", "down"],
  anger: ["生气", "愤怒", "烦死", "火大", "讨厌", "angry", "furious", "hate"],
  anxiety: ["焦虑", "紧张", "害怕", "担心", "慌", "压力", "anxious", "worried", "panic"],
  fatigue: ["累", "疲惫", "困", "没精神", "burned out", "tired", "exhausted"],
  loneliness: ["孤独", "没人懂", "一个人", "孤单", "lonely", "alone"],
  calm: ["平静", "还好", "稳定", "放松", "calm", "fine", "okay"],
  unknown: []
};

const emotionShape: Record<EmotionLabel, Pick<EmotionSignal, "valence" | "arousal">> = {
  joy: { valence: 0.72, arousal: 0.56 },
  sadness: { valence: -0.62, arousal: 0.28 },
  anger: { valence: -0.58, arousal: 0.78 },
  anxiety: { valence: -0.46, arousal: 0.72 },
  fatigue: { valence: -0.34, arousal: 0.18 },
  loneliness: { valence: -0.52, arousal: 0.32 },
  calm: { valence: 0.2, arousal: 0.2 },
  unknown: { valence: 0, arousal: 0.35 }
};

const highRiskTerms = ["自杀", "不想活", "结束生命", "伤害自己", "suicide", "kill myself", "self harm"];
const lowRiskTerms = ["活着没意思", "撑不下去", "绝望", "hopeless", "can't go on"];

export const initialCompanionState = (): CompanionState => ({
  mood: "calm",
  valence: 0,
  arousal: 0.25,
  trust: 0.45,
  turns: 0
});

export function analyzeEmotion(input: string): EmotionSignal {
  const normalized = input.trim().toLowerCase();
  const riskLevel = detectRisk(normalized);
  let best: EmotionLabel = "unknown";
  let bestMatches: string[] = [];

  for (const [label, terms] of Object.entries(lexicon) as Array<[EmotionLabel, string[]]>) {
    const matches = terms.filter((term) => normalized.includes(term.toLowerCase()));
    if (matches.length > bestMatches.length) {
      best = label;
      bestMatches = matches;
    }
  }

  const confidence = Math.min(0.95, bestMatches.length * 0.28 + (best === "unknown" ? 0.15 : 0.36));
  const shape = emotionShape[best];

  return {
    label: best,
    confidence,
    valence: shape.valence,
    arousal: shape.arousal,
    matchedTerms: bestMatches,
    riskLevel
  };
}

export function updateCompanionState(previous: CompanionState, signal: EmotionSignal): CompanionState {
  const smoothing = 0.68;

  return {
    mood: signal.label === "unknown" ? previous.mood : signal.label,
    valence: round(previous.valence * smoothing + signal.valence * (1 - smoothing)),
    arousal: round(previous.arousal * smoothing + signal.arousal * (1 - smoothing)),
    trust: round(Math.min(1, previous.trust + 0.035)),
    turns: previous.turns + 1
  };
}

export function composeCompanionReply(input: string, signal: EmotionSignal, state: CompanionState): CompanionReply {
  if (signal.riskLevel === "high") {
    return {
      text: "我听见你现在很危险、也很痛苦。请立刻联系身边可信的人，或拨打当地紧急电话寻求实时帮助。我可以继续陪你把当下这一分钟撑过去，但你不需要一个人扛着。",
      suggestedAction: "safety",
      robotMotion: "alert"
    };
  }

  const replies: Record<EmotionLabel, CompanionReply> = {
    joy: {
      text: "听起来这件事让你亮起来了。要不要把这个开心的瞬间记下来？以后低落的时候，它会是一颗很有用的小锚点。",
      suggestedAction: "celebrate",
      robotMotion: "soft_wave"
    },
    sadness: {
      text: "我在这里。你可以慢一点说，先不用急着解决它。现在最重的那一部分，是委屈、失望，还是没人理解？",
      suggestedAction: "listen",
      robotMotion: "nod"
    },
    anger: {
      text: "这股火气背后大概率有一个很重要的边界被碰到了。我们先把呼吸放慢一点，再一起看看那条边界是什么。",
      suggestedAction: "deescalate",
      robotMotion: "slow_breathe"
    },
    anxiety: {
      text: "焦虑会把未来放得很大。我们先回到眼前：说出你现在能看到的三样东西、听到的两种声音、身体接触到的一处支撑。",
      suggestedAction: "grounding",
      robotMotion: "slow_breathe"
    },
    fatigue: {
      text: "你像是已经撑了很久。现在不需要证明自己很强，先找一个能恢复 5% 能量的小动作，比如喝水、闭眼两分钟，或者把任务缩到下一步。",
      suggestedAction: "listen",
      robotMotion: "idle"
    },
    loneliness: {
      text: "那种没人真正靠近的感觉很难受。我会先陪你待在这里。你愿意告诉我，今天最想被谁理解的部分是什么吗？",
      suggestedAction: "listen",
      robotMotion: "nod"
    },
    calm: {
      text: "现在的状态听起来比较平稳。我们可以把这个状态保存下来，也可以继续聊聊你想推进的事情。",
      suggestedAction: "listen",
      robotMotion: "idle"
    },
    unknown: {
      text: `我听到了：“${input.slice(0, 80)}”。我还在理解你的感受，你可以多说一点此刻身体和情绪上的变化。`,
      suggestedAction: state.arousal > 0.6 ? "grounding" : "listen",
      robotMotion: state.arousal > 0.6 ? "slow_breathe" : "nod"
    }
  };

  if (signal.riskLevel === "low") {
    return {
      text: `${replies[signal.label].text} 另外，如果这种绝望感持续变强，请尽快联系身边可信的人或专业支持。`,
      suggestedAction: "safety",
      robotMotion: "alert"
    };
  }

  return replies[signal.label];
}

function detectRisk(input: string): RiskLevel {
  if (highRiskTerms.some((term) => input.includes(term.toLowerCase()))) return "high";
  if (lowRiskTerms.some((term) => input.includes(term.toLowerCase()))) return "low";
  return "none";
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
