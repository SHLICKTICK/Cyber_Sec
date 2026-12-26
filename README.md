# FieldSec — Offline Cybersecurity Academy

FieldSec is an offline-first cybersecurity learning web app and installable Progressive Web App (PWA) covering Linux fundamentals, scripting, networking, network enumeration, web requests, privilege escalation, network traffic analysis, reverse engineering, malware analysis, incident response, vulnerability assessment, and cryptography & hardening.

## Features
- **12 Structured Curriculum Tracks** with copyable commands, defensive takeaways, and knowledge-check quizzes
- **6 Interactive Browser Labs** (zero backend required):
  - Linux & Enumeration Terminal Sandbox with guided missions
  - Packet & Traffic Inspector with Wireshark-style display filters
  - HTTP Request Builder & Vulnerability Inspector
  - IPv4 CIDR & Subnet Calculator with 32-bit binary visualizer
  - CVSS v3.1 Base Score Calculator & scenario presets
  - Binary Entropy / x86-64 Disassembly Triage & live YARA rule tester
- **Offline Reference Library**, **Active Recall Flashcards**, **Bookmarks**, **Field Notes**, and **JSON Progress Backup** (export/import)
- **Full PWA Offline Caching** via service worker (`vite-plugin-pwa`)

## Running Locally

Requires Node.js v18+.

### Production Build + Offline PWA Mode (recommended)
```bash
npm install
npm run build
npm start
```
Open `http://localhost:3000`.

### Development Server (hot reload)
```bash
npm install
npm --prefix vite-project run dev
```
Open `http://localhost:5173`.
