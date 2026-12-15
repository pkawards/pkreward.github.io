# หน้า "สรุปตามกลุ่มสาระฯ"

ดูผลงานแยกตามกลุ่มสาระ ใครก็เปิดได้ไม่ต้องล็อกอิน มีตัวกรองกลุ่มสาระ ปุ่มกรองระดับ ช่องค้นหา และการ์ดนับจำนวนตามระดับ

- HTML: `<div id="view-subject-summary">` ใน `index.html` และตัวกรองด้านซ้าย `#sidebar-filters` / `#sidebar-filter-list` (อยู่ในเมนูซ้าย แสดงเฉพาะหน้านี้)
- JS หลัก: `js/features/subject-summary.js`
- เมนู: `data-arg="subject-summary"` (`#sidebar-subject`)

## ส่วนประกอบบนหน้า

| ส่วนบนหน้าจอ | element ใน `index.html` | ฟังก์ชัน (`js/features/subject-summary.js`) |
|---|---|---|
| ปุ่มย้อนกลับไปหน้าผลงานทั้งหมด | `data-action="switchView" data-arg="dashboard"` | `switchView` (`js/app.js`) |
| ช่องค้นหา "ค้นหาชื่อรายการ..." | `#subject-search-input` (`data-input="handleSubjectSearch"`) | `handleSubjectSearch` → `renderSubjectSummary` |
| ตัวกรองกลุ่มสาระ (เดสก์ท็อป อยู่ในเมนูซ้าย) | `#sidebar-filter-list` (ปุ่มสร้างด้วย JS, `data-action="setSubjectFilter"`) | `renderSubjectFilters`, `setSubjectFilter` |
| ตัวกรองกลุ่มสาระ (มือถือ dropdown) | `#subject-dropdown-mobile` (`data-change="setSubjectFilter"`) | `renderSubjectFilters`, `setSubjectFilter` |
| ปุ่มกรองระดับ: ทั้งหมด / นานาชาติ / ระดับชาติ / ระดับภาค / จังหวัด / เขตพื้นที่ / โรงเรียน | `#btn-filter-lvl-all`, `-international`, `-nation`, `-region`, `-province`, `-area`, `-school` (`data-action="setLevelFilter"`) | `setLevelFilter` |
| การ์ดสถิติ ทั้งหมด / นานาชาติ / ระดับชาติ / ระดับภาค | `#stat-summary-total`, `#stat-inter`, `#stat-nation`, `#stat-region` | `renderSubjectSummary` (ข้อ 3–4) |
| รายชื่อผลงาน (จัดกลุ่มตามกลุ่มสาระ) | `#subject-result-list` | `renderSubjectSummary` (ข้อ 5) |
| กดรายการเพื่อดูรายละเอียด / ปุ่มคลิปหนีบกระดาษ | `data-action="openDetailFromSummary" data-arg=<index ใน groupedData>` | `openDetailFromSummary` (`js/ui/award-detail.js`) |

## การไหลของข้อมูล

```
switchView('subject-summary')  (app.js)
  ├─ renderSubjectSummary()
  └─ renderSubjectFilters()   (เพราะหน้านี้เปิด #sidebar-filters)

renderSubjectSummary()
  1. กรองตามกลุ่มสาระที่เลือก  activeSubjectFilter  (ดูจาก item.onBehalfOf)
  2. กรองตามคำค้น             ชื่อรายการ, ชื่อครู, ชื่อนักเรียน
  2.5 กรองตามระดับ            activeLevelFilter เทียบกับ normalizeLevel(item.level)
  3–4. นับสถิติแล้วใส่การ์ด
  5. จัดกลุ่มตาม teacher.department แล้ววาดรายการ
```

- สถานะตัวกรองเก็บในตัวแปรระดับไฟล์ `activeSubjectFilter`, `activeLevelFilter` (ไม่รีเซ็ตเมื่อสลับหน้า)
- ระดับใช้ `normalizeLevel` (`js/domain/awards.js`) แปลงข้อความไทยเป็นคีย์ `international`, `nation`, `region`, `province`, `area`, `district`, `school`
- ตัวเลขข้างชื่อกลุ่มสาระในตัวกรอง นับจาก `onBehalfOf` ทั้งหมด ไม่สนคำค้นหรือระดับ
- สีป้ายระดับใช้ `getLevelColorClass` จาก `js/features/dashboard.js`
- โหลดข้อมูลเสร็จตอนเปิดหน้านี้อยู่ `processAndRender` (`js/app.js`) จะเรียกทั้งสองฟังก์ชันใหม่

## อาการ → ดูที่ไหน

| อาการ | ดูที่ |
|---|---|
| รายชื่อกลุ่มสาระด้านซ้ายไม่ขึ้น / ตัวเลขผิด | `renderSubjectFilters` |
| เลือกกลุ่มสาระแล้วผลงานไม่ตรง | `renderSubjectSummary` ข้อ 1 และข้อ 5 (ดูหมายเหตุด้านล่าง) |
| กดปุ่มระดับแล้วไม่เปลี่ยน / ไฮไลต์ปุ่มผิด | `setLevelFilter` และ id `btn-filter-lvl-*` ต้องตรงกับรายการ `levels` ในฟังก์ชัน |
| การ์ดสถิติผิด | `renderSubjectSummary` ข้อ 3 และ `normalizeLevel` |
| ค้นหาไม่เจอ | `renderSubjectSummary` ข้อ 2 (ค้นเฉพาะชื่อรายการ ครู นักเรียน) |
| ตัวกรองมือถือไม่ทำงาน | `#subject-dropdown-mobile` + `setSubjectFilter` (อ่าน `element.value`) |
| ตัวกรองด้านซ้ายโผล่ในหน้าอื่น / ไม่โผล่ในหน้านี้ | `switchView` ใน `js/app.js` ส่วน Show/Hide Sidebar Filters |

## จุดที่เจอตอนอ่านโค้ด (ยังไม่ได้แก้)

1. **กรองกับจัดกลุ่มใช้คนละฟิลด์** ตัวกรองดูกลุ่มสาระจาก `item.onBehalfOf` แต่หัวข้อกลุ่มในรายการใช้ `teachers[].department` (กลุ่มสาระของครู) ถ้าเลือกกลุ่มสาระหนึ่งแล้วครูของผลงานนั้นอยู่กลุ่มสาระอื่น ผลงานจะไปตกอยู่ใต้หัวข้อ "ไม่ระบุ"
2. ข้อ 1 ใช้ `item.onBehalfOf || []` ตรงๆ แทน `toArray` ถ้าเซิร์ฟเวอร์ส่งมาเป็น string การกรองจะเพี้ยน (หน้าอื่นใช้ `toArray`)
3. ไม่มีปุ่มระดับ "อำเภอ" ผลงานระดับอำเภอ (`normalizeLevel` คืน `district`) จะเห็นได้เฉพาะตอนเลือก "ทั้งหมด"
4. การ์ดสถิติมีแค่ ทั้งหมด / นานาชาติ / ชาติ / ภาค ไม่มีระดับต่ำกว่านั้น
