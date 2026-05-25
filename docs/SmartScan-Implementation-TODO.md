# สรุปความเข้าใจและรายการงาน — DJ SmartScan Web

> อ้างอิงจาก `SmartScan-Web-Spec.md` (แปลงจาก Desktop WinForms `SmartScan.cs` + `QrProcessor.cs`)  
> โปรเจกต์ปัจจุบัน: Next.js 16 + TypeScript + Tailwind + API Routes (AUTOSCAN)  
> วันที่สรุปครั้งแรก: 2026-05-23 · **อัปเดตล่าสุด: 2026-05-23**

---

## สรุปความคืบหน้า (Progress Snapshot)

| Phase | สถานะ | ความคืบหน้าโดยประมาณ |
|-------|--------|----------------------|
| **0** — เตรียมสภาพแวดล้อม | เริ่มแล้ว | ~40% (AUTOSCAN + MES env) |
| **1** — Backend API | เริ่มแล้ว (prototype) | ~60% (read-only + session ครบ) |
| **2** — Frontend | ใกล้เสร็จ | ~90% (สแกน MES จริง ยังไม่ write) |
| **3** — Acceptance / ทดสอบ | ยังทำไม่ครบ | ~25% |
| **4** — Deploy | ยังไม่เริ่ม | 0% |

**ทำแล้วในรอบล่าสุด (2026-05-23)**
- Backend อ่านอย่างเดียวครบชุด: counter, lines, constants, refresh, session, label, quantities, validate
- เชื่อม **MES_DB** (`SP_Productivity` SQL_003, `SP_AUTOSCAN` SQL_013 บน MES)
- Session in-memory (`POST`/`DELETE /api/scan/session`) + QR validate ฝั่ง server
- Frontend: `refreshScanDashboard`, สแกน QR → label + quantities จาก MES, counter จาก refresh
- `npm run build` ผ่านแล้ว

**งานถัดไปที่สำคัญ**
1. `POST /api/scan` — บันทึกสแกนจริง (InsertWorkOrder, enqueue)  
2. Queue + `ProcessDataV3` + WebSocket  
3. ทด acceptance กับ DB โรงงาน (MES `192.168.2.246`)  
4. (ทางเลือก) ย้าย Backend ไป ASP.NET Core ตาม Spec production  

---

## 1. สรุปความเข้าใจ (Executive Summary)

**DJ SmartScan** คือระบบสำหรับ **สายประกอบ (Assembly Line)** ที่ Operator สแกน QR บนป้ายชิ้นงาน เพื่อ:

1. ดึงข้อมูลชิ้นงานจาก **MES** (Part No, Lot, Model, Tool)
2. แสดงจำนวนสั่งผลิต / ผลิตแล้ว / คงเหลือ
3. บันทึกจุดสแกน **S1 (เริ่ม)** และ **S2 (จบ)** พร้อมสถานะ Normal / Repair / Rework
4. แสดงประวัติและตัวนับแบบ **Real-time**

### แนวคิดสำคัญ

| คำศัพท์ | ความหมาย |
|---------|----------|
| **CdEquip** | รหัสสาย/เครื่อง (dropdown Line) |
| **ScanPoint** | `S1` = เริ่มงาน, `S2` = จบงาน |
| **LabelId / QR** | รหัสป้าย — ต้องมี `K202` และความยาวส่วนหลัง `K202` = 21–27 ตัวอักษร |
| **RevLgNo** | เลข Lot/Work Order สำหรับดึงจำนวนผลิต |
| **Status** | `New`, `Repair`, `Rework` (ใน AUTOSCAN) |

### สถาปัตยกรรมที่ Spec กำหนด

```
Web UI (Next.js)  ←REST/WebSocket→  BFF (ASP.NET Core API)
                                        ↓
                              ┌─────────┴─────────┐
                         MES_DB              AUTOSCAN_DB
                    (SP_Productivity,      (SP_AUTOSCAN,
                     SP_WORKORDER,         คิว + Raw + State
                     UP_U_WorkOrderChange) + Counter)
```

- **ห้าม** Frontend ต่อ DB โดยตรง — ต้องผ่าน Backend API ที่ห่อ Stored Procedures
- **Flow หลัก** ใช้ `QrCodeScanQueue` + `QrProcessor.ProcessDataV3` (ไม่ใช้ `QrCodeAutoScan` แบบ in-memory)
- **Background Worker** ประมวลผลคิวสแกน แล้วแจ้ง UI ผ่าน WebSocket/Polling

---

## 2. โฟลว์หลักที่ต้องทำงานได้

เมื่อ Operator สแกน QR:

1. **Validate** — มี `K202`, ความยาว 21–27 จากจุด `K202`, normalize substring
2. **GetLabelInfo** — `SP_Productivity` SQL_003 → แสดง Part/Lot/Model/Tool
3. **InsertWorkOrder** — เฉพาะ **S1** → `SP_WORKORDER` SQL_001 (TVP)
4. **GetProdQty** — `SP_AUTOSCAN` SQL_013 บน MES → Order / Produced / Remain
5. **CheckDuplicate** — `SP_AUTOSCAN` SQL_002 → ถ้าแถวล่าสุดอายุ ≤ **15 วินาที** → **ไม่ enqueue**
6. **Enqueue** → Background Worker ทำ `ProcessDataV3` (Insert Raw/Log, Update Finish ตาม State Machine)
7. **Refresh UI** — Raw grid, State grid, Counter (ผ่าน WS หรือ poll ภายใน ~2 วินาที)

### State Machine คิว (ProcessDataV3) — สรุปย่อ

| สถานะล่าสุด | S1 | S2 |
|-------------|----|----|
| ไม่มีแถว | Insert Raw `New` + Log S1-Start | Finish S2 + Update Raw S1 |
| `New` | Insert Raw `Rework` | Finish S2 + Update Raw |
| `Rework` | Insert Raw `Rework` | Finish Rework + Update Raw |
| อื่นๆ | Log Error | — |

---

## 3. สถานะโปรเจกต์ปัจจุบัน vs Spec

| รายการ | Spec ต้องการ | โปรเจกต์ปัจจุบัน |
|--------|--------------|------------------|
| Framework Frontend | React/Next.js + TS | ✅ Next.js 16 + TS + Tailwind |
| หน้า Scan หลัก | Wireframe ใน Section 7 | ✅ ตรง Spec (ปรับ layout โรงงานสมัยใหม่) |
| Line dropdown (CdEquip) | API `GET /api/lines` | ✅ API + env `AUTOSCAN_LINES` |
| S1 / S2 toggle | ปุ่มสลับสถานะ | ✅ + โหลดตารางตาม scanPoint |
| QR input auto-focus | ช่องหลัก | ✅ validate + MES label/qty (ยังไม่ **write** scan) |
| KPI Order/Produced/Remain | จาก API | ✅ `GET /api/scan/quantities` (SQL_013 บน MES) |
| ตาราง Raw History | SQL_005 / SQL_007 | ✅ API + แสดงข้อมูลจริงจาก AUTOSCAN |
| ตาราง State | SQL_009 / SQL_010 | ✅ API + แสดงข้อมูลจริงจาก AUTOSCAN |
| Counter real-time | SQL_011 | ✅ API + refresh (ยังไม่มี WebSocket) |
| Event log | Desktop มี | ⚠️ UI + log ฝั่ง client (ยังไม่จาก server) |
| Backend API (BFF) | ASP.NET Core 8 | ⚠️ **Next.js API Routes** (prototype) |
| Queue + Worker | Hangfire / Redis | ❌ |
| WebSocket | `/ws/scan-updates` | ❌ (ใช้ปุ่มรีเฟรช + โหลดเมื่อเปลี่ยนสาย) |
| Auth (JWT + RBAC) | แนะนำเพิ่ม | ❌ |
| DB connection บน client | ห้าม expose | ✅ อยู่ฝั่ง server (.env.local) |

---

## 4. รายการงานที่ต้องทำ (Implementation Checklist)

### Phase 0 — เตรียมโปรเจกต์และสภาพแวดล้อม

- [x] ยืนยัน connection **AUTOSCAN_DB** (`.env.local` + `GET /api/health/db`)
- [x] ยืนยัน connection **MES_DB** (`lib/db/mes.ts` — label, quantities)
- [ ] สร้างโปรเจกต์ **ASP.NET Core 8 Web API** (BFF) แยก repo หรือ monorepo
- [ ] กำหนด config: `Company=1000`, `Factory=CF001`, QR rules (`K202`, 21–27, debounce 15s) — validate QR มีฝั่ง client แล้ว
- [ ] ตั้งค่า CORS, HTTPS, environment สำหรับโรงงาน (internal network)
- [ ] (แนะนำ) JWT + RBAC สำหรับ Operator / Supervisor

### Phase 1 — Backend API (BFF)

#### 1.1 Configuration & Session

- [x] `GET /api/lines` — รายการ CdEquip
- [x] `GET /api/config/constants` — company, factory, qrRules
- [x] `POST /api/scan/session` — ล็อก Line + scanPoint (`locked: true`)
- [x] `DELETE /api/scan/session` — ปลดล็อก Line (เทียบ Clear)

#### 1.2 Scan หลัก

- [ ] `POST /api/scan` — implement ลำดับ 7 ขั้นตาม Section 5.3:
  - [ ] Validate QR (BR-03, BR-04, BR-05)
  - [ ] `SP_Productivity` SQL_003 → `ItemLabel`
  - [ ] ถ้า S1 → `SP_WORKORDER` SQL_001 (TVP `ItemLabelAutoDataType`)
  - [ ] `SP_AUTOSCAN` SQL_013 → `ProdQuantities`
  - [ ] `SP_AUTOSCAN` SQL_002 → ตัดสิน enqueue (BR-06)
  - [ ] Push job ไป queue + return `jobId` ทันที (ไม่รอ worker)
- [ ] Response 400 พร้อม `errorCode` (เช่น `QR_INVALID_FORMAT`)

#### 1.3 Read APIs (UI refresh)

- [x] `GET /api/scan/raw?cdEquip&scanPoint` — SQL_005 (S1) / SQL_007 (S2)
- [x] `GET /api/scan/state?cdEquip&scanPoint` — SQL_009 (S1) / SQL_010 (S2)
- [x] `GET /api/scan/counter?cdEquip` — SQL_011
- [x] `POST /api/scan/refresh` — raw + state + counter รวมครั้งเดียว
- [x] `GET /api/scan/label` — MES SQL_003
- [x] `GET /api/scan/quantities` — MES SQL_013 (`SP_AUTOSCAN` บน MES pool)
- [x] `POST /api/scan/validate` — QR rules (K202, 21–27)

#### 1.4 Background Worker

- [ ] Queue (Hangfire / Redis+BullMQ หรือเทียบเท่า)
- [ ] Worker: port logic **`ProcessDataV3`** จาก `QrProcessor.cs`
  - [ ] SQL_002 → ตรวจสถานะ
  - [ ] SQL_003 Insert Raw, SQL_004 Log, SQL_006 Update Raw, SQL_008 Finish Time
- [ ] หลัง job เสร็จ → ส่ง WebSocket `scan.updated`

#### 1.5 Real-time

- [ ] WebSocket `/ws/scan-updates?cdEquip=` — payload `sections: ["raw","state","counter"]`

#### 1.6 Admin (Optional)

- [ ] `DELETE /api/scan/labels` — `SP_LabelScan` SQL_002 (Supervisor)

#### 1.7 Data layer

- [x] Repository ห่อ SP อ่านตาราง (`lib/db/scan-repository.ts`) — AUTOSCAN + MES read
- [ ] ห่อ SP write (scan enqueue, work order insert)
- [x] Command timeout 3600 วินาที ตาม BR-11
- [x] TypeScript types บางส่วน (`QrScanRaw`, `QrScanState` ใน `types.ts`)

---

### Phase 2 — Frontend (Next.js) — ปรับ UI ให้ตรง Spec

#### 2.1 โครงหน้าจอหลัก (Section 7)

- [x] Header: **Line (CdEquip)** dropdown + ปุ่ม **S1 / S2**
- [x] แถบข้อมูลชิ้นงาน: Part, Lot, Model, Tool
- [x] KPI: **Order / Produced / Remain**
- [x] ช่อง **QR Input** auto-focus, submit บน Enter
- [x] แถบสถานะ: Success / Error / Queued
- [x] ตาราง **State** + **Raw History** (ซ้าย: Raw + Event log, ขวา: State)
- [x] Counter: Scanned + Finished + ปุ่ม Clear / Refresh
- [x] ลบ UI legacy: Com Port, RS232/USB ฯลฯ

#### 2.2 UI States (Section 7.2)

- [x] **Idle** / **Ready** / **Scanning** / **Success** / **Error** / **Queued**
- [ ] **Scanning** จาก API จริง (ตอนนี้ mock delay)

#### 2.3 Business Rules ฝั่ง Client

- [x] BR-01: บังคับเลือก `cdEquip` ก่อนสแกน
- [x] BR-02: บังคับเลือก `scanPoint` (S1/S2 toggle)
- [x] BR-09: ล็อก Line ฝั่ง UI หลังสแกน (mock)
- [ ] เรียก `POST /api/scan/session` / `DELETE` จริง

#### 2.4 Data & Real-time

- [x] โหลด raw/state จาก API เมื่อเลือกสาย / S1–S2 / รีเฟรช
- [ ] TanStack Query
- [ ] WebSocket + auto-refresh หลัง worker
- [x] Types บางส่วน (QrScanRaw, QrScanState)

#### 2.5 i18n & UX

- [x] ข้อความภาษาไทย
- [x] Tablet แนวนอน: grid 2 คอลัมน์, full-height ตาราง
- [x] Responsive พื้นฐาน
- [x] ปุ่ม S1/S2 touch-friendly

#### 2.6 Input modes (Section 7.4)

- [x] Keyboard wedge + Enter
- [ ] Web Serial (optional)
- [x] ปุ่ม "ยืนยันสแกน"

---

### Phase 3 — ทดสอบและ Acceptance (Section 11)

- [ ] เลือก Line + S1 + QR ถูก → Part/Lot/Model/Tool + Order/Produced/Remain จาก MES
- [x] เลือก Line → Raw / State grid แสดงข้อมูลจาก DB
- [ ] S1 ครั้งแรก → Raw grid มีแถวใหม่หลังสแกนจริง, Counter เพิ่ม
- [x] S2 → State แสดง Finish time (ถ้ามีข้อมูลใน DB)
- [ ] สแกนซ้ำภายใน 15 วินาที → `queued: false`
- [x] QR ไม่มี K202 / ยาวผิด → error ฝั่ง client (ยังไม่เรียก MES)
- [ ] Rework: S1 หลังจบ cycle → Status `Rework` (ต้องมี POST scan + worker)
- [ ] หลัง background job → UI อัปเดต ≤ 2 วินาที
- [x] Clear session → ปลดล็อก Line, ล้างตาราง
- [x] Layout tablet / desktop ใช้งานได้
- [x] ไม่มี connection string บน client

---

### Phase 4 — Deploy & เอกสาร

- [ ] Deploy API (IIS / Docker) + Frontend (internal HTTPS)
- [ ] เอกสาร runbook สำหรับ Operator
- [ ] อัปเดต README โปรเจกต์

---

## 5. สิ่งที่ไม่ต้องทำ (Out of Scope — Section 9)

| รายการ | เหตุผล |
|--------|--------|
| `QrCodeAutoScan` + in-memory list | ใช้ QrProcessor + DB แทน |
| `SP_LabelScan` SQL_001 (QRCodeScan legacy) | ไม่ได้ใช้ใน flow หลัก |
| `SerialPort` โดยตรงบนเว็บ | ใช้ keyboard wedge / Web Serial |
| `splashScreenManager`, `btnExit` | ไม่จำเป็นบนเว็บ |
| `ProcessData` / `ProcessDataV2` | ใช้เฉพาะ `ProcessDataV3` |
| `LoadPorts` / Com Port dropdown | legacy desktop |

---

## 6. แผนผัง API ที่ Frontend ต้องเรียก

| Method | Endpoint | ใช้เมื่อ |
|--------|----------|----------|
| GET | `/api/lines` | โหลด dropdown Line |
| GET | `/api/config/constants` | QR rules, company/factory |
| POST | `/api/scan/session` | เริ่ม session, ล็อก Line |
| DELETE | `/api/scan/session` | Clear / ปลดล็อก |
| POST | `/api/scan` | สแกน QR หลัก |
| GET | `/api/scan/raw` | ตาราง Raw History |
| GET | `/api/scan/state` | ตาราง Production Detail / State |
| GET | `/api/scan/counter` | Counter + Finish |
| POST | `/api/scan/refresh` | Refresh มือ |
| WS | `/ws/scan-updates` | Real-time หลัง worker |

---

## 7. Stored Procedures ที่ Backend ต้องห่อ (อ้างอิง)

### AUTOSCAN_DB — `SP_AUTOSCAN`

| Action | ใช้เมื่อ |
|--------|----------|
| SQL_002 | Check duplicate / latest |
| SQL_003 | Insert raw |
| SQL_004 | Insert log |
| SQL_005 / 007 | List raw S1 / S2 |
| SQL_006 | Update raw |
| SQL_008 | Finish time S2 |
| SQL_009 / 010 | List state S1 / S2 |
| SQL_011 | Counter |
| SQL_013 | Prod qty (MES context) |

### MES_DB

| SP | Action | ใช้เมื่อ |
|----|--------|----------|
| SP_Productivity | SQL_003 | ข้อมูลป้าย |
| SP_WORKORDER | SQL_001 | Insert work order (S1) |
| UP_U_WorkOrderChange | SQL_011S–013S | (อ้างอิง MES path — parity ถ้าต้องการ) |
| SP_LabelScan | SQL_002 | ลบ label (admin) |

---

## 8. ลำดับแนะนำในการพัฒนา

```
✅ 1. Frontend UI ตรง wireframe + states
✅ 2. Backend read: GET raw/state + เชื่อม AUTOSCAN
⏳ 3. GET /api/scan/counter + ผูก footer
⏳ 4. POST /api/scan + MES (label, qty, work order)
⏳ 5. Queue + ProcessDataV3 worker
⏳ 6. WebSocket หรือ polling หลัง job
⏳ 7. Integration test ตาม Acceptance Criteria
⏳ 8. Deploy (หรือย้าย BFF ไป ASP.NET Core ก่อน production)
```

---

## 9. หมายเหตุสำหรับทีม / AI รุ่นถัดไป

- Spec แนะนำ **ASP.NET Core** เป็น BFF เพราะใกล้ EF6/SP เดิม — Frontend ปัจจุบันเป็น **Next.js** ได้ แต่ต้องมี API แยก (ไม่ใช่ Next API Route ต่อ DB โดยตรงถ้าไม่มี layer ห่อ SP ที่แข็งแรง)
- UI (`app/components/smart-scan/`) ตรง Spec แล้ว — ตาราง raw/state ใช้ข้อมูลจริง; ส่วนสแกน QR / KPI / Counter ยัง mock
- Backend ปัจจุบันเป็น **Next.js API Routes** (`app/api/scan/*`, `lib/db/*`) — เหมาะ prototype; production ควรพิจารณา ASP.NET Core ตาม Spec
- แหล่งความจริงของ business logic: `QrProcessor.ProcessDataV3` + `QrCodeScanQueue` ใน Desktop — ห้ามเดา logic นอก spec

---

*ไฟล์นี้สรุปจาก `d:\DONGJIN\Lab\SmartScan_20251003\SmartScan\docs\SmartScan-Web-Spec.md` สำหรับโปรเจกต์ `part_traceability_task`*
