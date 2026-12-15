# หน้า "รางวัลเชิดชูเกียรติ" (รอรับ / รับแล้ว)

หน้าติดตามว่ารางวัลไหนแจกให้นักเรียนแล้วหรือยัง และส่งออกรายงานเชิดชูเกียรติเป็น PDF / Excel
ต้องล็อกอิน และเปิดได้เฉพาะครูกับแอดมิน (role `Student` ถูกกั้นใน `switchView` ของ `js/app.js`)

- HTML: `<div id="view-pending-rewards">` ใน `index.html` บวกส่วนที่อยู่นอก view: แถบเลือกหลายรายการ `#selection-action-bar` และ toast เลิกทำ `#undo-toast` (อยู่ใกล้ท้ายไฟล์)
- เมนู: `data-arg="pending-rewards"` (`#sidebar-pending`)
- JS:

| ไฟล์ | หน้าที่ |
|---|---|
| `js/features/rewards/index.js` | ตัวควบคุมหลัก: แท็บ, โหมดเลือก, ยืนยันรับ/ซ่อน, เลิกทำ, ย้อนกลับจาก "รับแล้ว", ตัวกรองช่วงวันที่, `rewardActions` |
| `js/features/rewards/pending-view.js` | วาดแท็บ "รอรับ" (ตารางเดสก์ท็อป + การ์ดมือถือ) `renderPendingRewardList`, พับ/กางกลุ่ม `toggleDeptGroup` |
| `js/features/rewards/received-view.js` | วาดแท็บ "รับแล้ว" `renderReceivedRewardList`, แถบลบหลายรายการ `updateReceivedBulkBar` |
| `js/domain/reward-groups.js` | `selectPendingRewards` (เลือกรายการที่ยังไม่รับ + ค้นหา), `groupPendingRewards` (จัดกลุ่มตามกลุ่มสาระ + ลำดับ `DEPARTMENT_ORDER`) |
| `js/reports/pending-rewards.js` | ส่งออก: `savePendingRewardsPDF`, `savePendingRewardsExcel`, `buildPendingRewardsPrintHTML` |
| `js/reports/honor-report.js` | `buildHonorReport` สร้าง HTML ของรายงาน PDF (A4 แนวนอน, ตารางต่อกลุ่มสาระ) |

## ส่วนหัวของหน้า

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| ปุ่ม "เลือกรายการ" | `#btn-toggle-select` (`data-action="toggleSelectionMode"`) | `toggleSelectionMode` |
| ปุ่มไอคอนดาวน์โหลด PDF | `data-action="savePendingRewardsPDF"` | `savePendingRewardsPDF(pendingRewardData)` |
| ปุ่มไอคอน Excel | `data-action="savePendingRewardsExcel"` | `savePendingRewardsExcel(pendingRewardData)` |
| ปุ่ม "พิมพ์รายงาน" | `data-action="printPendingRewards"` | `printPendingRewards` (เรียก `savePendingRewardsPDF` เหมือนปุ่ม PDF) |
| แท็บ "รอรับ" / "รับแล้ว" + ตัวเลข | `#tab-pending`, `#tab-pending-count`, `#tab-received`, `#tab-received-count` (`data-action="switchRewardTab"`) | `switchRewardTab`, `updateRewardTabCounts` |

ปุ่มเลือก/PDF/พิมพ์ จะซ่อนเมื่ออยู่แท็บ "รับแล้ว" (`switchRewardTab`)

## แท็บ "รอรับ" (`#reward-tab-pending`)

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| ช่องค้นหา "ค้นหารายการ, ชื่อนักเรียน..." | `#pending-search-input` (`data-input="renderPendingRewards"`) | `renderPendingRewards` → `renderPendingRewardList` → `selectPendingRewards(data, query)` |
| ตารางเดสก์ท็อป (รางวัล, รายการแข่งขัน, ระดับ, หน่วยงาน, นักเรียน, ครูที่ปรึกษา, หลักฐาน) | `#pending-rewards-table` (สร้าง `<tbody>` ต่อกลุ่มด้วย JS) | `renderPendingRewardList` |
| การ์ดมือถือ | `#pending-rewards-cards` | `renderPendingRewardList` (ส่วนล่างของฟังก์ชัน) |
| แถบหัวกลุ่มสีเหลือง (ลากเรียงกลุ่มได้, กดพับ/กาง) | `dept-group-N`, ปุ่ม `data-action="toggleDeptGroup"` | Sortable ใน `renderPendingRewardList`, `toggleDeptGroup` |
| ปุ่มหลักฐาน | `data-action="openPendingEvidence"` (`data-file-url` ถ้ามีไฟล์เดียว, `data-arg` ถ้าหลายไฟล์) | ไฟล์เดียว → `previewFile`, หลายไฟล์ → `openDetailFromSummary` (`js/ui/award-detail.js`) |
| ข้อความ "ไม่พบรายการที่รอรับรางวัล" | `#no-pending-data` | `renderPendingRewardList` |

กติกาการเลือกรายการ (`selectPendingRewards`)
- เอาทุกผลงานที่ `isGetReward !== true` รวมเกียรติบัตร "เข้าร่วม" ด้วย
- นักเรียนที่ได้หลายรางวัลจะขึ้นทุกรางวัล (ไม่ตัดเหลืออันสูงสุดแล้ว เปลี่ยนใน PR #22)
- คืน **สำเนา** ของแต่ละรายการ พร้อม `_origIndex` ชี้กลับไปตำแหน่งใน `awardData.groupedData`
- ค้นหาจาก ชื่อรายการ, ชื่อนักเรียน, ชื่อครู

กติกาการจัดกลุ่ม (`groupPendingRewards`)
- ใช้ `onBehalfOf` (กลุ่มสาระ) ก่อน ถ้าไม่มีใช้ `department` (กลุ่มงาน) ถ้าไม่มีทั้งคู่เป็น "อื่นๆ"
- "กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี" กับ "งานห้องเรียนพิเศษ SMTE" รวมเป็น "ห้องเรียนพิเศษ SMTE กับ วิทยาศาสตร์"
- ลำดับกลุ่มตาม `DEPARTMENT_ORDER` กลุ่มที่ไม่อยู่ในรายการไปอยู่ท้าย
- การลากเรียงกลุ่มบนหน้าจอเปลี่ยนแค่ DOM **ไม่มีผลกับ PDF/Excel**

### โหมดเลือกหลายรายการ

| ส่วน | element | ฟังก์ชัน (`rewards/index.js`) |
|---|---|---|
| เปิด/ปิดโหมด | `#btn-toggle-select` | `toggleSelectionMode` (แสดง `.select-col`, `.row-checkbox`, เลื่อน `#selection-action-bar` ขึ้น) |
| คลิกแถว/การ์ดเพื่อเลือก | แถว `data-action="handleRowSelect" data-arg=<_origIndex>` | `handleRowSelect`, `updateSelectionUI` |
| "เลือกแล้ว N รายการ" | `#selected-count` | `updateSelectionUI` |
| ปุ่ม "เลือกทั้งหมด" | `data-action="selectAllVisible"` | `selectAllVisible` |
| ปุ่ม "ไม่รับ/ซ่อน" | `data-action="executeBulkAction" data-arg="reject"` | `executeBulkAction('reject')` |
| ปุ่ม "ยืนยันรับรางวัล" | `data-action="executeBulkAction" data-arg="receive"` | `executeBulkAction('receive')` |

`executeBulkAction` → ยืนยันใน `Swal` → POST `action: "mark_rewarded"` พร้อม `ids` → ตั้ง `isGetReward = true` ในข้อมูลในเครื่อง → แสดง `#undo-toast` 8 วินาที (`showUndoToast`)
กด "เลิกทำ" (`#undo-toast-btn`, `executeUndo`) → POST `mark_rewarded` พร้อม `status: false` → คืนกลับแท็บรอรับ

`selectedItems` เก็บเป็น index ของ `awardData.groupedData` (ค่า `_origIndex`)

## แท็บ "รับแล้ว" (`#reward-tab-received`)

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| ช่องค้นหา | `#received-search-input` (`data-input="renderReceivedRewards"`) | `renderReceivedRewards` → `renderReceivedRewardList` |
| ตัวกรองช่วงวันที่ (ปุ่ม + ป๊อปโอเวอร์) | `#date-range-toggle`, `#date-range-label`, `#date-range-picker` | `toggleDateRangePicker`; คลิกนอกกล่องแล้วปิด (`initRewards`) |
| ปุ่มช่วงสำเร็จรูป: ทั้งหมด, เดือนนี้, เดือนที่แล้ว, 3 เดือน, 6 เดือน, ปีนี้ | `.date-preset-btn` (`data-action="setDatePreset" data-arg="all"/"this-month"/...`) | `setDatePreset` |
| เลือกวันที่เอง | `#date-range-from`, `#date-range-to` (`data-change="applyCustomDateRange"`) | `applyCustomDateRange` |
| ล้างช่วงวันที่ | `data-action="clearDateRange"` | `clearDateRange` |
| ตารางเดสก์ท็อป / การ์ดมือถือ | `#received-rewards-table`, `#received-rewards-tbody`, `#received-rewards-cards`, `#no-received-data` | `renderReceivedRewardList` |
| เช็กบ็อกซ์เลือกทั้งหมด / รายแถว | `#received-select-all` (`data-change="toggleReceivedSelectAll"`), เช็กบ็อกซ์แถว `toggleReceivedItem` | `toggleReceivedSelectAll`, `toggleReceivedItem` |
| แถบย้อนกลับหลายรายการ | `#received-bulk-bar`, `#received-selected-count`, ปุ่ม `data-action="bulkUnreward"` | `updateReceivedBulkBar`, `bulkUnreward` |
| ปุ่มย้อนกลับรายรายการ | `data-action="unrewardSingle" data-arg=<index>` | `unrewardSingle` → `callUnrewardAPI` |

- ตัวกรองวันที่ใช้ `awardDate` (วันที่ได้รางวัล) ไม่ใช่วันที่กดรับ รายการที่ไม่มี `awardDate` จะหายไปเมื่อเลือกช่วงวันที่
- เรียง: รายการที่เพิ่งย้ายมา (`recentlyMovedIds`, มีป้าย) ขึ้นก่อน แล้วตาม `getLevelWeight * 100 + getRankWeight`

## ส่งออกรายงาน

ทั้ง PDF และ Excel ใช้ `pendingRewardData` คือ**รายการที่แสดงอยู่ในแท็บรอรับตอนนั้น** (ถ้าพิมพ์ค้นหาไว้ รายงานก็จะมีแค่ผลค้นหา)

### PDF (`savePendingRewardsPDF`)
1. `buildPendingRewardsPrintHTML(items)` → `groupPendingRewards` → `buildHonorReport` (เรียงในกลุ่มด้วยคะแนน `getLevelWeight * 100 + getRankWeight`)
2. เปิดหน้าต่างใหม่ `window.open` แล้วเขียน HTML ลงไป ผู้ใช้กดปุ่ม "บันทึก PDF / พิมพ์" (`.btn-print`) ในหน้าต่างนั้นเพื่อเรียก `print()`
3. รายงาน: A4 แนวนอน หัวกลุ่มสีเหลือง คอลัมน์ รางวัล / รายการแข่งขัน / ระดับ / หน่วยงาน / คำนำหน้า / ชื่อ–สกุล / ชั้น / ห้อง แต่ละรางวัลแสดงนักเรียนและครู ("ครูที่ปรึกษา") แบ่งก้อนละ 4 คนเพื่อให้ตัดหน้าได้
4. ถ้า popup ถูกบล็อก ขึ้น toast "กรุณาอนุญาต Popup"

### Excel (`savePendingRewardsExcel`)
ใช้ SheetJS (`XLSX` จาก CDN) ชีต "รางวัลรอรับ" ไฟล์ `รายงานสรุปเหรียญรางวัล.xlsx` มีแถวหัวกลุ่มที่ merge ทั้งแถว

## อาการ → ดูที่ไหน

| อาการ | ดูที่ |
|---|---|
| นักเรียน/ครูเข้าไม่ได้ ขึ้น "เข้าถึงไม่ได้" | `switchView` ใน `js/app.js` (กั้น `Student`) และ role ที่เซิร์ฟเวอร์ส่งมา |
| รายการที่ควรรอรับไม่ขึ้น หรือรับแล้วยังขึ้น | `selectPendingRewards` (`isGetReward`) |
| ขึ้นผิดกลุ่ม / ลำดับกลุ่มผิด | `groupPendingRewards`, `DEPARTMENT_ORDER` |
| PDF ว่าง / ไม่เปิด | `savePendingRewardsPDF` (popup), `buildHonorReport`; Safari มีปัญหา PDF ว่างที่ยังไม่ได้แก้ (ใช้ Brave แทน) |
| PDF ขาดคน / ซ้ำ / ตัดหน้าแปลก | `buildHonorReport` (`awardRows`, CSS `@page`, `break-inside`) และเทสต์ `tests/honor-report.test.mjs`, `tests/pending-rewards.test.mjs` |
| Excel ไม่ดาวน์โหลด | `savePendingRewardsExcel` (เช็กว่า `XLSX` โหลดจาก CDN ได้) |
| กดยืนยันรับแล้วไม่ย้ายแท็บ / error | `executeBulkAction` และคำตอบจากหลังบ้าน (`mark_rewarded`) |
| เลิกทำไม่ได้ | `executeUndo`, `callUnrewardAPI` |
| ตัวกรองช่วงวันที่ผิด | `setDatePreset`, `applyCustomDateRange` (`rewards/index.js`) และส่วนกรองใน `renderReceivedRewardList` |
| ตัวเลขบนแท็บไม่ตรง | `updateRewardTabCounts` |
| พับ/กางกลุ่มไม่ได้ | `toggleDeptGroup` (`pending-view.js`) |

## จุดที่เจอตอนอ่านโค้ด (ยังไม่ได้แก้)

1. **ปุ่ม "เลือกทั้งหมด" ใช้ไม่ได้จริง** `selectAllVisible` หา index ด้วย `awardData.groupedData.indexOf(item)` แต่ `pendingRewardData` เป็นสำเนา (`{...item}`) จึงได้ `-1` ทุกตัว ควรใช้ `item._origIndex`
2. ปุ่ม "ไม่รับ/ซ่อน" ส่ง `mark_rewarded` เหมือนปุ่มยืนยันรับทุกอย่าง รายการที่ "ซ่อน" จึงไปโผล่ในแท็บ "รับแล้ว"
3. Excel คอลัมน์ชั้น/ห้อง เขียน `ม.${grade}` แต่ `grade` ที่บันทึกจากฟอร์มเป็น `"ม.1"` อยู่แล้ว น่าจะออกมาเป็น "ม.ม.1/3"
4. ปุ่มช่วงวันที่สำเร็จรูปคำนวณวันด้วย `toISOString()` (เวลา UTC) ในไทย (UTC+7) วันสิ้นเดือนอาจเลื่อนไปหนึ่งวัน
5. Safari "Save as PDF" ได้หน้าว่าง (บันทึกไว้แล้วว่าพักไว้ก่อน ใช้ Brave แทน)
