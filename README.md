# Student Management System (CRUD Application)

## 1. Project Overview

I developed this Student Management System as my Web Development Minor Project to practice and demonstrate full Create, Read, Update, and Delete (CRUD) operations using core web technologies—HTML5, CSS3, and vanilla JavaScript (ES6+)—alongside browser `localStorage` for persistent data storage.

My goal was to design an intuitive, responsive, and dependable academic record portal where an administrator or faculty member can add student profiles, validate inputs cleanly, search and filter records in real time, sort columns, edit existing entries, safely delete records with confirmation, and export the complete dataset to CSV.

---

## 2. Key Features

- **Full CRUD Functionality**: Create, read, update, and delete student records with instant persistence in `localStorage`.
- **Comprehensive Form Validation**:
  - Required-field validation for every field.
  - Email format validation using regular expressions.
  - Exact 10-digit mobile number validation.
  - Numeric CGPA validation between `0` and `10`.
  - Case-insensitive duplicate Roll Number prevention (automatically ignoring the current record during edits).
  - Inline red error messages displayed beneath each field.
- **Dynamic Custom Department Support**:
  - Standard department dropdown options (`Computer Science`, `Information Technology`, `Electronics & Communication`, `Mechanical Engineering`, `Civil Engineering`) plus an `Other` option.
  - Selecting `Other` reveals an `Enter Department Name` input (minimum 2 characters).
  - Custom departments automatically appear in the Department Filter dropdown and update the Active Departments summary card, and disappear from the filter once no student belongs to them.
- **Interactive Data Table**:
  - Live search across student name, roll number, and email address.
  - Department filter dropdown synchronized with active departments.
  - Two-way sorting (ascending `↑` / descending `↓`) on Roll Number, Name, Department, and CGPA.
  - Pagination showing 10 records per page with page indicators and Prev/Next navigation.
  - Clean `"No records found"` empty state when filters return zero matches.
- **Live Summary Dashboard**: Instant recalculation of Total Students, Active Departments, and Average CGPA after every add, edit, or delete.
- **Edit Mode & Safe Deletion**:
  - Clicking **Edit** loads the record into the form, switches the heading to `"Edit Student Details"`, changes the button to `"Update Student"`, prefills custom departments via `"Other"`, and provides a **Cancel** button.
  - Clicking **Delete** opens a confirmation modal (`Yes, Delete` / `Cancel`) to prevent accidental data loss.
- **CSV Export**: Downloads all student records stored in `localStorage` (regardless of active search/filter/pagination) as `student_records_YYYY-MM-DD.csv`.
- **Theme Persistence & Security**:
  - Light/Dark mode toggle saved in `localStorage`.
  - Toast notifications for add, update, delete, and export actions.
  - HTML escaping (`escapeHTML`) on all user-supplied fields before rendering into the DOM.

---

## 3. Folder Structure

```text
student-management-system/
├── index.html          # Semantic HTML5 layout (header, summary cards, form, table, modal, footer)
├── style.css           # Responsive CSS3 styling using Flexbox, CSS Grid, and light/dark theme variables
├── script.js           # Modular ES6+ JavaScript implementing validation, CRUD, sorting, pagination, and CSV export
├── README.md           # Documentation, CRUD walkthrough, 15 viva Q&As, and minor project report
└── screenshots/        # Verification screenshots for all 10 test scenarios
    ├── step-01-validation-errors.png
    ├── step-02-add-student.png
    ├── step-03-custom-department.png
    ├── step-04-search-filter-sort.png
    ├── step-05-edit-student.png
    ├── step-06-delete-confirmation.png
    ├── step-07-export-csv.png
    ├── step-08-dark-mode-persists.png
    ├── step-09-data-persistence.png
    └── step-10-pagination.png
```

---

## 4. How to Run the Project

### Option 1: Open Directly in a Browser
1. Navigate to the `student-management-system/` folder.
2. Double-click `index.html` to open it in Chrome, Edge, or Firefox.

### Option 2: Run with a Local HTTP Server (Recommended)
1. Open a terminal inside the `student-management-system/` folder.
2. Run:
   ```bash
   python -m http.server 8000
   ```
3. Open `http://localhost:8000` in your browser.

---

## 5. How Each CRUD Operation Works in Code

All application logic resides in `script.js` and is divided into small, single-purpose functions:

### A. Storage Initialization & Security Helpers
- `initializeStudentStorage()`: Checks `localStorage.getItem(STORAGE_KEY)`. On first launch (`null`), seeds 6 sample students (`SEED_STUDENTS`) via `saveStudentsToStorage()`. Otherwise loads the saved array using `loadStudentsFromStorage()`.
- `escapeHTML(value)`: Escapes `&`, `<`, `>`, `"`, and `'` before rendering user data into HTML rows to prevent Cross-Site Scripting (XSS).

### B. Create (`C`)
- `handleDepartmentChange()`: Displays `#customDepartmentGroup` when `"Other"` is selected and hides/clears it otherwise.
- `validateStudentForm()`: Clears old errors via `clearAllFormErrors()`, validates every required field, tests email (`/^\S+@\S+\.\S{2,}$/`-style regex) and 10-digit phone (`/^\d{10}$/`), checks CGPA range (`0` to `10`), checks custom department length (`>= 2` when `"Other"` is chosen), and calls `isDuplicateRollNumber(rollNumber, editingStudentId)`.
- `handleFormSubmit(event)`: Prevents default form submission, runs `validateStudentForm()`, and routes to `addStudent()` or `updateStudent()`.
- `addStudent(studentData)`: Assigns a unique ID via `generateStudentId()`, pushes the new student into `students`, calls `saveStudentsToStorage(students)`, resets the form with `resetFormToCreateMode()`, re-renders via `renderAll()`, and displays a toast via `showToast()`.

### C. Read (`R`)
- `renderAll()`: Orchestrates `updateSummaryCards()`, `populateDepartmentFilter()`, and `renderTable()`.
- `updateSummaryCards()`: Computes total student count, unique active departments (`new Set(...)`), and average CGPA to two decimal places.
- `populateDepartmentFilter()`: Combines `STANDARD_DEPARTMENTS` with any custom departments currently used by students in `students`, ensuring unused custom departments disappear automatically.
- `getFilteredStudents()`: Filters `students` by live search text (matching name, roll number, or email) and selected department.
- `sortStudents(list)`: Sorts filtered records numerically for `cgpa` and naturally (`localeCompare` with `{ numeric: true }`) for `rollNumber`, `fullName`, and `department`, toggling direction via `handleSortClick(column)` and updating arrows via `updateSortIndicators()`.
- `renderTable()` & `renderPagination(totalItems, totalPages)`: Slices up to 10 records for `currentPage`, renders escaped rows with `createStudentRowHTML(student)` (or shows `#emptyState`), and generates page buttons with `createPageButton()`.

### D. Update (`U`)
- `startEditStudent(id)`: Triggered when an Edit button is clicked in `handleTableActionClick(event)`. Finds the record, sets `editingStudentId`, populates the form, selects `"Other"` and prefills `#customDepartment` if the department is custom, changes `#formHeading` to `"Edit Student Details"`, updates `#submitBtn` to `"Update Student"`, and reveals `#cancelEditBtn`.
- `updateStudent(id, updatedData)`: Replaces the matching student entry in `students`, persists to `localStorage`, restores Create mode via `resetFormToCreateMode()`, re-renders via `renderAll()`, and shows a confirmation toast.
- `cancelEditMode()`: Leaves edit mode cleanly when the user clicks **Cancel**.

### E. Delete (`D`)
- `openDeleteModal(id)`: Stores `pendingDeleteId`, inserts the student's name and roll number into the confirmation modal message, and displays `#deleteModal`.
- `confirmDeleteStudent()`: Filters out the matching student from `students`, calls `saveStudentsToStorage(students)`, resets edit mode if that student was currently loaded in the form, closes the modal via `closeDeleteModal()`, re-renders everything via `renderAll()`, and triggers a toast notification.

### F. CSV Export & Theme Persistence
- `exportStudentsToCsv()`: Calls `loadStudentsFromStorage()` directly so all persisted records are exported regardless of active filters or pagination, formats fields with `escapeCsvField(value)`, builds a `Blob`, and downloads `student_records_YYYY-MM-DD.csv` using `getFormattedTodayDate()`.
- `initTheme()`, `toggleTheme()`, `applyTheme(theme)`: Reads and writes the user's light/dark theme choice to `localStorage` under `THEME_STORAGE_KEY`.

---

## 6. Viva Questions and Answers (15 Q&As)

1. **What is CRUD?**  
   CRUD stands for Create, Read, Update, and Delete—the four fundamental operations performed on persistent data in software applications.

2. **Why did you use `localStorage` instead of `sessionStorage`?**  
   `localStorage` persists data across browser restarts and tab closures, whereas `sessionStorage` clears data as soon as the browser tab is closed.

3. **How do you store JavaScript arrays in `localStorage`?**  
   Since `localStorage` only stores string key-value pairs, I convert the student array into a JSON string using `JSON.stringify()` before saving and parse it back into an array using `JSON.parse()` when loading.

4. **How do you ensure the 6 sample students only load on the first visit and do not reappear if the user deletes all records?**  
   In `initializeStudentStorage()`, I check whether `localStorage.getItem(STORAGE_KEY) === null`. If the user deletes every student, `localStorage` stores `"[]"` (not `null`), so the seed data is not re-inserted.

5. **How does duplicate roll number checking work during Edit mode?**  
   `isDuplicateRollNumber(rollNumber, ignoreId)` compares roll numbers case-insensitively after trimming whitespace, and skips the record whose `id` matches `editingStudentId` (`student.id !== ignoreId`).

6. **Why did you add `novalidate` to the `<form>` tag?**  
   Adding `novalidate` disables default browser validation popups so my custom `validateStudentForm()` function runs consistently and shows styled inline red error messages under every invalid field.

7. **How does the `"Other"` department option work?**  
   When the user selects `"Other"` in `#department`, `handleDepartmentChange()` reveals `#customDepartmentGroup`. During validation, if `"Other"` is active, I verify the typed department has at least 2 characters and store that typed value as the student's `department`.

8. **How do custom departments appear in and disappear from the filter dropdown?**  
   `populateDepartmentFilter()` reads all student records dynamically, extracts any non-standard departments using a `Set`, and rebuilds the filter dropdown. When the last student using a custom department is deleted, it automatically disappears from the dropdown.

9. **What is XSS, and how did you prevent it in your table rendering?**  
   Cross-Site Scripting (XSS) occurs when malicious HTML or JavaScript entered by a user is executed by the browser. I prevent it by passing every student field through `escapeHTML()` before constructing table row markup.

10. **How does event delegation work for your Edit and Delete buttons?**  
    Instead of attaching individual listeners to every button inside every table row, I attach one `click` listener on `#studentsTableBody` in `bindEventListeners()` and inspect `event.target.closest(".btn-edit")` or `.btn-delete` inside `handleTableActionClick()`.

11. **How did you implement sorting on mixed alphanumeric roll numbers like `CS2024001` and numeric CGPAs?**  
    For `cgpa`, `sortStudents()` subtracts numeric values (`Number(a.cgpa) - Number(b.cgpa)`). For text fields like `rollNumber`, `fullName`, and `department`, it uses `localeCompare()` with `{ numeric: true, sensitivity: "base" }`.

12. **How does pagination handle deleting the last record on Page 2?**  
    Inside `renderTable()`, I compute `totalPages = Math.max(1, Math.ceil(totalItems / RECORDS_PER_PAGE))` and clamp `currentPage` if `currentPage > totalPages`, so the view automatically shifts back to Page 1 without showing an empty page.

13. **Why does Export CSV call `loadStudentsFromStorage()` instead of exporting the table rows directly?**  
    If a search query, department filter, or page slice is active, the DOM table only displays a subset of students. Reading from `localStorage` ensures the CSV always contains every saved student record.

14. **How do you handle commas or double quotes inside fields when exporting CSV?**  
    `escapeCsvField()` wraps any value containing a comma, double quote, or newline in double quotes and escapes internal quotes as `""` per the RFC 4180 CSV standard.

15. **How does the Dark Mode toggle persist across page refreshes?**  
    `toggleTheme()` updates the `data-theme="dark"` attribute on `document.documentElement` and saves `"dark"` or `"light"` in `localStorage`. When the page loads, `initApp()` immediately calls `initTheme()` to restore the saved theme.

---

## 7. Minor Project Report

### 7.1 Abstract
The Student Management System is a browser-based CRUD web application developed using HTML5, CSS3, and vanilla JavaScript (ES6+). It enables institutions to create, view, search, filter, sort, update, and delete student academic records with client-side validation and persistent browser storage via `localStorage`. Additional productivity features include dynamic custom departments, real-time analytics summary cards, 10-record pagination, dark/light theme persistence, and full-dataset CSV export.

### 7.2 Introduction
Managing student academic records manually using paper registers or disconnected spreadsheets is error-prone and time-consuming. A lightweight web application provides immediate feedback, structured validation, instant search and sorting, and clean data portability. This project implements a complete Student Management System using core front-end web standards without external libraries or server dependencies.

### 7.3 Objectives
- To design and implement all four CRUD operations (Create, Read, Update, Delete) cleanly on persistent data.
- To enforce client-side data integrity through regex validation, range checks, custom department handling, and duplicate roll number prevention.
- To provide fast data discovery using live search, dynamic department filtering, multi-column sorting, and pagination.
- To build a responsive, accessible user interface supporting both light and dark themes across mobile, tablet, and desktop screens.
- To support portable reporting by exporting all stored records to a standards-compliant CSV file.

### 7.4 Technologies Used
- **HTML5**: Semantic structure (`header`, `main`, `section`, `article`, `table`, `footer`), accessible ARIA labels, and form controls.
- **CSS3**: Responsive layouts using Flexbox and CSS Grid, CSS custom properties for light/dark theming, transitions, modal styling, and toast animations.
- **JavaScript (ES6+)**: Modular functions, DOM manipulation, event delegation, regular expressions, array transformations (`filter`, `sort`, `map`, `reduce`), `Set`, `Blob` file downloads, and `localStorage` API.

### 7.5 System Design
The application follows a state-driven client-side architecture:
1. **Persistence Layer (`localStorage`)**: Stores the serialized JSON array of student objects (`sms_students_data`) and theme preference (`sms_theme_preference`).
2. **Validation & Business Logic Layer (`script.js`)**: Validates form submissions, enforces unique roll numbers, processes search/filter/sort/pagination state, and handles CSV generation.
3. **Presentation Layer (`index.html` & `style.css`)**: Renders summary cards, the add/edit form, the responsive student table, confirmation modal, and toast notifications.

```text
User Action (Form / Search / Filter / Sort / Edit / Delete / Export)
        │
        ▼
JavaScript Event Handlers & Validation (script.js)
        │
        ├──► Update localStorage (sms_students_data / sms_theme_preference)
        │
        ▼
Render Pipeline: updateSummaryCards() → populateDepartmentFilter() → renderTable() → renderPagination()
```

### 7.6 Implementation
- **Create & Update**: Implemented through a unified form (`#studentForm`) controlled by `editingStudentId`. When `null`, submissions invoke `addStudent()`; when set to a student's ID, submissions invoke `updateStudent()`.
- **Read**: Seeded with 6 sample records on first load and rendered into `#studentsTableBody` via `renderTable()`, supporting live search, dynamic department filtering, two-way column sorting, and 10-per-page pagination.
- **Delete**: Implemented with a two-step modal confirmation (`openDeleteModal()` and `confirmDeleteStudent()`) to avoid accidental deletions.
- **Security & Extras**: All dynamic HTML strings pass through `escapeHTML()`, toast notifications confirm user actions, and `exportStudentsToCsv()` generates `student_records_YYYY-MM-DD.csv` from the full `localStorage` dataset.

### 7.7 Testing
All core workflows and edge cases were executed and verified in Google Chrome, with screenshots saved in the `screenshots/` directory:

1. **Form Validation & Duplicate Rejection** (`screenshots/step-01-validation-errors.png`): Verified empty submission triggers inline errors for all 7 fields, and invalid email, short phone number, out-of-range CGPA, and duplicate roll number (`CS2024001`) are rejected with field-specific red messages.
2. **Create Student & Summary Update** (`screenshots/step-02-add-student.png`): Added a new student (`CS2024007`, Vikram Menon) and confirmed the table row, toast notification, Total Students (`7`), and Average CGPA (`8.65`) updated immediately.
3. **Custom Department Creation** (`screenshots/step-03-custom-department.png`): Selected `"Other"` and entered `"Data Science"`; verified the new record appeared in the table, `"Data Science"` was added to the filter dropdown, and Active Departments increased to `6`.
4. **Search, Filter & Two-Way Sorting** (`screenshots/step-04-search-filter-sort.png`): Tested live search (`"meera"`), department filter (`"Data Science"`), and ascending (`↑`) / descending (`↓`) sorting across Roll No, Name, Department, and CGPA.
5. **Update Normal & Custom-Department Students** (`screenshots/step-05-edit-student.png`): Edited a standard student and then edited the `"Data Science"` student, confirming the heading changed to `"Edit Student Details"`, `"Other"` was selected automatically, `"Data Science"` was prefilled, and the updated CGPA saved cleanly.
6. **Delete with Confirmation Modal** (`screenshots/step-06-delete-confirmation.png`): Clicked Delete on the custom-department student, verified the confirmation modal opened, confirmed deletion, and verified `"Data Science"` disappeared from the filter dropdown and Active Departments returned to `5`.
7. **Full CSV Export** (`screenshots/step-07-export-csv.png`): Applied a narrow search filter showing 1 row and exported CSV; verified the downloaded `student_records_2026-12-01.csv` file contained all 8 records from `localStorage` including custom departments.
8. **Dark Mode Persistence** (`screenshots/step-08-dark-mode-persists.png`): Toggled Dark Mode, refreshed the browser, and confirmed the dark theme remained active.
9. **Data Persistence Across Refresh** (`screenshots/step-09-data-persistence.png`): Reloaded the page and verified all 8 records, edits, and custom departments persisted intact.
10. **Pagination (>10 Records)** (`screenshots/step-10-pagination.png`): Added students to reach 11 total records, verified Page 1 displayed 10 records and Page 2 displayed the 11th record with working navigation controls.

### 7.8 Conclusion
Through this minor project, I successfully implemented a full-featured, responsive Student Management System that demonstrates all four CRUD operations with clean client-side validation, state synchronization, and persistent browser storage. Writing modular vanilla JavaScript without frameworks strengthened my understanding of DOM manipulation, event delegation, data filtering/sorting, and secure rendering practices.

### 7.9 Future Scope
- **Backend & Database Integration**: Connect the front end to a REST API (Node.js/Express or Python/Flask) backed by PostgreSQL or MongoDB for multi-user access.
- **Authentication & Role-Based Access**: Add administrator and faculty login accounts with permission controls.
- **Bulk Import & Transcript PDFs**: Support importing student rosters from CSV/Excel files and printing individual student academic transcripts.
- **Attendance & Course Modules**: Extend the schema to track semester-wise course enrollments, attendance percentages, and grade histories.
