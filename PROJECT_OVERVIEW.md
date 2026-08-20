# St. Mary’s Academy — Web + School Portals (Project Overview)

> **Scope covered in this repository snapshot:**
>
> - `index.html`
> - `login.html`
> - `student-portal.html`
> - `teacher-portal.html`
> - `director.html`
> - `news-detail.html`
> - `firestore.rules`
> - `WEB/FIRESTORE_SETUP_FEES.md` (referenced, content not retrieved in this run)

---

## 1. High-level architecture

This project is a **static frontend** (HTML/CSS/JS, heavily Tailwind-driven) with **Firebase as the backend**:

- **Firebase Authentication** (email/password + Google sign-in)
- **Firestore Database** (grades, finance, attendance, notices, timetable, news, admissions, settings, etc.)
- **Firebase Storage** (student fee proof uploads; optional news images)

### Portals model

A single login page supports multiple roles:

- **Student** → `student-portal.html`
- **Teacher** → `teacher-portal.html`
- **Director** → `director.html`

Role routing happens after authentication by checking:

- the signed-in Firebase user UID
- a `users/{uid}` document (or fallback search by email/parent_email)
- `users.role` must match the role card selected on `login.html`

A session object is stored in `localStorage` under **`ksmSession`**.

---

## 2. Public website (`index.html`)

### Visual style and navigation

- Tailwind with custom colors/typography:
  - `navy`, `gold`, `gold-light`, `cream`, plus slate.
- Fixed top navigation that changes background on scroll.
- Navigation is implemented as **in-page sections** with:
  - `.page-section` blocks
  - `showPage('home' | 'about' | 'academics' | 'admissions' | 'facilities' | 'gallery' | 'contact')`

### Success modal

- On application submission a modal shows:
  - “Application Submitted!”
  - an application ID (`success-app-id`)
- Modal closes and returns user to admissions page.

### Home sections (key content)

1. **Hero**
   - “Nurturing Excellence and Character”
   - CTAs:
     - “Join Our School” → admissions section
     - “Discover More →” → about section
2. **Live News & Events (homepage preview)**
   - Creates a news cards grid.
   - Uses Firestore collection **`school_news`** ordered by `date`.
   - Shows up to **3 latest articles**.
   - Each card links to: `news-detail.html?id=<docId>`
   - If empty: renders a “No updates yet” state.
3. **Stats bar**
   - Hardcoded values: 850+ students, 45+ teachers, 18 years, 98% transition.
4. **About snapshot**
   - Founded in 2007, Kairi campus description, mission/vision messaging.
5. **Academic Pathways**
   - Cards for:
     - Early Years / Kindergarten (Ages 3–6)
     - CBC Primary (Grades 1–6)
     - Junior Secondary (Grades 7–9)
6. **Facilities highlight**
   - Cards for:
     - Computer Lab, Science Lab, Library, Auditorium
     - Art Studio, Dining Hall, Sports Field, Security
   - Clicking leads to facilities page section.
7. **Admission Process (3-step walkthrough)**
   - Request info → Apply online → Submit & pay
   - CTA: “Begin Your Application →”
8. **Gallery preview**
   - Grid with filters and “View All Photos →”
9. **Testimonials**
   - 3 testimonials with initials.
10. **CTA banner**

- “Ready to Join St. Mary’s?”
- Apply Now + Contact Us buttons.

### Admissions page (`page-admissions`)

- Shows:
  - “Available Places” with dynamic loading
  - Requirements list
  - Admissions helpline number
- Admissions application form collects:
  - Child first/last name
  - Date of birth
  - Applying for (dropdown)
  - Parent/guardian name
  - Phone number
  - Email
  - Additional message
- Submit button calls `submitApplication()`.

### Footer

- Quick links and portal links:
  - Student Portal (login.html)
  - Teacher Portal (login.html)
  - Director’s Panel (login.html)
  - Parent Resources (placeholder)
- Contact info and social icons.

### Firebase interaction used on `index.html`

- `school_news` is read via Firestore.
- Admissions uses dynamic imports:
  - imports `./admissions.js` and `./firebase-config.js` (not included in the files opened in this run).

---

## 3. Authentication entry (`login.html`)

### Layout

- Two-panel layout:
  - Left hero panel (academy branding + feature pills)
  - Right login form panel

### Role selection

Three selectable cards (default: student):

- Student → label “Student Portal” → `student-portal.html`
- Teacher → label “Teacher Portal” → `teacher-portal.html`
- Director → label “Director’s Panel” → `director.html`

### Login methods

1. **Email + Password** using Firebase Auth
2. **Google sign-in** using Firebase Auth provider

### Password reset

- “Forgot password?”
- Requires entering an email first
- Calls Firebase `sendPasswordResetEmail`

### Role verification and redirect logic

On successful auth:

1. Retrieve `users/{uid}` (direct)
2. If not found, fallback query by email field:
   - student uses `parent_email`
   - teacher/director uses `email`
3. Validate `users.role` equals selected role
4. Store session (`localStorage.ksmSession`)
5. Redirect to the correct portal for that role

---

## 4. Student portal (`student-portal.html`)

### Main UI structure

- Left sidebar with navigation groups:
  - Dashboard
  - My Profile
  - Academic (Academics)
  - Attendance
  - Reports
  - Timetable
  - Finance (Fees Portal)
  - School (Notices, Calendar)
- Right main content uses view switching:
  - `.view` elements toggled by `activate(viewId)`

### Sidebar identity

- `sb-name`, `sb-meta`, and avatar are populated from `users/{uid}` after login.
- Static term metadata shown:
  - Term 2, Year 2025 (hardcoded in UI text)

### Dashboard view

Key widgets:

1. Learning Areas count (`stat-subjects`)
2. Attendance (`stat-attendance`) based on attendance data
3. Fees Balance (`stat-fees`)
4. Overall Grade level (`stat-grade`) based on term 2 grades
5. Student info card (name, adm, class, house)

Below are panels:

- CBC Gradebook (Term 2)
- Performance donut chart (EE/ME/AE/BE)
- Mini calendar widget
- Teacher Remarks table (limited subset)
- Today’s Schedule

### Profile view

Displays:

- Student details: ADM number, NEMIS ID, class/stream, DOB, gender, address, year joined, house
- Guardian/parent info
- Transport & house information (route/vehicle/pickup/time)

### Academics view

- Full CBC gradebook table with T1/T2/T3 values per learning area
- Term progress chart
- Core Competencies section
- Values section
- “CBC Performance Level Key”

**Grades schema assumption** (from client parsing):

- Grades stored in `grades/{studentUid}`
- Document structure:
  - `term1`, `term2`, `term3`
  - within each term:
    - learning area subject keys → `{ grade, total, remarks, teacher_name, ... }`
    - meta keys for term2:
      - `core_competencies`
      - `values`

### Attendance view

- Attendance record:
  - present/absent days
  - attendance rate
  - attendance heatmap (current month)
- Absence log list

Attendance data is loaded from collection **`attendance`** by:

- `where('classId' == cls)`
- client filters to this student UID

### Reports view

- Reads collection **`documents`**
- Client displays:
  - reports (PDF/download links)
  - events entries repurposed from documents

### Timetable view

- Loads Firestore document `classes/{classId}`
- Expects `timetable` array:
  - rows contain `time` and day keys (case variations supported)
- Renders the weekly table and today’s schedule.

### Finance (Fees Portal) view

- Reads Firestore **`finance`**:
  - tries `doc(finance, studentUid)` first
  - then queries by `student_id == uid` or `studentId == uid`
  - fallback uses fee structure from `settings.school` fee structures

Finance UI elements:

- Fee Statement:
  - Total Fees, Paid, Balance, Progress
- Payment history table:
  - date, mode, reference, amount, receipt link
- Upload payment proof:
  - file upload (image/PDF) to **Storage**
  - then create document in **`fee_proofs`** with status `pending`

**Fee proof upload flow**

- `fee_proofs/{...}` doc includes:
  - student identifiers
  - uploadedAt, message, receiptUrl
  - `status: 'pending'`

### Notices view

- Loads `notices` collection broadly (client filters):
  - rule constraints prevent server-side role targeting from being queryable
  - client checks `targetRole` or `visible_to`
  - then filters by student role and `targetClass` matching `STUDENT.cls`

### Calendar view

- Uses `documents` entries treated as events
- Renders list with color-coded cards and optional downloads.

---

## 5. Teacher portal (`teacher-portal.html`)

### Overall layout

- Left sidebar navigation:
  - Dashboard
  - My Profile
  - My Students
  - Grade Entry
  - Attendance
  - Finance Manager
  - Timetable Editor
  - Post Notice
- Main content is view-driven via `.view.active`

### Firebase interactions (high level)

Teacher portal is built around these collections:

- `users` (teacher profile + student list)
- `grades` (write grade entries)
- `attendance` (create/update attendance records)
- `finance` (update fee records and payment history)
- `classes` (read/write timetable)
- `notices` (post notices)

### Dashboard view

- Total students
- Present/Absent based on today’s loaded attendance draft
- Fees Outstanding and Absent Today (dashboard KPIs)
- Quick Actions shortcuts
- Today’s schedule preview from timetable
- Recent students quick view

### Grade Entry

- Filters by class and term
- Subject list is derived from CBC level rules.
- Teacher edits:
  - per-subject scores (0–100)
  - teacher remarks
  - core competencies and values selections for the selected term
- Saves into `grades/{studentUid}` under the selected term.

### Attendance Management

- Teacher selects:
  - date
  - class
- Renders radios (present/absent/late)
- Writes to Firestore as:
  - `attendance/{classId}_{date}`
  - `records` map of `{ studentUid: status }`

### Finance Manager

- Reads finance records and merges with student roster
- Displays total fee, paid, balance, and status
- Opens modal to update:
  - total fee
  - paid amount
  - payment mode and reference
  - optional notes
- Writes/merges into `finance/{studentUid}`.
- Stores breakdown arrays like `feeBreakdown` + payment history entries.

### Timetable Editor

- Teacher selects a class
- Loads from `classes/{classId}` document’s `timetable` array
- Cell editing:
  - click a slot to pick subject (CBC-mapped subjects + BREAK)
  - save pushes timetable to Firestore
- “Push to Students” writes timetable.

### Notices

- Teacher posts notices targeted to students (via `targetRole: ['student']` and class)
- Teacher also loads relevant notices (sent by director or posted by the teacher).

---

## 6. Director panel (`director.html`)

### Layout

- Full admin dashboard with a left sidebar and multiple views.
- Uses modals extensively for:
  - adding teacher/student
  - recording fee payments
  - editing fee breakdown
  - broadcast
  - approvals review/rejection
  - adding events
  - news creation

### Views/sections present in the sidebar

Based on the loaded portion:

- Dashboard
- Director Profile
- Teachers & Staff
- Students
- Classes
- Admissions Management
- Attendance
- Performance
- Fee Management
- Approvals
- Events Calendar
- Broadcast
- Live News
- Audit Log
- Settings

### Key features in the director code shown in this run

1. **Fee structure editing by class range**
   - Class ranges:
     - Play Group - PP2
     - Grade 1-3
     - Grade 4-6
     - Grade 7-9
   - Stores fee component totals under `settings.school.feeStructures`.
   - Applies changes to student `finance` records by class range.

2. **Record fee payment**
   - Modal accepts:
     - student search
     - amount
     - date
     - payment method
     - reference / note
     - receipt file and message
   - Intended to update finance + payment proof records.

3. **Broadcast**
   - Send to audience:
     - all (teachers + students)
     - teachers only
     - students only
     - parents only
   - Optional class selection and message + subject + type.

4. **Approvals**
   - Pending approvals queue with modal-based review flow.

5. **Live News management**
   - Director can create a news article (title, category, description, up to 3 images, date).
   - Articles are written to `school_news` (matching homepage/news-detail reader logic).

6. **Charts & analytics**
   - Weekly Attendance chart (Chart.js)
   - Fee Collection chart (Chart.js)
   - Performance charts (doughnut + bar) (Chart.js)

---

## 7. News article page (`news-detail.html`)

### Layout

- Fixed navbar with link back to `index.html`
- Hero header section includes:
  - category pill
  - article title
  - date + reading time + published by directress indicator

### Firestore loading

- Uses query param `?id=<newsDocId>`
- Fetches document from **`school_news`** using `getDoc(doc(db, 'school_news', id))`

### Content rendering

- Article uses:
  - `article.description` split into paragraphs
  - `article.images` or `imageBase64`/`imageUrl` for images
- Layout strategy called “Phoenix style”:
  - hero uses first image
  - additional images are inserted between paragraph blocks at interval points
- Each image becomes a `<figure>` with caption.

### Not-found state

- If id missing or document not found:
  - renders a “School News” header
  - message indicates it may have moved

---

## 8. Firestore security rules (`firestore.rules`)

The rules file uses Firebase Rules v2 with role-based access.

### Role helpers

- `isSignedIn()` = request.auth exists
- `getUserData()` fetches `users/{request.auth.uid}` document
- `userRole()` reads `getUserData().role`
- `hasRole(role)` checks role

### Key document rules

1. **`users/{userId}`**
   - read/write for:
     - self OR director
   - no deletes

2. **`grades/{studentId}`**
   - read for:
     - self OR director OR teacher
   - write for:
     - director OR teacher

3. **`finance/{studentId}`**
   - read for:
     - self, finance owner, director, teacher
   - create/update/delete for:
     - director OR teacher

4. **`attendance/{attendanceId}`**
   - read for:
     - director OR teacher OR student with class/record ownership checks
   - create/update/delete for:
     - director OR teacher

5. **`notices/{noticeId}`**
   - read for:
     - director OR generic conditions based on `targetRole` / `visible_to`
   - create/update/delete for:
     - director

6. **`documents/{documentId}`**
   - read for director or documents visible to current role/all
   - create/update/delete for director

7. **`classes/{classId}`**
   - read if signed in
   - write if director

8. **`settings/{settingId}`**
   - read if signed in
   - write if director

9. **`fee_proofs/{proofId}`**
   - student can read own proofs; director can read all
   - student can create their own proofs
   - update/delete allowed for director or proof owner

10. **`applications/{applicationId}`**

- read/update/delete for director
- create: `allow create: if true` (open creation)

11. **`school_news/{newsId}`**

- read: `true` (public read)
- write: director only

---

## 9. What’s included in each portal (checklist)

### Student portal: included features

- Dashboard KPIs
- CBC Gradebook (full + term view)
- Teacher remarks
- Attendance record + absence log + heatmap
- Progress chart across terms
- Core competencies + values
- Timetable table + today’s schedule
- Fees portal:
  - fee statement
  - payment history
  - upload fee proof to storage + `fee_proofs`
  - downloads + WhatsApp share
- Notices:
  - school notices list
- Calendar:
  - events/news documents

### Teacher portal: included features

- Dashboard
- Profile
- My Students + search + quick finance modal
- Grade entry:
  - per-subject scores + remarks
  - core competencies + values selections
- Attendance management:
  - date + class
  - per-student present/absent/late
- Finance manager:
  - update fee totals and payments
  - payment history tracking
- Timetable editor:
  - cell edit (CBC subjects)
  - push to `classes/{classId}`
- Post notice:
  - teacher-generated notices

### Director panel: included features

- Director dashboard:
  - stats + charts
  - previews (approvals, broadcasts, defaulters)
- Admin management:
  - teachers/staff
  - students
  - classes
  - admissions management + requirements
  - attendance overview
  - performance overview
  - fee management + edit fee breakdown
  - approvals queue
  - events calendar
  - broadcast composer + history
  - live news admin + previews
  - audit log
  - settings (portal access + Firebase config status)

---

## 10. Notes / implementation risks observed

1. **Large HTML + inline JS**
   - `teacher-portal.html` and `director.html` embed substantial logic directly in HTML.
2. **Schema compatibility**
   - Student portal loads both “new” and “legacy” finance field shapes.
   - Teacher and director also appear to write finance/fee breakdown fields that may not exactly match every reader.
3. **Notice query strategy**
   - Student portal intentionally loads the `notices` collection without strict role filters server-side, then client-filters.
   - This is due to security rule static query limitations.

---

## 11. Deliverables and files mapping

| File                  | Purpose                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| `index.html`          | Public website (multi-section SPA), admissions form, Firestore-driven news preview               |
| `login.html`          | Role-based authentication router (student/teacher/director)                                      |
| `student-portal.html` | Student dashboard, academics, attendance, reports, timetable, fees, notices, calendar            |
| `teacher-portal.html` | Teacher portal with grade entry, attendance, finance updates, timetable editing, posting notices |
| `director.html`       | Director admin dashboard with full school management and analytics                               |
| `news-detail.html`    | Read-only news article rendering from `school_news`                                              |
| `firestore.rules`     | Security rules for all collections                                                               |

---

## 12. What is _not_ shown in this run

- The contents of:
  - `WEB/FIRESTORE_SETUP_FEES.md` (not read in this run)
  - `firebase-config.js` (imported by multiple pages but not present in the visible list)
  - any `admissions.js` module (imported by `index.html`)

If those files exist and you want, they can be added to this overview with the same level of detail.
