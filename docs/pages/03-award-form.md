# หน้า "เพิ่มข้อมูลใหม่" (ฟอร์ม 5 ขั้น)

ฟอร์มบันทึกผลงานใหม่ ต้องล็อกอินก่อน (ทุก role) แบ่งเป็น 5 ขั้น มีแถบความคืบหน้าด้านบน และบันทึกแบบร่างอัตโนมัติ

- HTML: `<div id="view-form">` ใน `index.html` ข้างในมี `#wizard-progress`, `<form id="wizard-form">`, `#step-1` ถึง `#step-5`, และป๊อปอัป `#student-modal`, `#teacher-modal` (อยู่ท้ายไฟล์)
- เมนู: `data-arg="form"` (`#sidebar-form`)
- JS:

| ไฟล์ | หน้าที่ |
|---|---|
| `js/features/award-form.js` | รวม action ของฟอร์ม (`awardFormActions`) และ `initAwardForm` (ผูก listener, แปลง พ.ศ., กู้แบบร่าง) |
| `js/features/award-form/state.js` | `formState`: `currentStep`, `students`, `teachers`, `selectedDeptGroups`, `selectedWorkGroups` |
| `js/features/award-form/wizard.js` | เปลี่ยนขั้น + ตรวจข้อมูล (`changeStep`), กลุ่มสาระ/กลุ่มงาน, หน้าสรุป (`renderSummary`), ส่งข้อมูล (`saveAward`) |
| `js/features/award-form/participants.js` | เพิ่ม/แก้/ลบ/ลากเรียง นักเรียนและครู |
| `js/features/award-form/attachments.js` | เลือกไฟล์หลักฐาน ตรวจขนาด/ชนิด แปลง base64 |
| `js/features/award-form/draft.js` | แบบร่างใน `localStorage` (`pk_form_draft`) |

## ส่วนประกอบแต่ละขั้น

### แถบความคืบหน้าและปุ่มล่าง

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| "ขั้นตอนที่ X/5" และแถบสี | `#step-indicator`, `#progress-bar` | `updateWizardUI` (`wizard.js`) |
| ปุ่มย้อนกลับ / ถัดไป | `#btn-prev` (`data-arg="-1"`), `#btn-next` (`data-arg="1"`), `data-action="changeStep"` | `changeStep` |
| ปุ่มบันทึก (ขั้น 5 เท่านั้น) | `#btn-submit` (`data-action="saveAward"`) | `saveAward` |

### ขั้น 1: ข้อมูลการแข่งขัน (`#step-1`)

| ช่อง | element | ฟังก์ชัน / หมายเหตุ |
|---|---|---|
| ชื่อรายการแข่งขัน * | `#comp-name`, ข้อความ error `#err-comp-name` | ตรวจใน `changeStep` |
| กลุ่มสาระฯ * (เลือกได้หลายอัน) | `#comp-dept-group` (`data-change="addDeptGroup"`), รายการที่เลือก `#dept-group-list` | `addDeptGroup`, `removeDeptGroup`, `renderDeptGroups` ("ไม่มีกลุ่มสาระ" เลือกแล้วล้างอันอื่น) |
| กลุ่มงาน * (เลือกได้หลายอัน, มี "อื่นๆ") | `#comp-dept-work` (`data-change="handleWorkGroupChange"`), ช่องพิมพ์ `#work-other-container`/`#comp-work-other`, รายการ `#dept-work-list` | `handleWorkGroupChange`, `addWorkGroup`, `removeWorkGroup`, `renderWorkGroups` และ listener ใน `setupFormListeners` |
| หน่วยงานที่จัด * | `#comp-org`, `#err-comp-org` | |
| วันที่ได้รับรางวัล * | `#comp-date`, `#err-comp-date` | ถ้าปี > 2400 จะลบ 543 ให้อัตโนมัติ (listener ใน `initAwardForm`) |
| รางวัล * (มี "อื่นๆ") | `#comp-rank`, ช่องพิมพ์ `#comp-rank-other`, `#err-comp-rank` | toggle ช่อง "อื่นๆ" ใน `setupFormListeners` |
| ระดับ * | radio `name="level"` ค่า `school`, `district`, `area`, `province`, `region`, `nation`, `inter` ใน `#level-container` | แปลงเป็นข้อความไทยด้วย `levelMap` (มีสองที่: `renderSummary` และ `saveAward`) |

### ขั้น 2: หลักฐาน (`#step-2`)

| ส่วน | element | ฟังก์ชัน |
|---|---|---|
| กล่องเกียรติบัตร | กล่อง `data-action="chooseAwardFile" data-arg="evidence-cert"`, input `#evidence-cert` (`data-change="handleFileSelect"`), `#cert-placeholder`, `#cert-preview`, `#cert-name` | `handleFileSelect` → `validateAndSetFile` → `updateFileUI` |
| กล่องรูปกิจกรรม | เหมือนกัน แต่ `photo`: `#evidence-photo`, `#photo-placeholder`, `#photo-preview`, `#photo-name` | เหมือนกัน |
| ปุ่มลบไฟล์ | `data-action="clearSpecificFile" data-arg="cert"/"photo"` | `clearSpecificFile` |
| ข้อความ "ต้องแนบอย่างน้อย 1" | `#file-error` | `changeStep` (ขั้น 2) |

- จำกัด 30MB (`MAX_FILE_SIZE`) และชนิด jpeg/png/gif/pdf เท่านั้น
- ไฟล์เก็บใน `evidenceFiles` (หน่วยความจำ) **ไม่ได้อยู่ในแบบร่าง** รีเฟรชแล้วต้องแนบใหม่

### ขั้น 3: รายชื่อนักเรียน (`#step-3`)

| ส่วน | element | ฟังก์ชัน (`participants.js`) |
|---|---|---|
| รายการนักเรียน (ลากเรียงได้) | `#student-list` | `renderStudents`, `initStudentSortable` |
| ปุ่มเพิ่มนักเรียน | `data-action="openStudentModal" data-arg="-1"` | `openStudentModal(-1)` |
| ปุ่มแก้ไข / ลบในแต่ละแถว | `openStudentModal` (index), `removeStudent` | |
| ป๊อปอัปนักเรียน | `#student-modal`: `#std-title`, `#std-firstname`, `#std-lastname`, `#std-grade`, `#std-room`, ปุ่ม `saveStudent` | `saveStudent` (ต้องมีชื่อและนามสกุล) |

ตัวเลือกห้อง 1–15 สร้างใน `initParticipants`

### ขั้น 4: ผู้บริหารและครู (`#step-4`)

| ส่วน | element | ฟังก์ชัน (`participants.js`) |
|---|---|---|
| รายการครู (ลากเรียงได้) | `#teacher-list` | `renderTeachers`, `initTeacherSortable` |
| ปุ่มเพิ่มครู | `data-action="openTeacherModal" data-arg="-1"` | `openTeacherModal(-1)` |
| ป๊อปอัปครู | `#teacher-modal`: `#tch-title` (+ `#tch-title-other`), `#tch-firstname`, `#tch-lastname`, `#tch-role` (ครู/ผู้บริหาร), `#tch-dept-container`/`#tch-dept` (+ `#tch-dept-other`), ปุ่ม `saveTeacher` | `saveTeacher`; เลือก "ผู้บริหาร" จะซ่อนกลุ่มสาระ (`updateTeacherDepartmentVisibility`) |

บทบาทครู/ผู้บริหารอ่านด้วย `getPersonRoleType` และแสดงด้วย `getPersonRoleSummary` (`js/domain/awards.js`)

### ขั้น 5: ตรวจสอบข้อมูล (`#step-5`)

`renderSummary` (`wizard.js`) เติม `#summary-comp-name`, `#summary-comp-level`, `#summary-comp-rank`, `#summary-comp-date`, `#summary-comp-dept`, `#summary-comp-org`, `#summary-evidence-container`/`#summary-evidence-text`, `#summary-student-count`/`#summary-student-list`, `#summary-teacher-count`/`#summary-teacher-list` ถูกเรียกเมื่อเข้าขั้น 5 จาก `updateWizardUI`

## การตรวจข้อมูล (`changeStep`)

- ตรวจเฉพาะตอนกด "ถัดไป" จาก **ขั้น 1** (ทุกช่อง * รวมกลุ่มสาระและกลุ่มงานอย่างน้อย 1) และ **ขั้น 2** (ไฟล์อย่างน้อย 1)
- ขั้น 3 และ 4 ไม่บังคับ ไม่มีนักเรียนหรือครูก็ส่งได้
- `saveAward` ตรวจซ้ำอีกสองอย่าง: ต้องมีไฟล์ และครูที่เป็น role `teacher` ต้องมีกลุ่มสาระ
- ช่องที่ผิดจะขึ้นกรอบแดง (`showError`) และเลื่อนไปช่องแรกที่ผิด

## การบันทึก (`saveAward`)

1. เปิด `#loading`
2. แปลงไฟล์เป็น base64 (`convertFileToBase64`)
3. ส่ง POST `action: "save_award"` พร้อม `token`, `author` (username), `awardRank`, `competitionName`, `awardLevel` (ไทย), `organizer`, `awardDate`, `onBehalfOf` (กลุ่มสาระ), `department` (กลุ่มงาน), `students` / `teachers` / `files` (เป็น JSON string)
   - นักเรียน: `{prefix, name: "ชื่อ นามสกุล", grade, room}`
   - ครู: `{roleType, prefix, name, department}` (ผู้บริหาร `department` ว่าง)
4. สำเร็จ → ลบแบบร่าง (`clearFormDraft`) → แจ้งสำเร็จ → `location.reload()`
5. ไม่สำเร็จ → `Swal` แจ้ง error (ข้อความจาก `result.error`)

## แบบร่างอัตโนมัติ (`draft.js`)

- `initAutoSave` ฟัง `input`/`change` บน `#wizard-form` แล้วบันทึก (หน่วง 1 วิ / 0.5 วิ) ลง `localStorage.pk_form_draft`
- เก็บ: ช่องในขั้น 1, กลุ่มสาระ, กลุ่มงาน, นักเรียน, ครู, ขั้นปัจจุบัน (ไม่เก็บไฟล์)
- เปิดหน้าใหม่ `restoreFormDraft` กู้คืนถ้าบันทึกไว้ไม่เกิน 24 ชม. (ขึ้น toast "กู้คืนแบบร่างที่บันทึกไว้แล้ว") แต่ไม่ได้พากลับไปขั้นที่ค้างไว้
- เพิ่ม/แก้คนเรียก `autoSaveForm` เอง แต่ `removeStudent`/`removeTeacher` และการลากเรียงไม่ได้เรียก จะถูกบันทึกตอนมีการพิมพ์ครั้งถัดไป

## อาการ → ดูที่ไหน

| อาการ | ดูที่ |
|---|---|
| กด "ถัดไป" ไม่ไป ทั้งที่กรอกครบ | `changeStep` (ดูว่าช่องไหนถูกตรวจ), กลุ่มสาระ/กลุ่มงานต้องกดเลือกให้ขึ้นในรายการ ไม่ใช่แค่เลือกใน dropdown |
| เลือกกลุ่มสาระ/กลุ่มงานแล้วไม่ขึ้น | `addDeptGroup` / `handleWorkGroupChange` / `addWorkGroup` |
| "อื่นๆ" ของกลุ่มงาน/รางวัล/คำนำหน้า/กลุ่มสาระครู ไม่โผล่ช่องพิมพ์ | `setupFormListeners`, `handleWorkGroupChange`, `initParticipants` |
| แนบไฟล์แล้วไม่ขึ้นชื่อ / ขึ้น "รองรับเฉพาะ..." | `validateAndSetFile`, `updateFileUI` (`attachments.js`) |
| เพิ่ม/แก้นักเรียนแล้วข้อมูลไม่ขึ้น หรือแก้แล้วไปทับคนอื่น | `openStudentModal`, `saveStudent`, `editingStudentIndex` (`participants.js`) |
| ครูไม่มีช่องกลุ่มสาระ | `updateTeacherDepartmentVisibility` (ซ่อนเมื่อเป็นผู้บริหาร) |
| หน้าสรุปแสดงไม่ตรง | `renderSummary` |
| บันทึกแล้วขึ้น error | `saveAward` และข้อความ `result.error` จากหลังบ้าน (Apps Script) |
| บันทึกสำเร็จแต่ข้อมูลไม่ขึ้นในหน้าอื่น | หลังบ้าน หรือ `fetchAwards` หลังรีโหลด |
| แบบร่างไม่กู้คืน / กู้ข้อมูลเก่ามา | `restoreFormDraft`, `autoSaveForm`, คีย์ `pk_form_draft` |
| ปี พ.ศ. ไม่ถูกแปลง | listener `comp-date` ใน `initAwardForm` (`award-form.js`) |

## ข้อควรรู้เมื่อแก้

- ตัวเลือกกลุ่มสาระ/กลุ่มงาน/รางวัล/ระดับ ซ้ำกับป๊อปอัปแก้ไขในหน้า [05](05-my-awards.md) ดู [00-shared](00-shared.md#รายการตัวเลือกที่ฮาร์ดโค้ดไว้หลายที่)
- รูปแบบข้อมูลที่ส่ง (`saveAward`) ต้องตรงกับที่ Apps Script รอรับ ถ้าเปลี่ยนชื่อฟิลด์ต้องแก้หลังบ้านด้วย
- หน้าแก้ไขในหน้า 05 แยกนักเรียน/ครูเป็นชื่อ-นามสกุลโดยตัดที่ช่องว่างแรก ถ้าเปลี่ยนรูปแบบ `name` ที่นี่ ต้องดูที่นั่นด้วย
