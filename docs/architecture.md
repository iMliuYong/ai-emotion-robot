# Architecture

AI Emotion Robot 当前采用三层架构：

```mermaid
flowchart LR
  User["User"] --> Web["Web app"]
  Web --> Api["API service"]
  Api --> Core["emotion-core"]
  Api --> Provider["LLM provider adapter"]
  Api --> Robot["Robot behavior adapter"]
```

## Web app

负责对话体验、情绪状态可视化、机器人形象展示和未来的设备控制入口。

## API service

负责会话管理、输入校验、安全路由、模型调用和向前端返回统一结构。

## emotion-core

负责轻量情绪识别、状态更新、安全意图识别和默认回复策略。后续可以替换为更强的分类模型或多模态识别能力。

## Future adapters

- LLM provider: OpenAI、DeepSeek、本地模型等。
- Voice: ASR/TTS。
- Robot behavior: 表情、灯光、动作、舵机、ROS topic。
- Memory: 用户授权后的长期偏好和历史摘要。
