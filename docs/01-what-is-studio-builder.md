# 01. What Is a Studio Builder? (Explained From Scratch)

Welcome! If you are a college student or first-time builder exploring AI software, this guide explains everything from zero jargon.

## The Simple Analogy
A **Studio Builder** is an app that turns a messy creative workflow into a dedicated digital workstation—just like how a music producer uses Ableton or a video editor uses Premiere instead of scattered text files.

Instead of chatting back-and-forth with an AI and losing your best prompts when you close the browser tab, a Studio organizes:
1. **Your Inputs** (YouTube links, uploaded video clips, or imported JSON files)
2. **Your Structured Workspace** (timecoded shot cards, Style Guide locks, pacing timeline)
3. **Your Learning Tools** (visual cinematography guides & auto-detected breakdowns)
4. **Your Permanent Cloud Vault** (folders, versions, and favorites synced across devices)

![ShotScript Studio 4-Part Architecture](../src/assets/images/studio_builder_diagram_1797742431478.jpg)

## The 4 Building Blocks of Any Modern AI Studio

```
+--------------------+      HTTP POST       +--------------------+
|   1. FRONTEND UI   | ===================> |  2. BACKEND SERVER |
| React + Tailwind   |                      |  Node.js + Express |
| (Runs in Browser)  | <=================== | (Hides Secret Keys)|
+--------------------+     Structured JSON  +---------+----------+
          |                                           |
          | Direct Cloud Sync (Owner-Only)            | Multimodal Video Analysis
          v                                           v
+--------------------+                      +--------------------+
| 4. CLOUD DATABASE  |                      |   3. AI ENGINE     |
| Firebase Firestore |                      | Gemini Interactions|
| (Saves Your Repo)  |                      | (Watches & Splits) |
+--------------------+                      +--------------------+
```

| Layer | Technology Used Here | Plain-English Job |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS | Renders the dark-slate dashboard, pacing timeline, storyboard grid, and visual guides in your browser. |
| **Backend** | Node.js + Express (`server.ts`) | Receives YouTube links or uploaded clips and safely calls Gemini without leaking your secret API key. |
| **AI Engine** | Google Gemini Multimodal API | Watches video cuts, camera movements, lighting, and audio to generate structured shot JSON. |
| **Cloud Vault** | Firebase Auth + Cloud Firestore | Lets you sign in with Google and save folders, videos, revisions, and favorites safely across devices. |
