# หน้า "ผลงานของฉัน"

รายการผลงานที่ผู้ใช้คนนั้นบันทึกเอง กดเพื่อแก้ไขหรือลบได้ ต้องล็อกอิน
แอดมิน (role `Admin`) เห็นและแก้ได้ทุกผลงานในระบบ

- HTML: `<div id="view-my-awards">` และป๊อปอัปแก้ไข `#edit-award-modal` ใน `index.html`
- JS: `js/features/my-awards.js` ทั้งไฟล์
- เมนู: `data-arg="my-awards"` (`#sidebar-my-awards`) หรือกดชื่อผู้ใช้ในลิ้นชักมือถือ (`#drawer-user-info`)

## ส่วนประกอบบนหน้า

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| ปุ่มย้อนกลับ | `data-action="switchView" data-arg="dashboard"` | `switchView` (`js/app.js`) |
| คำอธิบายใต้หัวข้อ (ผู้ใช้ทั่วไป / แอดมิน) | `#my-awards-subtitle` | `renderMyAwards` |
| การ์ดโปรไฟล์ (ตัวอักษรแรก, username, role, จำนวน) | `#my-awards-profile`, `#my-awards-avatar`, `#my-awards-name`, `#my-awards-role`, `#my-awards-count` | `renderMyAwards` |
| ช่องค้นหา | `#my-awards-search` (`data-input="renderMyAwards"`) | `renderMyAwards` |
| รายการผลงาน (ใหม่สุดก่อน) | `#my-awards-list`, ว่างแสดง `#no-my-awards` | `renderMyAwards` |
| กดรายการเพื่อแก้ไข | `data-action="openEditAwardModal" data-arg=<ลำดับในรายการที่กรองแล้ว>` | `openEditAwardModal` |

### ใครเห็นอะไร (`renderMyAwards`)
- แอดมิน: ทุกผลงาน และมีป้าย "โดย <author>"
- คนอื่น: เฉพาะผลงานที่ `item.author === appState.user.username`
- ค้นหาจาก ชื่อรายการ, ชื่อนักเรียน, ชื่อครู (ไม่รวมคำนำหน้า)

## ป๊อปอัปแก้ไข (`#edit-award-modal`)

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| id รายการ (ซ่อน) | `#edit-award-id` | ตั้งใน `openEditAwardModal` |
| ชื่อรายการ, รางวัล, ระดับ, หน่วยงาน, วันที่ | `#edit-comp-name`, `#edit-comp-rank`, `#edit-comp-level`, `#edit-comp-org`, `#edit-comp-date` | `openEditAwardModal` เติมค่า |
| กลุ่มสาระฯ (ชิป) | `#edit-on-behalf-select` (`data-change="addEditOnBehalf"`), `#edit-on-behalf-chips` | `addEditOnBehalf`, `removeEditOnBehalf`, `renderEditOnBehalfChips` |
| กลุ่มงาน (ชิป + "อื่นๆ") | `#edit-dept-select` (`data-change="handleEditDeptChange"`), `#edit-dept-other-container`, `#edit-dept-other-input`, ปุ่ม `addEditDeptOther`, `#edit-dept-chips` | `handleEditDeptChange`, `addEditDeptOther`, `removeEditDept`, `renderEditDeptChips` |
| นักเรียน (แถวแก้ได้ในที่) | `#edit-students-list`, ปุ่ม `addEditStudent`, ลบ `removeEditStudent` | `renderEditStudentRow`, `collectEditStudents` |
| ครู/ผู้บริหาร (แถวแก้ได้ในที่) | `#edit-teachers-list`, ปุ่ม `addEditTeacher`, ลบ `removeEditTeacher`; select ในแถว `toggleEditTchRole`, `toggleEditTchPrefixOther`, `toggleEditTchDeptOther` | `renderEditTeacherRow`, `collectEditTeachers` |
| แนบไฟล์ใหม่ (ไม่บังคับ) | `#edit-evidence-cert`, `#edit-evidence-photo` (`chooseEditFile`, `handleEditFileSelect`, `clearEditFile`), `#edit-cert-*`, `#edit-photo-*` | `handleEditFileSelect`, `resetEditFileUI`, `clearEditFile`, `fileToBase64` |
| หมายเหตุ (บังคับ) | `#edit-notes`, `#edit-notes-error` | ตรวจใน `submitEditAward` |
| ปุ่มลบ | `#edit-award-delete-btn` (`data-action="deleteAward"`) | `deleteAward` |
| ปุ่มบันทึก | `#edit-award-submit-btn` (`data-action="submitEditAward"`) | `submitEditAward` |
| ปุ่มปิด | `data-action="closeModal" data-arg="edit-award-modal"` | `closeModal` |

### เปิดป๊อปอัป (`openEditAwardModal(localIdx)`)
- **คำนวณรายการซ้ำแบบเดียวกับ `renderMyAwards`** (กรองผู้เขียน + คำค้น + เรียงตาม `timestamp`) แล้วหยิบตัวที่ `localIdx` ถ้าแก้ตัวกรองหรือการเรียงที่ฟังก์ชันหนึ่ง **ต้องแก้อีกฟังก์ชันให้ตรงกัน** ไม่งั้นจะเปิดผิดรายการ
- ชื่อนักเรียน/ครูถูกแยกเป็นชื่อ-นามสกุลด้วยช่องว่างแรก
- รางวัลและระดับ: ถ้าค่าเดิมไม่ตรงกับ `<option>` ใดเลย select จะว่าง
- เก็บภาพรวมข้อมูลตอนเปิด (`getEditFormSnapshot` → `editOriginalSnapshot`) ไว้เทียบว่ามีการแก้ไหม

### บันทึก (`submitEditAward`)
1. ต้องมี id, token, หมายเหตุ
2. ถ้าไม่มีอะไรเปลี่ยนและไม่มีไฟล์ใหม่ → toast "ไม่มีข้อมูลที่เปลี่ยนแปลง" แล้วปิด
3. ครู role `teacher` ต้องมีกลุ่มสาระ
4. POST `action: "edit_award"` พร้อม `id`, `awardRank`, `competitionName`, `awardLevel`, `organizer`, `awardDate`, `onBehalfOf`, `department`, `students`, `teachers` (ส่งเป็น array ไม่ใช่ JSON string ต่างจาก `save_award`), `notes`, ไฟล์ใหม่
5. สำเร็จ → แก้ข้อมูลในเครื่อง (`awardData.groupedData`) → `renderMyAwards()` + `handleSearch()` (อัปเดตหน้าผลงานทั้งหมด) ไม่ได้รีโหลดหน้า

### ลบ (`deleteAward`)
ยืนยันใน `Swal` → POST `action: "delete_award"` พร้อม `id` → ลบออกจาก `awardData.groupedData` → `renderMyAwards()` + `handleSearch()`

## อาการ → ดูที่ไหน

| อาการ | ดูที่ |
|---|---|
| ไม่เห็นผลงานที่ตัวเองบันทึก | `renderMyAwards` (เทียบ `item.author` กับ `user.username` ต้องตรงทุกตัวอักษร) และค่า `author` ที่ `saveAward` ส่งไป |
| กดรายการแล้วป๊อปอัปเปิดผิดรายการ | `openEditAwardModal` ต้องกรอง/เรียงเหมือน `renderMyAwards` |
| ช่องรางวัล/ระดับว่างตอนเปิดแก้ไข | `<option>` ของ `#edit-comp-rank` / `#edit-comp-level` ไม่มีค่านั้น |
| วันที่ในป๊อปอัปเลื่อนไปหนึ่งวัน | ส่วน Date ใน `openEditAwardModal` (`toISOString`) |
| บันทึกแล้วขึ้น "ไม่มีข้อมูลที่เปลี่ยนแปลง" ทั้งที่แก้แล้ว | `getEditFormSnapshot` (ดูว่าช่องที่แก้ถูกรวมในภาพรวมไหม) |
| บันทึก/ลบแล้ว error | `submitEditAward` / `deleteAward` และ `result.message` จากหลังบ้าน |
| บันทึกแล้วหน้าอื่นยังเป็นข้อมูลเก่า | ส่วนอัปเดตข้อมูลในเครื่องหลังสำเร็จใน `submitEditAward` (หน้าสรุปกลุ่มสาระ/รางวัลจะเรนเดอร์ใหม่ตอนสลับเข้าไป) |
| ชื่อผู้ใช้/role ในการ์ดโปรไฟล์ไม่ถูก | `renderMyAwards` ส่วน Update profile card |

## จุดที่เจอตอนอ่านโค้ด (ยังไม่ได้แก้)

1. `#edit-comp-rank` ไม่มีตัวเลือก "อื่นๆ" ผลงานที่บันทึกรางวัลแบบพิมพ์เองจะเปิดมาเป็นช่องว่าง ถ้ากดบันทึกโดยไม่เลือกใหม่ รางวัลจะถูกส่งเป็นค่าว่าง
2. ไฟล์ที่แนบตอนแก้ไขไม่มี `category` (`certificate`/`photo`) ต่างจากตอนเพิ่มใหม่ ขึ้นกับหลังบ้านว่าใช้ค่านี้ไหม
3. role ในการ์ดโปรไฟล์แสดงเป็นภาษาอังกฤษ (`Admin`, `Teacher`) ไม่ได้แปลงเป็นไทยเหมือนเมนู
