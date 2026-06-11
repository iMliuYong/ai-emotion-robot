# AI Emotion Robot

一个开源的 AI 情感机器人项目骨架，目标是搭建可扩展的“情绪感知 + 对话陪伴 + 机器人行为输出”基础平台。

当前版本先提供软件闭环：

- Web 对话演示界面
- API 服务
- 情绪识别与情绪状态更新核心包
- 安全边界提示
- 开源项目基础文件与 CI

## 快速开始

```bash
npm install
npm run dev:api
npm run dev:web
```

默认地址：

- Web: http://localhost:5173
- API: http://localhost:8787

## 项目结构

```text
apps/
  api/                 Express API 服务
  web/                 Vite + React 前端
packages/
  emotion-core/        情绪识别、状态更新、回复策略
docs/
  architecture.md      架构说明
  roadmap.md           路线图
```

## 愿景

这个项目适合逐步扩展为：

- 情绪陪伴机器人原型
- 心理健康场景的非诊断型辅助工具
- 教育、康养、家庭陪伴等场景的交互实验平台
- 接入真实 LLM、语音、表情、舵机或 ROS 的机器人控制系统

## 安全原则

本项目默认只做陪伴、倾听、情绪标注和温和建议，不替代医生、心理咨询师或紧急援助。涉及自伤、伤害他人、严重危机等内容时，系统应转向安全提示和人工支持。

## 后续接入 GitHub

本地骨架完成后，可以创建 GitHub 仓库并推送：

```bash
git init
git add .
git commit -m "Initial open-source scaffold"
git branch -M main
git remote add origin git@github.com:<your-account>/ai-emotion-robot.git
git push -u origin main
```

如果你希望我直接用浏览器创建 GitHub 仓库，我会在提交创建仓库这个外部操作前向你确认仓库名、可见性和账号。
