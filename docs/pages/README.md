# คู่มือรายหน้า (แผนที่โค้ด)

โฟลเดอร์นี้อธิบายว่าแต่ละหน้าบนเว็บมีอะไร และแต่ละส่วนอยู่ในโค้ดตรงไหน
ใช้เป็นจุดเริ่มเมื่อมีคนบอกว่า "หน้านี้ ส่วนนี้พัง" จะได้เปิดไฟล์ที่ถูกตั้งแต่แรก

> ลิงก์ในเอกสารชี้ด้วย **ชื่อไฟล์ + ชื่อฟังก์ชัน + id ของ element ใน `index.html`**
> ไม่ใช้เลขบรรทัด เพราะเลขบรรทัดเลื่อนทุกครั้งที่แก้โค้ด ให้ค้นด้วย `grep -n "<ชื่อ>"` แทน

## ไฟล์ในโฟลเดอร์นี้

| ไฟล์ | หน้าบนเว็บ | `data-arg` ของเมนู | ต้องล็อกอิน |
|---|---|---|---|
| [00-shared.md](00-shared.md) | โค้ดที่ทุกหน้าใช้ร่วมกัน (โหลดข้อมูล, สลับหน้า, ล็อกอิน, ป๊อปอัปรายละเอียด) | – | – |
| [01-dashboard.md](01-dashboard.md) | ผลงานทั้งหมด (Dashboard) | `dashboard` | ไม่ต้อง |
| [02-subject-summary.md](02-subject-summary.md) | สรุปตามกลุ่มสาระฯ | `subject-summary` | ไม่ต้อง |
| [03-award-form.md](03-award-form.md) | เพิ่มข้อมูลใหม่ (ฟอร์ม 5 ขั้น) | `form` | ต้อง |
| [04-honor-rewards.md](04-honor-rewards.md) | รางวัลเชิดชูเกียรติ (รอรับ / รับแล้ว, ส่งออก PDF/Excel) | `pending-rewards` | ต้อง, ครู/แอดมินเท่านั้น |
| [05-my-awards.md](05-my-awards.md) | ผลงานของฉัน (แก้ไข / ลบ) | `my-awards` | ต้อง |

## เริ่มจากตรงไหนเมื่อมีคนแจ้งปัญหา

| อาการที่ผู้ใช้บอก | เปิดดูก่อน |
|---|---|
| ทั้งเว็บไม่มีข้อมูล / ขึ้น "เกิดข้อผิดพลาดในการโหลดข้อมูล" | `js/app.js` → `fetchAwards`, `js/core/api.js` → `API_URL` ([00-shared](00-shared.md#โหลดข้อมูล)) |
| กดปุ่มแล้วไม่เกิดอะไรเลย (ทุกหน้า) | `js/ui/events.js` → `bindActions` และรายการ action ใน `initApp` ของ `js/app.js` ([00-shared](00-shared.md#ระบบปุ่ม-data-action)) |
| กดเมนูแล้วไม่เปลี่ยนหน้า / เด้งให้ล็อกอิน | `js/app.js` → `switchView` ([00-shared](00-shared.md#การสลับหน้า)) |
| ล็อกอินไม่ได้ / หลุดล็อกอิน / ชื่อผู้ใช้ไม่ขึ้น | `js/features/auth.js` ([00-shared](00-shared.md#ล็อกอินและสิทธิ์)) |
| กดการ์ดผลงานแล้วป๊อปอัปขึ้นผิดรายการ / ไฟล์แนบเปิดไม่ได้ | `js/ui/award-detail.js` ([00-shared](00-shared.md#ป๊อปอัปรายละเอียดผลงาน-detail-modal)) |
| ช่องค้นหา / ตัวกรองระดับ / เรียงลำดับ ในหน้าผลงานทั้งหมด | `js/features/dashboard.js` → `handleSearch`, `handleSort` ([01](01-dashboard.md)) |
| ตัวเลขสถิติ / อันดับครู / อันดับกลุ่มสาระ ในหน้าผลงานทั้งหมด | `js/features/dashboard.js` → `updateDashboardStats`, `showTeacherStats`, `showDeptStats` ([01](01-dashboard.md)) |
| ตัวกรองกลุ่มสาระด้านซ้าย / ปุ่มระดับ ในหน้าสรุปกลุ่มสาระ | `js/features/subject-summary.js` ([02](02-subject-summary.md)) |
| ฟอร์มกดถัดไปไม่ได้ / บันทึกไม่ผ่าน / แบบร่างหาย | `js/features/award-form/wizard.js`, `draft.js` ([03](03-award-form.md)) |
| เพิ่ม/แก้นักเรียนหรือครูในฟอร์มไม่ได้ | `js/features/award-form/participants.js` ([03](03-award-form.md)) |
| แนบไฟล์ไม่ได้ | `js/features/award-form/attachments.js` ([03](03-award-form.md)) |
| ตาราง "รอรับรางวัล" ผิด / จัดกลุ่มผิด | `js/domain/reward-groups.js`, `js/features/rewards/pending-view.js` ([04](04-honor-rewards.md)) |
| PDF / Excel รางวัลเชิดชูเกียรติ ผิดหรือว่าง | `js/reports/pending-rewards.js`, `js/reports/honor-report.js` ([04](04-honor-rewards.md)) |
| กด "ได้รับแล้ว" / "ย้อนกลับ" / เลือกหลายรายการ ไม่ทำงาน | `js/features/rewards/index.js` ([04](04-honor-rewards.md)) |
| ตัวกรองช่วงวันที่ในแท็บ "รับแล้ว" | `js/features/rewards/index.js` → `setDatePreset`, `received-view.js` ([04](04-honor-rewards.md)) |
| ผลงานของฉันไม่ขึ้น / แก้ไขหรือลบไม่ได้ | `js/features/my-awards.js` ([05](05-my-awards.md)) |
| ธีมมืด/สว่าง | สคริปต์ inline ใน `<head>` ของ `index.html` → `toggleTheme` ([00-shared](00-shared.md#ธีมมืดสว่าง)) |
| รายชื่อกลุ่มสาระ / กลุ่มงาน / รางวัล / ระดับ ในตัวเลือก | ฮาร์ดโค้ดใน `index.html` หลายจุด ([00-shared](00-shared.md#รายการตัวเลือกที่ฮาร์ดโค้ดไว้หลายที่)) |

## ภาพรวมสั้นๆ

- เว็บเป็นหน้าเดียว (`index.html`) ทุก "หน้า" คือ `<div id="view-...">` ที่ซ่อน/แสดงสลับกัน
- ข้อมูลทั้งหมดโหลดครั้งเดียวจาก Google Apps Script มาเก็บที่ `awardData.groupedData` (`js/core/state.js`) ทุกหน้าอ่านจาก array เดียวกันนี้
- หลังบ้าน (Google Apps Script) **ไม่ได้อยู่ใน repo นี้** ถ้าปัญหาอยู่ฝั่งเซิร์ฟเวอร์ (บันทึกแล้วไม่เข้า Sheet, ไฟล์ไม่ขึ้น Drive) ต้องแก้ที่ Apps Script
- เทสต์: `node --test tests/*.mjs` (ต้องใส่ `*.mjs` เพราะ `node --test tests/` บน Node 22 จะหาไฟล์ไม่เจอแล้วขึ้น fail)

## เมื่อแก้โค้ดแล้ว

ถ้าย้ายฟังก์ชัน เปลี่ยนชื่อ id หรือเพิ่มฟีเจอร์ในหน้าไหน ให้แก้ไฟล์คู่มือของหน้านั้นด้วย ไม่อย่างนั้นแผนที่จะเริ่มชี้ผิดที่
