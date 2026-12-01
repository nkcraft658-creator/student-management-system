// Author: [YOUR NAME], Reg No: [YOUR REG NO]

// ================= CONSTANTS & STORAGE KEYS =================
const STORAGE_KEY = "sms_students_data";
const THEME_STORAGE_KEY = "sms_theme_preference";
const RECORDS_PER_PAGE = 10;

const STANDARD_DEPARTMENTS = [
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering"
];

const SEED_STUDENTS = [
  {
    id: "seed-1",
    rollNumber: "CS2024001",
    fullName: "Aarav Sharma",
    email: "aarav.sharma@college.edu",
    phone: "9876543210",
    department: "Computer Science",
    cgpa: 8.95,
    admissionDate: "2024-08-01"
  },
  {
    id: "seed-2",
    rollNumber: "IT2024002",
    fullName: "Priya Nair",
    email: "priya.nair@college.edu",
    phone: "9823456781",
    department: "Information Technology",
    cgpa: 9.12,
    admissionDate: "2024-08-03"
  },
  {
    id: "seed-3",
    rollNumber: "EC2024003",
    fullName: "Rohan Verma",
    email: "rohan.verma@college.edu",
    phone: "9765432109",
    department: "Electronics & Communication",
    cgpa: 8.24,
    admissionDate: "2024-08-05"
  },
  {
    id: "seed-4",
    rollNumber: "ME2024004",
    fullName: "Sneha Kulkarni",
    email: "sneha.kulkarni@college.edu",
    phone: "9654321098",
    department: "Mechanical Engineering",
    cgpa: 7.88,
    admissionDate: "2024-08-07"
  },
  {
    id: "seed-5",
    rollNumber: "CE2024005",
    fullName: "Karthik Reddy",
    email: "karthik.reddy@college.edu",
    phone: "9543210987",
    department: "Civil Engineering",
    cgpa: 8.40,
    admissionDate: "2024-08-10"
  },
  {
    id: "seed-6",
    rollNumber: "CS2024006",
    fullName: "Ananya Iyer",
    email: "ananya.iyer@college.edu",
    phone: "9432109876",
    department: "Computer Science",
    cgpa: 9.35,
    admissionDate: "2024-08-12"
  }
];

// ================= APPLICATION STATE =================
let students = [];
let editingStudentId = null;
let pendingDeleteId = null;
let currentPage = 1;
let sortState = {
  column: "",
  direction: "asc"
};

// ================= DOM ELEMENT REFERENCES =================
const studentForm = document.getElementById("studentForm");
const formHeading = document.getElementById("formHeading");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

const rollNumberInput = document.getElementById("rollNumber");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const departmentSelect = document.getElementById("department");
const customDepartmentGroup = document.getElementById("customDepartmentGroup");
const customDepartmentInput = document.getElementById("customDepartment");
const cgpaInput = document.getElementById("cgpa");
const admissionDateInput = document.getElementById("admissionDate");

const searchInput = document.getElementById("searchInput");
const departmentFilter = document.getElementById("departmentFilter");
const studentsTableBody = document.getElementById("studentsTableBody");
const emptyState = document.getElementById("emptyState");
const filteredCountText = document.getElementById("filteredCountText");

const totalStudentsCount = document.getElementById("totalStudentsCount");
const activeDepartmentsCount = document.getElementById("activeDepartmentsCount");
const averageCgpaValue = document.getElementById("averageCgpaValue");

const paginationInfo = document.getElementById("paginationInfo");
const paginationControls = document.getElementById("paginationControls");

const deleteModal = document.getElementById("deleteModal");
const deleteModalMessage = document.getElementById("deleteModalMessage");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

const exportCsvBtn = document.getElementById("exportCsvBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");
const toastContainer = document.getElementById("toastContainer");

// ================= INITIALIZATION =================
/**
 * Initializes the application once the DOM is ready.
 */
function initApp() {
  initTheme();
  students = initializeStudentStorage();
  bindEventListeners();
  renderAll();
}

/**
 * Registers all event listeners for form, table, modal, search, filter, and header buttons.
 */
function bindEventListeners() {
  studentForm.addEventListener("submit", handleFormSubmit);
  cancelEditBtn.addEventListener("click", cancelEditMode);
  departmentSelect.addEventListener("change", handleDepartmentChange);

  searchInput.addEventListener("input", handleSearchOrFilterChange);
  departmentFilter.addEventListener("change", handleSearchOrFilterChange);

  document.querySelectorAll("th.sortable").forEach((header) => {
    header.addEventListener("click", () => handleSortClick(header.dataset.sort));
  });

  studentsTableBody.addEventListener("click", handleTableActionClick);

  confirmDeleteBtn.addEventListener("click", confirmDeleteStudent);
  cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  deleteModal.addEventListener("click", (event) => {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !deleteModal.classList.contains("hidden")) {
      closeDeleteModal();
    }
  });

  exportCsvBtn.addEventListener("click", exportStudentsToCsv);
  themeToggleBtn.addEventListener("click", toggleTheme);
}

// ================= LOCAL STORAGE HELPERS =================
/**
 * Loads students from localStorage, or seeds sample data on first visit.
 * @returns {Array<Object>} Array of student objects.
 */
function initializeStudentStorage() {
  const existingData = localStorage.getItem(STORAGE_KEY);
  if (existingData === null) {
    saveStudentsToStorage(SEED_STUDENTS);
    return [...SEED_STUDENTS];
  }
  return loadStudentsFromStorage();
}

/**
 * Reads and parses the student array from localStorage safely.
 * @returns {Array<Object>} Array of student objects.
 */
function loadStudentsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

/**
 * Saves the given student array to localStorage.
 * @param {Array<Object>} studentList - The full list of students to persist.
 */
function saveStudentsToStorage(studentList) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(studentList));
}

// ================= SECURITY & UTILITY HELPERS =================
/**
 * Escapes HTML special characters to prevent XSS when inserting strings into HTML.
 * @param {string|number} value - The raw text to sanitize.
 * @returns {string} HTML-safe string.
 */
function escapeHTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Generates a unique identifier for a new student record.
 * @returns {string} Unique ID string.
 */
function generateStudentId() {
  return `stu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Displays a temporary toast notification message on screen.
 * @param {string} message - Text to show inside the toast.
 * @param {string} type - Visual style variant ("success", "info", or "danger").
 */
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  const iconMap = {
    success: "✅",
    info: "ℹ️",
    danger: "🗑️"
  };
  toast.textContent = `${iconMap[type] || "✅"} ${message}`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

// ================= THEME MANAGEMENT =================
/**
 * Applies the saved dark or light theme from localStorage on startup.
 */
function initTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
  applyTheme(savedTheme);
}

/**
 * Toggles between light and dark themes and persists the preference in localStorage.
 */
function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const nextTheme = isDark ? "light" : "dark";
  applyTheme(nextTheme);
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
}

/**
 * Updates the DOM attribute and toggle button label for the selected theme.
 * @param {string} theme - Either "light" or "dark".
 */
function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    themeIcon.textContent = "☀️";
    themeText.textContent = "Light Mode";
  } else {
    document.documentElement.removeAttribute("data-theme");
    themeIcon.textContent = "🌙";
    themeText.textContent = "Dark Mode";
  }
}

// ================= FORM VALIDATION & CUSTOM DEPARTMENT =================
/**
 * Shows or hides the custom department text field when "Other" is selected.
 */
function handleDepartmentChange() {
  if (departmentSelect.value === "Other") {
    customDepartmentGroup.classList.remove("hidden");
  } else {
    customDepartmentGroup.classList.add("hidden");
    customDepartmentInput.value = "";
    clearFieldError(customDepartmentInput, "customDepartmentError");
  }
}

/**
 * Displays an inline red error message under a specific form field.
 * @param {HTMLElement} inputElement - The input or select element.
 * @param {string} errorElementId - The ID of the error message container.
 * @param {string} message - Validation error text.
 */
function showFieldError(inputElement, errorElementId, message) {
  inputElement.classList.add("input-error");
  document.getElementById(errorElementId).textContent = message;
}

/**
 * Clears the error styling and error text for a single form field.
 * @param {HTMLElement} inputElement - The input or select element.
 * @param {string} errorElementId - The ID of the error message container.
 */
function clearFieldError(inputElement, errorElementId) {
  inputElement.classList.remove("input-error");
  document.getElementById(errorElementId).textContent = "";
}

/**
 * Clears all inline validation errors across the form.
 */
function clearAllFormErrors() {
  clearFieldError(rollNumberInput, "rollNumberError");
  clearFieldError(fullNameInput, "fullNameError");
  clearFieldError(emailInput, "emailError");
  clearFieldError(phoneInput, "phoneError");
  clearFieldError(departmentSelect, "departmentError");
  clearFieldError(customDepartmentInput, "customDepartmentError");
  clearFieldError(cgpaInput, "cgpaError");
  clearFieldError(admissionDateInput, "admissionDateError");
}

/**
 * Checks if a roll number already exists in the student list (ignoring the record being edited).
 * @param {string} rollNumber - Roll number to check.
 * @param {string|null} ignoreId - Student ID to exclude during edit mode.
 * @returns {boolean} True if a duplicate roll number is found.
 */
function isDuplicateRollNumber(rollNumber, ignoreId) {
  const normalizedTarget = rollNumber.trim().toLowerCase();
  return students.some(
    (student) =>
      student.id !== ignoreId &&
      student.rollNumber.trim().toLowerCase() === normalizedTarget
  );
}

/**
 * Validates all student form fields and returns parsed student data when valid.
 * @returns {{ isValid: boolean, data: Object|null }} Validation status and clean data.
 */
function validateStudentForm() {
  clearAllFormErrors();
  let isValid = true;

  const rollNumber = rollNumberInput.value.trim();
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const phone = phoneInput.value.trim();
  const selectedDept = departmentSelect.value;
  const customDept = customDepartmentInput.value.trim();
  const cgpaRaw = cgpaInput.value.trim();
  const admissionDate = admissionDateInput.value.trim();

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phoneRegex = /^\d{10}$/;

  if (!rollNumber) {
    showFieldError(rollNumberInput, "rollNumberError", "Roll number is required.");
    isValid = false;
  } else if (isDuplicateRollNumber(rollNumber, editingStudentId)) {
    showFieldError(rollNumberInput, "rollNumberError", "This roll number already exists.");
    isValid = false;
  }

  if (!fullName) {
    showFieldError(fullNameInput, "fullNameError", "Full name is required.");
    isValid = false;
  }

  if (!email) {
    showFieldError(emailInput, "emailError", "Email address is required.");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    showFieldError(emailInput, "emailError", "Please enter a valid email address.");
    isValid = false;
  }

  if (!phone) {
    showFieldError(phoneInput, "phoneError", "Phone number is required.");
    isValid = false;
  } else if (!phoneRegex.test(phone)) {
    showFieldError(phoneInput, "phoneError", "Phone number must be exactly 10 digits.");
    isValid = false;
  }

  let finalDepartment = selectedDept;
  if (!selectedDept) {
    showFieldError(departmentSelect, "departmentError", "Please select a department.");
    isValid = false;
  } else if (selectedDept === "Other") {
    if (customDept.length < 2) {
      showFieldError(
        customDepartmentInput,
        "customDepartmentError",
        "Enter a department name (minimum 2 characters)."
      );
      isValid = false;
    } else {
      finalDepartment = customDept;
    }
  }

  const numericCgpa = Number(cgpaRaw);
  if (cgpaRaw === "") {
    showFieldError(cgpaInput, "cgpaError", "CGPA is required.");
    isValid = false;
  } else if (Number.isNaN(numericCgpa) || numericCgpa < 0 || numericCgpa > 10) {
    showFieldError(cgpaInput, "cgpaError", "CGPA must be between 0 and 10.");
    isValid = false;
  }

  if (!admissionDate) {
    showFieldError(admissionDateInput, "admissionDateError", "Admission date is required.");
    isValid = false;
  }

  if (!isValid) {
    return { isValid: false, data: null };
  }

  return {
    isValid: true,
    data: {
      rollNumber,
      fullName,
      email,
      phone,
      department: finalDepartment,
      cgpa: Number(numericCgpa.toFixed(2)),
      admissionDate
    }
  };
}

// ================= CRUD: CREATE & UPDATE =================
/**
 * Handles form submission for both creating a new student and updating an existing student.
 * @param {Event} event - The form submit event.
 */
function handleFormSubmit(event) {
  event.preventDefault();
  const validation = validateStudentForm();
  if (!validation.isValid) {
    return;
  }

  if (editingStudentId) {
    updateStudent(editingStudentId, validation.data);
  } else {
    addStudent(validation.data);
  }
}

/**
 * Creates a new student record, saves it to localStorage, and refreshes the UI.
 * @param {Object} studentData - Validated student fields.
 */
function addStudent(studentData) {
  const newStudent = {
    id: generateStudentId(),
    ...studentData
  };

  students.push(newStudent);
  saveStudentsToStorage(students);
  resetFormToCreateMode();
  renderAll();
  showToast("Student added successfully!", "success");
}

/**
 * Loads a student's existing details into the form for editing.
 * @param {string} id - ID of the student to edit.
 */
function startEditStudent(id) {
  const student = students.find((item) => item.id === id);
  if (!student) {
    return;
  }

  editingStudentId = id;
  clearAllFormErrors();

  rollNumberInput.value = student.rollNumber;
  fullNameInput.value = student.fullName;
  emailInput.value = student.email;
  phoneInput.value = student.phone;
  cgpaInput.value = student.cgpa;
  admissionDateInput.value = student.admissionDate;

  if (STANDARD_DEPARTMENTS.includes(student.department)) {
    departmentSelect.value = student.department;
    customDepartmentGroup.classList.add("hidden");
    customDepartmentInput.value = "";
  } else {
    departmentSelect.value = "Other";
    customDepartmentGroup.classList.remove("hidden");
    customDepartmentInput.value = student.department;
  }

  formHeading.textContent = "Edit Student Details";
  submitBtn.textContent = "Update Student";
  cancelEditBtn.classList.remove("hidden");

  studentForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/**
 * Updates an existing student record in localStorage and exits edit mode.
 * @param {string} id - ID of the student being updated.
 * @param {Object} updatedData - Validated student fields.
 */
function updateStudent(id, updatedData) {
  students = students.map((student) =>
    student.id === id ? { id: student.id, ...updatedData } : student
  );

  saveStudentsToStorage(students);
  resetFormToCreateMode();
  renderAll();
  showToast("Student updated successfully!", "success");
}

/**
 * Exits edit mode and restores the form to its default Add Student state.
 */
function cancelEditMode() {
  resetFormToCreateMode();
}

/**
 * Resets form inputs, clears validation messages, and sets Create mode UI labels.
 */
function resetFormToCreateMode() {
  editingStudentId = null;
  studentForm.reset();
  clearAllFormErrors();
  customDepartmentGroup.classList.add("hidden");
  customDepartmentInput.value = "";
  formHeading.textContent = "Add New Student";
  submitBtn.textContent = "Add Student";
  cancelEditBtn.classList.add("hidden");
}

// ================= CRUD: DELETE =================
/**
 * Handles clicks on Edit and Delete action buttons inside the table body.
 * @param {Event} event - Click event delegated from table body.
 */
function handleTableActionClick(event) {
  const editButton = event.target.closest(".btn-edit");
  if (editButton) {
    startEditStudent(editButton.dataset.id);
    return;
  }

  const deleteButton = event.target.closest(".btn-delete");
  if (deleteButton) {
    openDeleteModal(deleteButton.dataset.id);
  }
}

/**
 * Opens the confirmation modal for deleting a specific student.
 * @param {string} id - ID of the student queued for deletion.
 */
function openDeleteModal(id) {
  const student = students.find((item) => item.id === id);
  if (!student) {
    return;
  }

  pendingDeleteId = id;
  deleteModalMessage.textContent = `Are you sure you want to delete ${student.fullName} (${student.rollNumber})?`;
  deleteModal.classList.remove("hidden");
}

/**
 * Hides the delete confirmation modal and clears pending deletion state.
 */
function closeDeleteModal() {
  pendingDeleteId = null;
  deleteModal.classList.add("hidden");
}

/**
 * Permanently deletes the selected student after user confirmation and updates the UI.
 */
function confirmDeleteStudent() {
  if (!pendingDeleteId) {
    return;
  }

  const deletedId = pendingDeleteId;
  students = students.filter((student) => student.id !== deletedId);
  saveStudentsToStorage(students);

  if (editingStudentId === deletedId) {
    resetFormToCreateMode();
  }

  closeDeleteModal();
  renderAll();
  showToast("Student deleted successfully!", "danger");
}

// ================= CRUD: READ, SEARCH, FILTER, SORT & PAGINATION =================
/**
 * Resets pagination to page 1 and re-renders the table when search or filter changes.
 */
function handleSearchOrFilterChange() {
  currentPage = 1;
  renderTable();
}

/**
 * Toggles ascending/descending sort direction for the clicked column and re-renders.
 * @param {string} column - Field name to sort by.
 */
function handleSortClick(column) {
  if (!column) {
    return;
  }

  if (sortState.column === column) {
    sortState.direction = sortState.direction === "asc" ? "desc" : "asc";
  } else {
    sortState.column = column;
    sortState.direction = "asc";
  }

  currentPage = 1;
  renderTable();
}

/**
 * Populates the department filter dropdown with standard departments and active custom departments.
 */
function populateDepartmentFilter() {
  const previousSelection = departmentFilter.value;
  const customDepartments = Array.from(
    new Set(
      students
        .map((student) => student.department)
        .filter((dept) => dept && !STANDARD_DEPARTMENTS.includes(dept))
    )
  ).sort((a, b) => a.localeCompare(b));

  const allOptions = [...STANDARD_DEPARTMENTS, ...customDepartments];

  departmentFilter.innerHTML = '<option value="">All Departments</option>';
  allOptions.forEach((dept) => {
    const option = document.createElement("option");
    option.value = dept;
    option.textContent = dept;
    departmentFilter.appendChild(option);
  });

  if (allOptions.includes(previousSelection)) {
    departmentFilter.value = previousSelection;
  } else {
    departmentFilter.value = "";
  }
}

/**
 * Filters the student array by search query and selected department.
 * @returns {Array<Object>} Filtered list of students.
 */
function getFilteredStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedDept = departmentFilter.value;

  return students.filter((student) => {
    const matchesSearch =
      !query ||
      student.fullName.toLowerCase().includes(query) ||
      student.rollNumber.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query);

    const matchesDepartment = !selectedDept || student.department === selectedDept;
    return matchesSearch && matchesDepartment;
  });
}

/**
 * Returns a sorted copy of the provided student list based on active sort state.
 * @param {Array<Object>} list - List of students to sort.
 * @returns {Array<Object>} Sorted student list.
 */
function sortStudents(list) {
  if (!sortState.column) {
    return list;
  }

  const sorted = [...list].sort((a, b) => {
    let comparison = 0;
    if (sortState.column === "cgpa") {
      comparison = Number(a.cgpa) - Number(b.cgpa);
    } else {
      comparison = String(a[sortState.column]).localeCompare(
        String(b[sortState.column]),
        undefined,
        { numeric: true, sensitivity: "base" }
      );
    }

    return sortState.direction === "asc" ? comparison : -comparison;
  });

  return sorted;
}

/**
 * Updates the arrow indicators (↑ / ↓) on sortable table column headers.
 */
function updateSortIndicators() {
  document.querySelectorAll("th.sortable").forEach((header) => {
    const column = header.dataset.sort;
    const indicator = header.querySelector(".sort-indicator");
    if (sortState.column === column) {
      header.classList.add("active-sort");
      indicator.textContent = sortState.direction === "asc" ? "↑" : "↓";
    } else {
      header.classList.remove("active-sort");
      indicator.textContent = "↑ ↓";
    }
  });
}

/**
 * Renders the summary cards (Total Students, Active Departments, Average CGPA).
 */
function updateSummaryCards() {
  const total = students.length;
  const uniqueDepts = new Set(students.map((student) => student.department)).size;
  const avgCgpa =
    total > 0
      ? (students.reduce((sum, student) => sum + Number(student.cgpa), 0) / total).toFixed(2)
      : "0.00";

  totalStudentsCount.textContent = String(total);
  activeDepartmentsCount.textContent = String(uniqueDepts);
  averageCgpaValue.textContent = avgCgpa;
}

/**
 * Renders the paginated student rows or the empty state inside the table.
 */
function renderTable() {
  const filtered = getFilteredStudents();
  const sorted = sortStudents(filtered);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / RECORDS_PER_PAGE));

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
  const pageItems = sorted.slice(startIndex, startIndex + RECORDS_PER_PAGE);

  filteredCountText.textContent = `${totalItems} ${totalItems === 1 ? "record" : "records"}`;
  updateSortIndicators();

  if (totalItems === 0) {
    studentsTableBody.innerHTML = "";
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
    studentsTableBody.innerHTML = pageItems.map(createStudentRowHTML).join("");
  }

  renderPagination(totalItems, totalPages);
}

/**
 * Builds an escaped HTML table row string for a single student record.
 * @param {Object} student - Student record object.
 * @returns {string} HTML string for one <tr> element.
 */
function createStudentRowHTML(student) {
  const safeId = escapeHTML(student.id);
  const safeRoll = escapeHTML(student.rollNumber);
  const safeName = escapeHTML(student.fullName);
  const safeEmail = escapeHTML(student.email);
  const safePhone = escapeHTML(student.phone);
  const safeDept = escapeHTML(student.department);
  const safeCgpa = escapeHTML(Number(student.cgpa).toFixed(2));
  const safeDate = escapeHTML(student.admissionDate);

  return `
    <tr>
      <td><strong>${safeRoll}</strong></td>
      <td>${safeName}</td>
      <td>${safeEmail}</td>
      <td>${safePhone}</td>
      <td><span class="dept-pill">${safeDept}</span></td>
      <td><span class="cgpa-badge">${safeCgpa}</span></td>
      <td>${safeDate}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="btn btn-sm btn-edit" data-id="${safeId}">Edit</button>
          <button type="button" class="btn btn-sm btn-delete" data-id="${safeId}">Delete</button>
        </div>
      </td>
    </tr>
  `;
}

/**
 * Renders pagination buttons and page summary text.
 * @param {number} totalItems - Total number of filtered student records.
 * @param {number} totalPages - Total number of pages available.
 */
function renderPagination(totalItems, totalPages) {
  if (totalItems === 0) {
    paginationInfo.textContent = "Showing 0 records";
    paginationControls.innerHTML = "";
    return;
  }

  const startRecord = (currentPage - 1) * RECORDS_PER_PAGE + 1;
  const endRecord = Math.min(currentPage * RECORDS_PER_PAGE, totalItems);
  paginationInfo.textContent = `Showing ${startRecord}-${endRecord} of ${totalItems} (Page ${currentPage} of ${totalPages})`;

  paginationControls.innerHTML = "";

  const prevBtn = createPageButton("Prev", currentPage - 1, currentPage === 1);
  paginationControls.appendChild(prevBtn);

  for (let page = 1; page <= totalPages; page += 1) {
    const pageBtn = createPageButton(String(page), page, false, page === currentPage);
    paginationControls.appendChild(pageBtn);
  }

  const nextBtn = createPageButton("Next", currentPage + 1, currentPage === totalPages);
  paginationControls.appendChild(nextBtn);
}

/**
 * Creates a single pagination button element.
 * @param {string} label - Text shown on the button.
 * @param {number} targetPage - Page number to navigate to on click.
 * @param {boolean} disabled - Whether the button is disabled.
 * @param {boolean} isActive - Whether this button represents the current page.
 * @returns {HTMLButtonElement} Configured button element.
 */
function createPageButton(label, targetPage, disabled, isActive = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `page-btn${isActive ? " active" : ""}`;
  button.textContent = label;
  button.disabled = disabled;

  if (!disabled) {
    button.addEventListener("click", () => {
      currentPage = targetPage;
      renderTable();
    });
  }

  return button;
}

/**
 * Refreshes summary cards, department filter options, and the student table together.
 */
function renderAll() {
  updateSummaryCards();
  populateDepartmentFilter();
  renderTable();
}

// ================= CSV EXPORT =================
/**
 * Escapes a single cell value for safe CSV output.
 * @param {string|number} value - Cell value to format.
 * @returns {string} CSV-escaped string.
 */
function escapeCsvField(value) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Generates today's local date formatted as YYYY-MM-DD for the exported CSV filename.
 * @returns {string} Formatted date string.
 */
function getFormattedTodayDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Exports all student records stored in localStorage into a downloadable CSV file.
 */
function exportStudentsToCsv() {
  const allStudents = loadStudentsFromStorage();
  if (allStudents.length === 0) {
    showToast("No student records available to export.", "info");
    return;
  }

  const headers = [
    "Roll Number",
    "Full Name",
    "Email Address",
    "Phone Number",
    "Department",
    "CGPA",
    "Admission Date"
  ];

  const rows = allStudents.map((student) => [
    escapeCsvField(student.rollNumber),
    escapeCsvField(student.fullName),
    escapeCsvField(student.email),
    escapeCsvField(student.phone),
    escapeCsvField(student.department),
    escapeCsvField(Number(student.cgpa).toFixed(2)),
    escapeCsvField(student.admissionDate)
  ]);

  const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const downloadLink = document.createElement("a");
  downloadLink.href = url;
  downloadLink.download = `student_records_${getFormattedTodayDate()}.csv`;
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(url);

  showToast(`Exported ${allStudents.length} student records to CSV!`, "info");
}

// ================= START APPLICATION =================
document.addEventListener("DOMContentLoaded", initApp);
