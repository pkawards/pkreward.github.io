# หน้า "ผลงานทั้งหมด" (Dashboard)

หน้าแรกของเว็บ ใครก็เปิดได้ไม่ต้องล็อกอิน แสดงผลงานทั้งหมดเป็นการ์ด พร้อมค้นหา ตัวกรองระดับ ตัวเรียง และสถิติ

- HTML: `<div id="view-dashboard">` ใน `index.html`
- JS หลัก: `js/features/dashboard.js`
- เมนู: `data-arg="dashboard"` (`#sidebar-dashboard`)

## ส่วนประกอบบนหน้า

| ส่วนบนหน้าจอ | element ใน `index.html` | ฟังก์ชัน (`js/features/dashboard.js` ถ้าไม่ระบุ) |
|---|---|---|
| ช่องค้นหา "ค้นหาชื่อนักเรียน, รายการ..." | `#search-input` (`data-input="handleSearch"`) | `handleSearch` |
| ตัวเรียง (ล่าสุด / รางวัล / ระดับ) | `#sort-select` (`data-change="handleSort"`) | `handleSort` → `sortAwards` |
| ตัวกรองระดับ (ทุกระดับ, นานาชาติ, ชาติ, ภาค, จังหวัด, เขต, โรงเรียน) | `#level-filter-select` (`data-change="handleLevelFilter"`) | `handleLevelFilter` → `handleSearch` |
| การ์ดสถิติ "ผลงานทั้งหมด" | `#stat-total` | `updateDashboardStats` |
| การ์ดสถิติ "ระดับชาติขึ้นไป" | `#stat-national` | `updateDashboardStats` |
| การ์ด "ผลงานของครูผู้ฝึกซ้อม 10 อันดับแรก" (กด "ดูข้อมูล") | `data-action="showTeacherStats"` | `showTeacherStats` (แสดงใน `Swal`) |
| การ์ด "ผลงานของแต่ละกลุ่มสาระ 10 อันดับแรก" (กด "ดูข้อมูล") | `data-action="showDeptStats"` | `showDeptStats` (นับจาก `onBehalfOf`) |
| รายการการ์ดผลงาน | `#award-list` | `renderAwards` |
| ปุ่ม "หลักฐาน" บนการ์ด | ปุ่ม `data-action="openDetail"` ในการ์ด | `awardDetailActions.openDetail` (`js/ui/award-detail.js`) |
| กดการ์ดเพื่อดูรายละเอียด | การ์ด `data-action="openDetail" data-arg=<index>` | `openDetail` → ป๊อปอัป `detail-modal` (ดู [00-shared](00-shared.md#ป๊อปอัปรายละเอียดผลงาน-detail-modal)) |
| เปลี่ยนหน้า (50 รายการต่อหน้า) | `#pagination-controls`, `#btn-page-prev`, `#btn-page-next`, `#page-info` | `changePage`, ค่าคงที่ `ITEMS_PER_PAGE` |

## การไหลของข้อมูล

```
fetchAwards (app.js)
  └─ processAndRender
       ├─ handleSort()        เรียง awardData.groupedData ทับของเดิม
       │    └─ handleSearch() กรองตามคำค้น + ระดับ → filteredData, รีเซ็ตเป็นหน้า 1
       │         └─ renderAwards() วาดการ์ดของหน้าปัจจุบัน
       └─ updateDashboardStats()
```

- `filteredData` และ `currentPage` เป็นตัวแปรระดับไฟล์ใน `dashboard.js`
- `handleSearch` ถูก export ไปให้ `js/features/my-awards.js` เรียกหลังแก้ไข/ลบ เพื่อให้หน้านี้อัปเดตด้วย
- `getLevelColorClass` ถูก export ไปใช้ในหน้าสรุปกลุ่มสาระด้วย แก้สีที่นี่กระทบสองหน้า

### คำค้นหาค้นอะไรบ้าง (`handleSearch`)

ชื่อรายการ (`competition`), ชื่อนักเรียน (รวมคำนำหน้า), ชื่อครู (รวมคำนำหน้า), กลุ่มงาน (`department`), กลุ่มสาระ (`onBehalfOf`), หน่วยงานที่จัด (`organizer`)

### ตัวเรียง (`sortAwards`)

- `latest` เรียงตาม `timestamp` (วันที่เพิ่มเข้าระบบ ใหม่สุดก่อน)
- `rank` ตาม `getRankWeight` (`js/domain/awards.js`)
- `level` ตาม `getLevelWeight` (`js/domain/awards.js`)

### การ์ดผลงาน (`renderAwards`)

- ป้ายรางวัล: สีเลือกจากคำในชื่อรางวัล (ทอง/ชนะเลิศ, เงิน, ทองแดง, ชมเชย)
- ป้ายระดับ: `getLevelColorClass`
- วันที่: `normalizeDate(item.awardDate)` แสดงแบบไทย, "เพิ่มเมื่อ" ใช้ `formatTimestamp(item.timestamp)`
- บรรทัดกลุ่ม: `onBehalfOf / department`
- วงกลมชื่อนักเรียน 3 คนแรก + "+N"

## อาการ → ดูที่ไหน

| อาการ | ดูที่ |
|---|---|
| ค้นหาชื่อแล้วไม่เจอ ทั้งที่มีข้อมูล | `handleSearch` (ดูว่าฟิลด์นั้นถูกค้นไหม, ข้อมูลอาจเป็น string ไม่ใช่ array ให้ใช้ `toArray`) |
| ตัวกรองระดับได้ผลไม่ตรง | `handleSearch` ส่วน Level Filter และ value ของ `<option>` ใน `#level-filter-select` |
| เรียงผิด | `sortAwards`, `getRankWeight`, `getLevelWeight` |
| ตัวเลขสถิติผิด | `updateDashboardStats` |
| อันดับครูผิด | `showTeacherStats` |
| อันดับกลุ่มสาระผิด | `showDeptStats` |
| การ์ดว่าง / ขึ้น "เกิดข้อผิดพลาดในการโหลดข้อมูล" | `fetchAwards` ใน `js/app.js` |
| กดการ์ดแล้วป๊อปอัปผิดรายการ | `renderAwards` (ค่า `data-arg`) + `openDetail` ใน `js/ui/award-detail.js` |
| วันที่ผิดปี (พ.ศ./ค.ศ.) | `normalizeDate` ใน `js/domain/awards.js` |
| ปุ่มเปลี่ยนหน้าไม่ขึ้น / กดไม่ได้ | `renderAwards` (ส่วน Update Controls) และ `changePage` |

## จุดที่เจอตอนอ่านโค้ด (ยังไม่ได้แก้)

1. **กดการ์ดตอนค้นหาหรือกรองอยู่ ป๊อปอัปอาจเปิดผิดรายการ** `renderAwards` ใส่ `data-arg` เป็นตำแหน่งใน `filteredData` แต่ `openDetail` ไปอ่าน `awardData.groupedData[index]` สองอันนี้ตรงกันเฉพาะตอนไม่ได้ค้นหา/กรอง
2. **อันดับครู (`showTeacherStats`) คะแนนเป็น 0 หมด** เพราะอ่าน `item["Award Level"]` กับ `item["Award Rank"]` ซึ่งเป็นชื่อฟิลด์แบบเก่า ข้อมูลปัจจุบันใช้ `item.level` กับ `item.rank` ลำดับที่เห็นจึงเป็นลำดับเดิมของข้อมูล ไม่ใช่คะแนนจริง
3. ตัวกรอง "ระดับชาติ" ใช้ `includes('ชาติ')` เลยรวม "นานาชาติ" มาด้วย
4. ป้ายรางวัล "เหรียญทองแดง" ได้สีทอง เพราะเช็ก `ทอง` ก่อน `ทองแดง`
5. หน้านี้ **ไม่มีตัวกรองช่วงวันที่** มีแค่ตัวเรียง "ล่าสุด (วันที่เพิ่ม)" ตัวกรองช่วงวันที่มีเฉพาะแท็บ "รับแล้ว" ในหน้า [04](04-honor-rewards.md)
