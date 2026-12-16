# โค้ดที่ทุกหน้าใช้ร่วมกัน

ถ้าปัญหาเกิด "ทุกหน้า" หรือเกิดในส่วนที่อยู่นอกตัวหน้า (เมนู, ล็อกอิน, ป๊อปอัป) ให้เริ่มที่นี่
แก้ไฟล์ในหน้านี้ระวังด้วย เพราะกระทบทุกหน้า

## แผนผังไฟล์

| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | HTML ของทุกหน้า ทุกป๊อปอัป เมนู และสคริปต์ธีมใน `<head>` |
| `style.css` | CSS เพิ่มเติม (แอนิเมชัน, toast, scrollbar) นอกเหนือจาก Tailwind |
| `js/app.js` | จุดเริ่มแอป: `initApp`, โหลดข้อมูล `fetchAwards`, สลับหน้า `switchView`, เมนูมือถือ `toggleDrawer` |
| `js/core/api.js` | `API_URL` ของ Google Apps Script และ `requestAwards(payload)` (ไม่มี payload = GET, มี = POST) |
| `js/core/state.js` | สถานะกลาง: `awardData.groupedData` (ข้อมูลผลงานทั้งหมด), `appState.user`, `appState.isLoggedIn` |
| `js/ui/events.js` | `bindActions` (ระบบปุ่ม `data-action`) และ `escapeAttribute` |
| `js/ui/modal.js` | `openModal`, `closeModal`, `showToast` |
| `js/ui/award-detail.js` | ป๊อปอัปรายละเอียดผลงาน (`detail-modal`) และพรีวิวไฟล์แนบ |
| `js/features/auth.js` | ล็อกอิน, ลืมรหัสผ่าน, ออกจากระบบ, ตรวจ token, แสดงชื่อผู้ใช้ |
| `js/domain/awards.js` | ฟังก์ชันข้อมูลล้วน: แปลงวันที่, น้ำหนักรางวัล/ระดับ, สีป้ายรางวัล `getRankColorClass`, ชื่อ role ภาษาไทย `getRoleLabel`, `toArray`, บทบาทครู/ผู้บริหาร |
| `js/domain/reward-groups.js` | เลือกและจัดกลุ่มรางวัลที่รอรับ (ใช้ในหน้า 04 และรายงาน PDF/Excel) |
| `js/dev/mock-awards.js` | ข้อมูลปลอมสำหรับทดสอบ เรียกจากคอนโซลด้วย `injectMockData(100)` |
| `tests/*.mjs` | เทสต์ Node (`node --test tests/*.mjs`) |

ไลบรารีโหลดจาก CDN ใน `<head>` ของ `index.html`: Tailwind, Lucide (ไอคอน), SweetAlert2 (`Swal`), SortableJS (ลากเรียง), html2pdf (โหลดไว้แต่ตอนนี้ไม่มีโค้ดเรียกใช้), SheetJS (`XLSX`, ใช้ส่งออก Excel)

## โหลดข้อมูล

1. `initApp` (`js/app.js`) เรียก `fetchAwards()`
2. `fetchAwards` → `requestAwards()` (GET ไป `API_URL`) → เก็บที่ `awardData.rawData` แล้วเรียก `processAndRender`
3. `processAndRender` → ตั้ง `awardData.groupedData = rawData` → `handleSort()` (เรียง + เรนเดอร์หน้าผลงานทั้งหมด) → `updateDashboardStats()` → ถ้ากำลังเปิดหน้าอื่นอยู่ก็เรนเดอร์หน้านั้นใหม่
4. ถ้าโหลดพัง จะเขียนข้อความ error ลงใน `#award-list` พร้อมปุ่ม "ลองใหม่อีกครั้ง" (`data-action="fetchAwards"`)

ข้อควรรู้
- `handleSort` **เรียง `awardData.groupedData` ทับของเดิม** (in-place) ดังนั้นลำดับ index ใน array เปลี่ยนทุกครั้งที่เปลี่ยนตัวเรียงในหน้าผลงานทั้งหมด หลายหน้าใช้ index นี้เป็น `data-arg` เพื่อเปิดป๊อปอัป จึงต้องเรนเดอร์ใหม่หลังเรียงเสมอ
- หลังบ้าน Apps Script ไม่ได้อยู่ใน repo นี้ จากเครื่อง cloud เรียก `API_URL` ไม่ได้ ต้องดูผ่านเบราว์เซอร์

### โครงสร้างข้อมูลผลงาน 1 รายการ (ใน `awardData.groupedData`)

| ฟิลด์ | ความหมาย | หมายเหตุ |
|---|---|---|
| `id` | รหัสรายการ | ใช้ตอนแก้ไข/ลบ/ทำเครื่องหมายรับแล้ว |
| `timestamp` | เวลาที่บันทึกเข้าระบบ | ใช้เรียง "ล่าสุด" และแสดง "เพิ่มเมื่อ" |
| `competition` | ชื่อรายการแข่งขัน | |
| `rank` | รางวัล เช่น ชนะเลิศ, เหรียญทอง | |
| `level` | ระดับ เช่น ระดับชาติ | ข้อความภาษาไทยเต็ม |
| `organizer` | หน่วยงานที่จัด | |
| `awardDate` | วันที่ได้รับรางวัล | อาจเป็น พ.ศ. ได้ `normalizeDate` แปลงให้ |
| `onBehalfOf` | **กลุ่มสาระฯ** ที่ส่งในนาม | array หรือ string คั่นด้วย `", "` ให้ใช้ `toArray()` |
| `department` | **กลุ่มงาน** | array หรือ string เหมือนกัน |
| `students` | `[{prefix, name, grade, room}]` | |
| `teachers` | `[{prefix, name, department, roleType}]` | `teachers[].department` คือ **กลุ่มสาระของครู** ไม่ใช่กลุ่มงาน |
| `fileUrls` | ลิงก์ไฟล์หลักฐาน | array หรือ string เดี่ยว |
| `isGetReward` | รับรางวัลแล้วหรือยัง | `true` = อยู่แท็บ "รับแล้ว" ในหน้า 04 |
| `author` | username คนที่บันทึก | ใช้กรองหน้า "ผลงานของฉัน" |
| `notes` | หมายเหตุ | ตอนแก้ไขบังคับกรอก |

ระวังชื่อที่สับสน: `item.department` = กลุ่มงาน แต่ `teacher.department` = กลุ่มสาระ

## การสลับหน้า

- เมนูเดสก์ท็อป: ปุ่ม `#sidebar-dashboard`, `#sidebar-subject`, `#sidebar-form`, `#sidebar-pending`, `#sidebar-my-awards` (`data-action="switchView"`)
- เมนูมือถือ: ลิ้นชัก `#nav-drawer` เปิดปิดด้วย `toggleDrawer` ปุ่มข้างในใช้ `switchDrawerView` (สลับหน้าแล้วปิดลิ้นชัก)
- `switchView(viewName)` ใน `js/app.js`
  - หน้า `form`, `pending-rewards`, `my-awards` ต้องล็อกอิน (`checkAuth(viewName)`) ถ้ายังไม่ล็อกอินจะเปิด `login-modal` และจำหน้านั้นไว้ ล็อกอินสำเร็จแล้วพาไปหน้านั้นต่อ
  - หน้า `pending-rewards` ห้าม role `Student` (ขึ้น "เข้าถึงไม่ได้")
  - ซ่อนทุก `view-*` แล้วแสดงเฉพาะหน้าที่เลือก และเรียกฟังก์ชันเรนเดอร์ของหน้านั้น
  - `updateSidebarActiveState` ไฮไลต์เมนูที่เลือก
  - ตัวกรองกลุ่มสาระด้านซ้าย (`#sidebar-filters`) แสดงเฉพาะหน้า `subject-summary`
- เพิ่มหน้าใหม่ต้องแก้: `switchView` (ทั้งส่วนซ่อน/แสดง), `updateSidebarActiveState` (map), เมนูทั้งเดสก์ท็อปและลิ้นชักมือถือใน `index.html`, และ `processAndRender` ถ้าหน้านั้นต้องเรนเดอร์ใหม่หลังโหลดข้อมูล

## ระบบปุ่ม data-action

ปุ่มใน HTML ไม่ได้ผูก `onclick` ตรงๆ แต่ใช้ attribute:
- `data-action="ชื่อ"` → ทำงานตอน click
- `data-change="ชื่อ"` → ตอน change (select, checkbox, file input)
- `data-input="ชื่อ"` → ตอนพิมพ์ (ช่องค้นหา)
- `data-arg`, `data-arg2` → ค่าที่ส่งเข้า action

`bindActions` (`js/ui/events.js`) ฟังที่ `document` แล้วหา action ตามชื่อใน object ที่รวมไว้ใน `initApp` (`js/app.js`):
`authActions`, `dashboardActions`, `subjectSummaryActions`, `awardDetailActions`, `awardFormActions`, `myAwardsActions`, `rewardActions` และ action ของ app เอง (`switchView`, `openModal`, `closeModal`, `switchModal`, `toggleDrawer`, `toggleTheme`, `fetchAwards`)

ถ้า "กดแล้วไม่เกิดอะไร" ให้เช็ก
1. ชื่อใน `data-action` ตรงกับ key ใน `xxxActions` ไหม (สะกด/ตัวพิมพ์)
2. object `xxxActions` ถูกกระจาย (`...`) ใน `initApp` หรือยัง
3. ถ้าปุ่มอยู่ในแถวที่คลิกได้ทั้งแถว ปุ่มต้องเรียก `event.stopPropagation()` ไม่งั้นแถวจะทำงานต่อ (`bindActions` หยุดไล่ขึ้นเมื่อ `event.cancelBubble`)
4. มี error ในคอนโซลตอนโหลด module ไหม (ถ้า import พัง ทั้งแอปจะไม่ผูกปุ่มเลย)

## ล็อกอินและสิทธิ์

ไฟล์ `js/features/auth.js`

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| ปุ่มเข้าสู่ระบบ/ออกจากระบบ (หัวเดสก์ท็อป) | `#auth-section` | `updateAuthUI` |
| ปุ่มล็อกอินบนมือถือ | `#mobile-auth-section` | `updateAuthUI` |
| ข้อมูลผู้ใช้ในลิ้นชักมือถือ | `#drawer-user-info`, `#drawer-user-name`, `#drawer-user-role` | `updateAuthUI` |
| ข้อมูลผู้ใช้มุมซ้ายล่าง (เดสก์ท็อป) | `#desktop-user-info` | `updateAuthUI` |
| ป๊อปอัปล็อกอิน | `#login-modal`, `#login-username`, `#login-password`, `#btn-login-submit` | `doLogin` (กด Enter ในช่องรหัสก็ได้ ผูกใน `initAuth`) |
| ป๊อปอัปลืมรหัสผ่าน | `#forgot-password-modal`, `#forgot-username`, `#btn-forgot-submit` | `doResetPassword` |
| ออกจากระบบ | ปุ่ม `data-action="logout"` / `logoutFromProfile` | `logout` (กลับไปหน้าผลงานทั้งหมด) |

- token เก็บใน `localStorage.authToken` (มี `user_token`, `user_info` เก็บซ้ำไว้ด้วย)
- เปิดเว็บมา `initAuth` → `validateSession` ส่ง `validate_token` ไปเซิร์ฟเวอร์ ถ้าผ่านจะได้ `appState.user` (`username`, `role`)
- role ที่ใช้: `Admin` (ผู้ดูแลระบบ), `Teacher` (ครู), `Student` (นักเรียน) แปลงเป็นไทยด้วย `getRoleLabel` (`js/domain/awards.js`)
- `checkAuth(targetView)` ใช้กั้นหน้าที่ต้องล็อกอิน เก็บ `targetView` ไว้ใน `pendingView` แล้ว `doLogin` เรียก `switchView` ไปหน้านั้นหลังล็อกอินสำเร็จ (`initAuth` รับ `switchView` มาจาก `js/app.js`)
- ปุ่ม "เข้าสู่ระบบ" ที่หัวเว็บใช้ `data-action="openLogin"` ซึ่งล้าง `pendingView` ก่อน (ล็อกอินแล้วอยู่หน้าเดิม)

### action ที่ส่งไปหลังบ้าน (POST ผ่าน `requestAwards`)

| action | เรียกจาก | ไฟล์ |
|---|---|---|
| `login` | `doLogin` | `js/features/auth.js` |
| `validate_token` | `validateSession` | `js/features/auth.js` |
| `reset_password` | `doResetPassword` | `js/features/auth.js` |
| `save_award` | `saveAward` | `js/features/award-form/wizard.js` |
| `edit_award` | `submitEditAward` | `js/features/my-awards.js` |
| `delete_award` | `deleteAward` | `js/features/my-awards.js` |
| `mark_rewarded` | `executeBulkAction`, `executeUndo`, `callUnrewardAPI` (`status: false` = ย้อนกลับ) | `js/features/rewards/index.js` |

## ป๊อปอัปรายละเอียดผลงาน (detail modal)

ใช้ร่วมกันในหน้า 01, 02, 04 ไฟล์ `js/ui/award-detail.js`

- `openDetail(index)` / `openDetailFromSummary(index)` → อ่าน `awardData.groupedData[index]` → `populateDetail` → `openModal('detail-modal')`
  - **`index` ต้องเป็นตำแหน่งใน `awardData.groupedData`** ถ้าหน้าไหนส่ง index ของ array ที่กรองแล้วมา ป๊อปอัปจะเปิดผิดรายการ
- ช่องในป๊อปอัป: `#detail-title`, `#detail-date`, `#detail-rank-badge`, `#detail-level-badge`, `#detail-subject-group` (กลุ่มสาระ), `#detail-work-group-card`/`#detail-work-group` (กลุ่มงาน ซ่อนถ้าว่าง), `#detail-organizer`, `#detail-std-list`/`#detail-std-count`, `#detail-tch-list`/`#detail-tch-count`
- ไฟล์แนบ: `#evidence-actions` (รายการไฟล์), ปุ่มตา `previewFile(url)` เปิดใน `#preview-frame` ใน `#preview-container` (ลิงก์ Google Drive `/view` จะเปลี่ยนเป็น `/preview`), ถ้าไม่มีไฟล์แสดง `#detail-no-link`
- `togglePreview` กับปุ่ม `#detail-preview-btn` เป็นของเก่า อ่าน `data-embed-url` ที่ไม่มีโค้ดไหนตั้งค่าแล้ว

## ป๊อปอัป, toast, โหลด

- `openModal(id)` / `closeModal(id)` (`js/ui/modal.js`) คาดว่าใน modal มี `div` ที่ class มีคำว่า `transform` (ใช้ทำแอนิเมชันเลื่อนขึ้น) ถ้าไม่มี จะ error
- `showToast(message, type)` แสดงที่ `#toast-container` (type: `success`, `error`, `warning`, `info`)
- หน้าจอโหลดเต็มจอ: `#loading` (เปิดปิดเองในแต่ละฟีเจอร์ด้วย class `invisible` + `style.visibility`)
- ป๊อปอัปแบบยืนยัน/แจ้งผลส่วนใหญ่ใช้ SweetAlert2 (`Swal.fire`)

## ธีมมืดสว่าง

- โค้ดอยู่ในสคริปต์ inline ใน `<head>` ของ `index.html`: `toggleTheme`, `updateThemeIcons` เก็บค่าที่ `localStorage.theme`
- ปุ่มใช้ `data-action="toggleTheme"` (app.js ส่งต่อไป `window.toggleTheme`)
- สีธีมมืดใช้ class `dark:` ของ Tailwind (`darkMode: 'class'`)

## รายการตัวเลือกที่ฮาร์ดโค้ดไว้หลายที่

ถ้าจะเพิ่ม/เปลี่ยนชื่อกลุ่มสาระ กลุ่มงาน รางวัล หรือระดับ ต้องแก้ให้ครบทุกที่ ไม่งั้นข้อมูลจะไม่ตรงกัน

| รายการ | ที่อยู่ |
|---|---|
| กลุ่มสาระฯ | `index.html`: `#comp-dept-group` (ฟอร์มเพิ่ม), `#edit-on-behalf-select` (แก้ไข), `#tch-dept` (ป๊อปอัปครู) และ `DEPARTMENT_ORDER` ใน `js/domain/reward-groups.js` (ลำดับกลุ่มใน PDF) |
| กลุ่มงาน | `index.html`: `#comp-dept-work`, `#edit-dept-select` |
| รางวัล | `index.html`: `#comp-rank`, `#edit-comp-rank`; น้ำหนักใน `getRankWeight` (`js/domain/awards.js`); สีป้ายใน `getRankColorClass` (`js/domain/awards.js`, ใช้ร่วมกันทั้ง dashboard, สรุปกลุ่มสาระ, ผลงานของฉัน) |
| ระดับ | `index.html`: radio `name="level"` (ฟอร์ม), `#edit-comp-level`, `#level-filter-select` (dashboard, value เป็นคีย์ของ `normalizeLevel`), ปุ่ม `btn-filter-lvl-*` (สรุปกลุ่มสาระ); `levelMap` ใน `saveAward`; `getLevelWeight`, `normalizeLevel` (`js/domain/awards.js`); สีใน `getLevelColorClass` (`js/features/dashboard.js`) |
| ห้องเรียน 1–15 | สร้างใน `initParticipants` (`js/features/award-form/participants.js`) |
