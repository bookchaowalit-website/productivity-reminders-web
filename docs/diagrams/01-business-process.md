# 01 — Business process (As-Is / To-Be)

Reminders คือรายการเตือนความจำแบบ tideboard ที่ทำงานในเบราว์เซอร์ล้วน เพิ่มข้อความพร้อมวันเวลา ดูตามลำดับเวลา ติ๊กว่าเสร็จ และล้างได้ โดยเก็บใน localStorage แอปแสดงรายการเท่านั้นและไม่เคยแจ้งเตือน ส่วน `/api/mcp` ให้เตือนตัวอย่างและหารายการเปิดที่เร็วสุดจากข้อมูลที่ผู้เรียกส่งมา

Last reviewed: 2026-11-28 · commit `e3a98be`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  V["Visitor opens page"] --> LOAD["local store reads localStorage reminders-v1"]
  LOAD --> OK{"parseReminders valid?"}
  OK -->|"no: missing, corrupt"| START["3 starter reminders dated from device clock after hydration"]
  OK -->|"yes (malformed entries dropped)"| REM["stored reminders"]
  START --> LIST["list in time order; headline: N overdue, then Next = earliest open not overdue; page says it never sends notifications"]
  REM --> LIST
  LIST --> ADD["add: message and date-time (blank message or cleared date refused)"]
  LIST --> TICK["tick done or back to open"]
  LIST --> CLEAR["Remove (delete) one reminder, Undo toast"]
  CLEAR --> UNDO["timer restarts on each removal, paused while toast focused or hovered; Undo restores all removed in the window"]
  UNDO --> WRITE
  ADD --> WRITE["write to localStorage"]
  TICK --> WRITE
  CLEAR --> WRITE
  WRITE -->|"storage full or blocked"| MEM["in memory for this visit only"]
  AGENT["MCP client POST /api/mcp"] --> T1["get_sample_reminders (optional IANA timeZone, default UTC)"]
  AGENT --> T2["next_reminder: orders reminders the caller sends, returns earliest open even if overdue"]
  AGENT -->|"unknown tool or method, bad timeZone, bad JSON"| ERR["HTTP 400 JSON-RPC error"]
  LIST -.->|"runtime error"| SENTRY["Sentry: errors only; scrub drops request, user, breadcrumbs, extra, strips URL queries; off when DSN unset"]
```

Sources: `app/page.tsx`, `lib/reminders.ts`, `lib/local-store.ts`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `README.md`, `PRODUCT.md`

ข้อเท็จจริงสำคัญจากโค้ด:

- ไม่มี Notification API, เสียง, อีเมล, การเตือนซ้ำ หรือ snooze: หน้าแสดง "This page never sends notifications"
- รายการเตือนไม่ออกจากเบราว์เซอร์ ยกเว้นรายงานข้อผิดพลาดไป Sentry ตามที่ scrub อนุญาต
- ข้อจำกัดที่ยอมรับแล้ว (DST, ตรวจ `timeZone` หลวม ฯลฯ) อยู่ใน `PRODUCT.md` §Known limits
- CI (GitHub Actions บน push/PR) แยกจากการ deploy: ไม่มี workflow ที่ deploy
- การ deploy: Vercel Git link ของโปรเจกต์ `bookchaowalit-reminders-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป `main` จึง deploy (ไม่ผ่าน CI gate); production = `e3a98be` ส่วน main HEAD `5c6594c` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (ไม่มีแหล่งที่เขียนไว้)

ไม่มี To-Be ที่เขียนไว้

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | Vercel Git ผูกกับ repo เก่า ผลิตจริงถูก deploy ด้วย CLI เท่านั้น (push main ไม่ deploy) → Vercel Git ผูกกับ repo นี้ เพื่อให้ push main = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state (owner action D9); Vercel API 2026-11-28: project `bookchaowalit-reminders-frontend` Git link → `bookchaowalit-website/productivity-reminders-web`, production branch `main` |
| G2 | ไม่มี To-Be ของกระบวนการเขียนไว้ → owner กำหนดเป้าหมาย (ฟีเจอร์/ขอบเขตถัดไป) หรือยืนยันว่า As-Is คือเป้าหมายสุดท้าย | decide | owner | ไม่มีใน `PRODUCT.md` / `README.md` / `specs/` |
