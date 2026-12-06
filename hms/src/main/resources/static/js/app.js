const API_URL = "/api/v1/patients";
const page = document.body.dataset.page || "home";
const DOCTORS = [
    {name: "Dr. Sagar", department: "Dermatology", experience: "8 years", availability: "Mon-Fri"},
    {name: "Dr. Srinivas", department: "Cardiology", experience: "12 years", availability: "Mon-Sat"},
    {name: "Dr. Rahul", department: "Orthopedics", experience: "9 years", availability: "Tue-Sat"},
    {name: "Dr. Sandeep", department: "Pediatrics", experience: "7 years", availability: "Mon-Fri"},
    {name: "Dr. Rehan", department: "General Medicine", experience: "10 years", availability: "Mon-Sat"},
    {name: "Dr. Walter", department: "Neurology", experience: "11 years", availability: "Tue-Sat"}
];
const AILMENTS = [
    "Fever",
    "Common Cold",
    "Flu",
    "Headache",
    "Diabetes",
    "Hypertension",
    "Asthma",
    "Migraine",
    "Infection",
    "Allergy",
    "Injury",
    "Other"
];

const elements = {
    appContainer: document.querySelector(".app-container"),
    alertArea: document.getElementById("alertArea"),
    tableBody: document.getElementById("patientTableBody"),
    patientForm: document.getElementById("patientForm"),
    patientId: document.getElementById("patientId"),
    patientName: document.getElementById("patientName"),
    age: document.getElementById("age"),
    gender: document.getElementById("gender"),
    admissionDate: document.getElementById("admissionDate"),
    ailment: document.getElementById("ailment"),
    assignedDoctor: document.getElementById("assignedDoctor"),
    patientSelect: document.getElementById("patientSelect"),
    loadPatientButton: document.getElementById("loadPatientButton"),
    updateFormSection: document.getElementById("updateFormSection"),
    deletePatientButton: document.getElementById("deletePatientButton"),
    deleteNotice: document.getElementById("deleteNotice"),
    reportForm: document.getElementById("reportForm"),
    resetFilters: document.getElementById("resetFilters"),
    reportStatus: document.getElementById("reportStatus"),
    startDate: document.getElementById("startDate"),
    endDate: document.getElementById("endDate"),
    ailmentFilter: document.getElementById("ailmentFilter"),
    doctorFilter: document.getElementById("doctorFilter"),
    updateEmptyState: null
};

let toastTimer;
let allPatients = [];

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[character]));
}

function icon(name, extraClass = "") {
    return `<i class="bi bi-${name}${extraClass ? ` ${extraClass}` : ""}" aria-hidden="true"></i>`;
}

function setupIcons() {
    if (document.querySelector('link[data-bootstrap-icons]')) {
        return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css";
    link.dataset.bootstrapIcons = "true";
    document.head.appendChild(link);
}

function buildShell() {
    const appContainer = elements.appContainer;
    if (!appContainer) {
        return;
    }

    const existingNav = appContainer.querySelector(".app-navbar");
    if (existingNav) {
        existingNav.remove();
    }

    const main = appContainer.querySelector("main");
    let pageHeading = main && main.querySelector(".page-heading");
    if (!pageHeading) {
        pageHeading = document.createElement("div");
        pageHeading.className = "page-heading";
        const titles = {
            home: ["Patient Management", "Choose an operation to manage patient records."],
            add: ["Add patient", "Enter patient information to create a record."],
            update: ["Update patient", "Select a patient and make changes to their record."],
            delete: ["Delete patient", "Review the patient record before removing it."],
            reports: ["Patient reports", "Filter patient records by admission, ailment, or doctor."],
            patients: ["All patients", "View and manage saved patient records."]
        };
        const heading = titles[page] || titles.home;
        pageHeading.innerHTML = `<h1>${heading[0]}</h1><p>${heading[1]}</p>`;
    } else {
        const backLink = pageHeading.querySelector(".back-link");
        if (backLink) {
            backLink.remove();
        }
        if (pageHeading.tagName === "HEADER") {
            const headingContainer = document.createElement("div");
            headingContainer.className = pageHeading.className;
            headingContainer.replaceChildren(...pageHeading.childNodes);
            pageHeading.replaceWith(headingContainer);
            pageHeading = headingContainer;
        }
    }

    if (!elements.alertArea) {
        elements.alertArea = document.createElement("div");
        elements.alertArea.id = "alertArea";
        elements.alertArea.setAttribute("aria-live", "polite");
        elements.alertArea.setAttribute("aria-atomic", "true");
    }

    const sidebar = document.createElement("aside");
    sidebar.className = "app-sidebar";
    sidebar.id = "appSidebar";
    sidebar.innerHTML = `
        <a class="sidebar-brand" href="index.html" aria-label="Hospital Management home">
            <span class="brand-logo">
                <img src="images/logo.svg" alt="Hospital Management">
            </span>
        </a>
        <p class="sidebar-label">Workspace</p>
        <nav class="sidebar-nav" aria-label="Main navigation">
            <a class="sidebar-link" data-page-link="home" href="index.html">${icon("house")}<span class="link-label">Home</span></a>
            <a class="sidebar-link" data-page-link="add" href="add-patient.html">${icon("person-plus")}<span class="link-label">Add patient</span></a>
            <a class="sidebar-link" data-page-link="update" href="update-patient.html">${icon("pencil-square")}<span class="link-label">Update patient</span></a>
            <a class="sidebar-link" data-page-link="delete" href="delete-patient.html">${icon("trash")}<span class="link-label">Delete patient</span></a>
            <a class="sidebar-link" data-page-link="reports" href="reports.html">${icon("bar-chart-line")}<span class="link-label">Reports</span></a>
            <a class="sidebar-link" data-page-link="patients" href="patients.html">${icon("people")}<span class="link-label">All patients</span></a>
        </nav>
        <div class="sidebar-footer">Patient records</div>`;

    const workspace = document.createElement("div");
    workspace.className = "app-workspace";
    const header = document.createElement("header");
    header.className = "app-page-header";
    header.innerHTML = `
        <button class="mobile-menu-button" type="button" aria-label="Open navigation" aria-expanded="false">
            ${icon("list")}
        </button>`;
    header.appendChild(pageHeading);

    const mainArea = document.createElement("div");
    mainArea.className = "app-main";
    mainArea.id = "mainContent";

    if (main) {
        const alert = main.querySelector("#alertArea");
        if (alert) {
            elements.alertArea = alert;
            alert.remove();
        }
        if (pageHeading.parentElement === main) {
            pageHeading.remove();
        }
    }

    appContainer.classList.remove("container");
    appContainer.classList.add("page-content");
    workspace.append(header, mainArea);
    mainArea.appendChild(appContainer);
    document.body.insertBefore(sidebar, document.body.firstChild);
    document.body.insertBefore(workspace, sidebar.nextSibling);
    document.body.classList.add("app-body");

    if (elements.alertArea) {
        elements.alertArea.innerHTML = "";
        workspace.appendChild(elements.alertArea);
    }
    document.querySelector(`[data-page-link="${page}"]`)?.classList.add("active");

    header.querySelector(".mobile-menu-button").addEventListener("click", event => {
        const opened = sidebar.classList.toggle("open");
        event.currentTarget.setAttribute("aria-expanded", String(opened));
        event.currentTarget.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
        const menuIcon = event.currentTarget.querySelector(".bi");
        if (menuIcon) {
            menuIcon.className = `bi bi-${opened ? "x-lg" : "list"}`;
        }
    });

    document.addEventListener("click", event => {
        if (window.innerWidth < 768 && sidebar.classList.contains("open")
            && !sidebar.contains(event.target) && !header.contains(event.target)) {
            sidebar.classList.remove("open");
            const menuButton = header.querySelector(".mobile-menu-button");
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation");
            const menuIcon = menuButton.querySelector(".bi");
            if (menuIcon) {
                menuIcon.className = "bi bi-list";
            }
        }
    });
    appContainer.classList.add("page-content-enter");
}

function showAlert(message, type = "danger") {
    if (!elements.alertArea) {
        return;
    }
    clearTimeout(toastTimer);
    const success = type === "success";
    elements.alertArea.innerHTML = `
        <div class="app-toast ${success ? "success" : "error"}" role="${success ? "status" : "alert"}">
            <span class="toast-icon">${icon(success ? "check-circle" : "exclamation-triangle")}</span>
            <span class="toast-message">${escapeHtml(message)}</span>
            <button type="button" class="toast-close" aria-label="Close notification">${icon("x-lg")}</button>
        </div>`;
    elements.alertArea.querySelector(".toast-close").addEventListener("click", () => {
        elements.alertArea.innerHTML = "";
    });
    toastTimer = window.setTimeout(() => {
        if (elements.alertArea) {
            elements.alertArea.innerHTML = "";
        }
    }, 4000);
}

async function getErrorMessage(response) {
    try {
        const error = await response.json();
        return error.message || `Request failed with status ${response.status}.`;
    } catch (error) {
        return `Request failed with status ${response.status}.`;
    }
}

async function requestJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }
    if (response.status === 204) {
        return null;
    }
    return response.json();
}

function tableLoadingRow() {
    if (!elements.tableBody) {
        return;
    }
    const columns = page === "patients" ? 8 : 7;
    elements.tableBody.innerHTML = `<tr><td class="loading-row" colspan="${columns}">
        <span class="loading-spinner" aria-label="Loading patients"></span>
        <span class="visually-hidden">Loading patients</span>
    </td></tr>`;
}

async function loadPatients(url = API_URL) {
    tableLoadingRow();
    const patients = await requestJson(url);
    if (!Array.isArray(patients)) {
        throw new Error("The patient list response was not valid.");
    }
    if (url === API_URL) {
        allPatients = patients;
    }
    if (elements.tableBody) {
        renderPatients(patients);
    }
    if (elements.patientSelect && url === API_URL) {
        populatePatientSelect(patients);
    }
    return patients;
}

function formatDate(value) {
    if (!value) {
        return "";
    }
    const parts = value.split("-");
    return parts.length === 3 ? `${parts[2]}-${parts[1]}-${parts[0]}` : value;
}

function renderPatients(patients) {
    if (patients.length === 0) {
        const columns = page === "patients" ? 8 : 7;
        elements.tableBody.innerHTML = `<tr><td class="empty-state-cell" colspan="${columns}">
            ${icon("people")}<div>No patients found</div>
        </td></tr>`;
        return;
    }

    elements.tableBody.innerHTML = patients.map(patient => {
        const actions = page === "patients"
            ? `<td><div class="table-actions">
                   <a class="btn btn-outline-primary btn-icon" href="update-patient.html?id=${encodeURIComponent(patient.patientId)}"
                      title="Edit patient" aria-label="Edit ${escapeHtml(patient.patientName)}">${icon("pencil-square")}</a>
                   <button class="btn btn-outline-danger btn-icon delete-button" type="button"
                           data-id="${escapeHtml(patient.patientId)}" data-name="${escapeHtml(patient.patientName)}"
                           title="Delete patient" aria-label="Delete ${escapeHtml(patient.patientName)}">${icon("trash")}</button>
               </div></td>`
            : "";
        return `<tr>
            <td>${escapeHtml(patient.patientId)}</td>
            <td class="patient-name">${escapeHtml(patient.patientName)}</td>
            <td>${escapeHtml(patient.age)}</td>
            <td><span class="badge-gender">${escapeHtml(patient.gender)}</span></td>
            <td>${escapeHtml(formatDate(patient.admissionDate))}</td>
            <td><span class="badge-ailment">${icon("heart-pulse")}${escapeHtml(patient.ailment)}</span></td>
            <td class="doctor-cell">${icon("person-badge")}${escapeHtml(patient.assignedDoctor)}</td>
            ${actions}
        </tr>`;
    }).join("");
}

function populatePatientSelect(patients) {
    const options = patients.map(patient =>
        `<option value="${escapeHtml(patient.patientId)}">${escapeHtml(patient.patientName)} (#${escapeHtml(patient.patientId)})</option>`
    ).join("");
    elements.patientSelect.innerHTML =
        `<option value="">${patients.length ? "Select a patient..." : "No patients available"}</option>${options}`;
    elements.patientSelect.disabled = patients.length === 0;
    if (elements.loadPatientButton) {
        elements.loadPatientButton.disabled = true;
    }
    if (elements.deletePatientButton) {
        elements.deletePatientButton.disabled = true;
    }
}

function setButtonBusy(button, busy, success = false) {
    if (!button) {
        return;
    }
    if (busy) {
        button.dataset.originalContent = button.innerHTML;
        button.disabled = true;
        button.innerHTML = `<span class="loading-spinner" aria-hidden="true"></span><span class="visually-hidden">Working</span>`;
    } else {
        button.disabled = false;
        button.innerHTML = success
            ? `${icon("check-circle")} ${button.dataset.successText || "Done"}`
            : button.dataset.originalContent || button.innerHTML;
        if (success) {
            window.setTimeout(() => {
                if (button.isConnected && button.dataset.originalContent) {
                    button.innerHTML = button.dataset.originalContent;
                }
            }, 1200);
        }
    }
}

function clearInlineErrors(form) {
    form.querySelectorAll(".is-invalid").forEach(field => field.classList.remove("is-invalid"));
    form.querySelectorAll(".inline-validation-error").forEach(message => message.remove());
}

function showInlineErrors(form) {
    clearInlineErrors(form);
    const controls = [...form.querySelectorAll("input, select, textarea")];
    const radioGroups = new Map();
    controls.filter(field => field.type === "radio").forEach(field => {
        if (!radioGroups.has(field.name)) {
            radioGroups.set(field.name, field);
        }
    });
    const fields = controls.filter(field => field.type !== "radio" && !field.checkValidity());
    radioGroups.forEach((radio, name) => {
        const selected = [...form.querySelectorAll('input[type="radio"]')]
            .some(input => input.name === name && input.checked);
        if (!selected) {
            fields.push(radio);
        }
    });
    fields.forEach(field => {
        if (field.type === "radio") {
            const fieldset = field.closest("fieldset");
            fieldset.classList.add("is-invalid");
            const feedback = document.createElement("div");
            feedback.className = "invalid-feedback inline-validation-error";
            feedback.textContent = "Please select a gender.";
            fieldset.insertAdjacentElement("afterend", feedback);
            fieldset.addEventListener("change", () => {
                const selected = [...form.querySelectorAll('input[type="radio"]')]
                    .some(input => input.name === field.name && input.checked);
                if (selected) {
                    fieldset.classList.remove("is-invalid");
                    feedback.remove();
                }
            }, {once: true});
            return;
        }
        field.classList.add("is-invalid");
        const feedback = document.createElement("div");
        feedback.className = "invalid-feedback inline-validation-error";
        feedback.textContent = field.validity.valueMissing
            ? "This field is required."
            : field.validationMessage;
        field.insertAdjacentElement("afterend", feedback);
        field.addEventListener("input", () => {
            if (field.checkValidity()) {
                field.classList.remove("is-invalid");
                feedback.remove();
            }
        }, {once: true});
    });
    fields[0]?.focus();
    return fields.length === 0;
}

function getPatientFromForm() {
    return {
        patientName: elements.patientName.value.trim(),
        age: Number(elements.age.value),
        gender: elements.patientForm.querySelector('input[name="gender"]:checked')?.value || "",
        admissionDate: elements.admissionDate.value,
        ailment: elements.ailment.value.trim(),
        assignedDoctor: elements.assignedDoctor.value.trim()
    };
}

function applyFormLayout() {
    if (!elements.patientForm) {
        return;
    }
    elements.patientForm.classList.add("form-fields", "row", "g-3");
    const columnMap = {
        patientName: "col-12 col-md-6",
        age: "col-6 col-md-3",
        gender: "col-6 col-md-3",
        admissionDate: "col-12 col-md-4",
        assignedDoctor: "col-12 col-md-4",
        ailment: "col-12 col-md-4"
    };
    Object.entries(columnMap).forEach(([id, classNames]) => {
        const field = document.getElementById(id);
        const wrapper = field?.closest(".col-12, .col-md-6, .col-sm-6");
        if (wrapper) {
            wrapper.className = classNames;
        }
    });
    const actions = elements.patientForm.querySelector(".col-12.d-flex");
    if (actions) {
        actions.classList.add("sticky-form-actions");
        actions.classList.remove("col-12", "pt-2");
    }
    const section = elements.patientForm.closest(".section-card");
    const main = elements.appContainer.querySelector("main");
    const helper = document.createElement("aside");
    helper.className = "form-helper";
    helper.innerHTML = `<h2>${icon("info-circle")} Helpful reminders</h2>
        <ul><li>All fields are required.</li><li>Age must be between 0 and 120.</li><li>Check the admission date before saving.</li></ul>`;
    if (section && main && !section.parentElement.classList.contains("form-layout")) {
        const layout = document.createElement("div");
        layout.className = "form-layout";
        const formMain = document.createElement("div");
        formMain.className = "form-main";
        section.parentNode.insertBefore(layout, section);
        layout.append(formMain, helper);
        formMain.appendChild(section);
        section.classList.remove("section-card", "card", "p-4", "form-card");
    }
}

function setupInputIcons() {
    const iconById = {
        patientName: "person",
        admissionDate: "calendar-event",
        assignedDoctor: "person-badge",
        ailment: "heart-pulse",
        startDate: "calendar-event",
        endDate: "calendar-event",
        ailmentFilter: "search",
        doctorFilter: "person-badge",
        patientSelect: "people"
    };
    Object.entries(iconById).forEach(([id, iconName]) => {
        const field = document.getElementById(id);
        if (!field || field.parentElement.classList.contains("input-icon-wrap")) {
            return;
        }
        const wrapper = document.createElement("div");
        wrapper.className = "input-icon-wrap";
        field.parentNode.insertBefore(wrapper, field);
        const leadingIcon = document.createElement("i");
        leadingIcon.className = `bi bi-${iconName}`;
        leadingIcon.setAttribute("aria-hidden", "true");
        wrapper.appendChild(leadingIcon);
        wrapper.appendChild(field);
    });
}

function populateAilmentOptions() {
    const select = elements.ailment;
    if (!select) {
        return;
    }
    select.replaceChildren(new Option("Select an ailment...", ""));
    AILMENTS.forEach(ailment => select.add(new Option(ailment, ailment)));
}

function showToastForForm(message, type) {
    showAlert(message, type);
}

async function savePatient(event) {
    event.preventDefault();
    clearInlineErrors(elements.patientForm);
    if (!showInlineErrors(elements.patientForm)) {
        return;
    }

    const button = elements.patientForm.querySelector('[type="submit"]');
    const isUpdate = page === "update";
    const id = isUpdate ? elements.patientId.value : "";
    const url = isUpdate ? `${API_URL}/${encodeURIComponent(id)}` : API_URL;
    setButtonBusy(button, true);
    try {
        const patient = await requestJson(url, {
            method: isUpdate ? "PUT" : "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(getPatientFromForm())
        });
        if (!isUpdate) {
            elements.patientForm.reset();
        } else {
            populateForm(patient);
        }
        setButtonBusy(button, false, true);
        showToastForForm(isUpdate ? "Patient updated successfully." : "Patient added successfully.", "success");
    } catch (error) {
        setButtonBusy(button, false);
        showToastForForm(error.message, "danger");
    }
}

function createDeleteConfirmation(patientName, onConfirm) {
    document.querySelector(".delete-modal-backdrop")?.remove();
    const overlay = document.createElement("div");
    overlay.className = "delete-modal-backdrop";
    overlay.innerHTML = `<section class="delete-modal" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle">
        <h2 id="deleteModalTitle">${icon("trash")} Delete patient?</h2>
        <p>Delete <strong>${escapeHtml(patientName)}</strong>? This action is permanent and cannot be undone.</p>
        <div class="modal-actions">
            <button class="btn btn-outline-secondary" type="button" data-modal-cancel>Cancel</button>
            <button class="btn btn-outline-danger" type="button" data-modal-confirm>${icon("trash")} Delete permanently</button>
        </div>
    </section>`;
    document.body.appendChild(overlay);
    const cancelButton = overlay.querySelector("[data-modal-cancel]");
    const confirmButton = overlay.querySelector("[data-modal-confirm]");
    cancelButton.addEventListener("click", () => overlay.remove());
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            overlay.remove();
        }
    });
    overlay.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            overlay.remove();
        }
    });
    confirmButton.addEventListener("click", async () => {
        confirmButton.disabled = true;
        confirmButton.innerHTML = `<span class="loading-spinner"></span> Deleting`;
        try {
            await onConfirm();
            overlay.remove();
            showToastForForm("Patient deleted successfully.", "success");
        } catch (error) {
            overlay.remove();
            showToastForForm(error.message, "danger");
        }
    });
    cancelButton.focus();
}

async function loadSelectedPatient() {
    const id = elements.patientSelect.value;
    if (!id) {
        return;
    }
    const patient = await requestJson(`${API_URL}/${encodeURIComponent(id)}`);
    populateForm(patient);
}

function populateForm(patient) {
    elements.patientId.value = patient.patientId;
    elements.patientName.value = patient.patientName;
    elements.age.value = patient.age;
    const genderFieldset = elements.patientForm.querySelector("#gender");
    genderFieldset.querySelector("[data-existing-gender]")?.remove();
    const genderInput = [...elements.patientForm.querySelectorAll('input[name="gender"]')]
        .find(input => input.value === patient.gender);
    if (genderInput) {
        genderInput.checked = true;
    } else if (patient.gender) {
        const wrapper = document.createElement("div");
        wrapper.className = "form-check";
        wrapper.dataset.existingGender = "true";
        const input = document.createElement("input");
        input.className = "form-check-input";
        input.type = "radio";
        input.name = "gender";
        input.id = "genderExisting";
        input.value = patient.gender;
        input.required = true;
        input.checked = true;
        const label = document.createElement("label");
        label.className = "form-check-label";
        label.htmlFor = input.id;
        label.textContent = patient.gender;
        wrapper.append(input, label);
        genderFieldset.querySelector(".gender-options")?.appendChild(wrapper);
    }
    elements.admissionDate.value = patient.admissionDate;
    const ailmentExists = [...elements.ailment.options].some(option => option.value === patient.ailment);
    if (patient.ailment && !ailmentExists) {
        elements.ailment.add(new Option(`${patient.ailment} (existing record)`, patient.ailment));
    }
    elements.ailment.value = patient.ailment;
    const doctorExists = [...elements.assignedDoctor.options]
        .some(option => option.value === patient.assignedDoctor);
    if (patient.assignedDoctor && !doctorExists) {
        elements.assignedDoctor.add(new Option(`${patient.assignedDoctor} (existing record)`, patient.assignedDoctor));
    }
    elements.assignedDoctor.value = patient.assignedDoctor;
    elements.updateFormSection?.classList.remove("d-none");
    elements.updateEmptyState?.classList.add("d-none");
    clearInlineErrors(elements.patientForm);
}

function addReportInlineHelp() {
    if (!elements.startDate || !elements.endDate) {
        return;
    }
    [elements.startDate, elements.endDate].forEach(field => {
        const help = document.createElement("div");
        help.className = "inline-help";
        help.setAttribute("aria-live", "polite");
        field.closest(".report-field")?.appendChild(help);
        field.addEventListener("input", () => {
            field.classList.remove("is-invalid");
            help.textContent = "";
        });
    });
}

function reportDateError(message) {
    const dates = [elements.startDate, elements.endDate];
    dates.forEach(field => {
        field.classList.add("is-invalid");
        const help = field.closest(".report-field")?.querySelector(".inline-help");
        if (help) {
            help.textContent = message;
        }
    });
}

async function runReport(event) {
    event.preventDefault();
    const start = elements.startDate.value;
    const end = elements.endDate.value;
    const ailment = elements.ailmentFilter.value.trim();
    const doctor = elements.doctorFilter.value.trim();
    const hasDates = Boolean(start || end);
    const filterCount = [hasDates, Boolean(ailment), Boolean(doctor)].filter(Boolean).length;

    if (filterCount > 1) {
        showAlert("Choose one report filter at a time.");
        return;
    }
    if (hasDates && (!start || !end)) {
        reportDateError("Enter both the admission start and end dates.");
        return;
    }
    if (start && end && start > end) {
        reportDateError("Admission start date must not be after the end date.");
        return;
    }

    let url = API_URL;
    let filterName = "all patients";
    if (hasDates) {
        url = `${API_URL}/reports/admissions?${new URLSearchParams({start, end})}`;
        filterName = "admission date range";
    } else if (ailment) {
        url = `${API_URL}/reports/ailment?${new URLSearchParams({ailment})}`;
        filterName = "ailment";
    } else if (doctor) {
        url = `${API_URL}/reports/doctor?${new URLSearchParams({doctor})}`;
        filterName = "assigned doctor";
    }
    const patients = await loadPatients(url);
    elements.reportStatus.textContent = `Showing ${patients.length} of ${allPatients.length} patients · ${filterName}`;
}

function addRecentAdmissions() {
    const list = [...allPatients].sort((a, b) => b.admissionDate.localeCompare(a.admissionDate)).slice(0, 5);
    const body = document.getElementById("recentAdmissionsBody");
    if (!body) {
        return;
    }
    body.innerHTML = list.length
        ? list.map(patient => `<tr>
            <td>${escapeHtml(patient.patientName)}</td>
            <td>${escapeHtml(formatDate(patient.admissionDate))}</td>
            <td><span class="badge-ailment">${escapeHtml(patient.ailment)}</span></td>
        </tr>`).join("")
        : `<tr><td class="empty-state-cell" colspan="3">${icon("people")}<div>No recent admissions</div></td></tr>`;

    const latest = [...allPatients].sort((a, b) => b.admissionDate.localeCompare(a.admissionDate))[0];
    document.getElementById("statTotal").textContent = allPatients.length;
    document.getElementById("statLatest").textContent = latest ? formatDate(latest.admissionDate) : "—";
    document.getElementById("statDoctors").textContent =
        new Set(allPatients.map(patient => patient.assignedDoctor.trim().toLowerCase())).size;
}

function buildHome() {
    const main = elements.appContainer.querySelector("main");
    if (!main) {
        return;
    }
    main.innerHTML = `
        <section class="home-content">
            <div class="home-stats" aria-label="Patient overview">
                <article class="stat-tile"><span class="stat-label">${icon("people")} Total patients</span><strong class="stat-value" id="statTotal">—</strong></article>
                <article class="stat-tile"><span class="stat-label">${icon("calendar-event")} Latest admission</span><strong class="stat-value" id="statLatest">—</strong></article>
                <article class="stat-tile"><span class="stat-label">${icon("person-badge")} Assigned doctors</span><strong class="stat-value" id="statDoctors">—</strong></article>
            </div>
            <div class="home-columns">
                <section class="home-operations" aria-labelledby="operationLinksTitle">
                    <h2 id="operationLinksTitle">Operations</h2>
                    <nav class="operation-list" aria-label="Patient operations">
                        <a class="operation-link" href="add-patient.html">${icon("person-plus")}<span>Add patient</span>${icon("chevron-right")}</a>
                        <a class="operation-link" href="update-patient.html">${icon("pencil-square")}<span>Update patient</span>${icon("chevron-right")}</a>
                        <a class="operation-link delete-link" href="delete-patient.html">${icon("trash")}<span>Delete patient</span>${icon("chevron-right")}</a>
                        <a class="operation-link" href="reports.html">${icon("bar-chart-line")}<span>Reports</span>${icon("chevron-right")}</a>
                    </nav>
                </section>
                <div class="home-insights">
                    <section class="recent-admissions" aria-labelledby="recentAdmissionsTitle">
                        <div class="recent-header"><h2 id="recentAdmissionsTitle">Recent admissions</h2><a href="patients.html">View all</a></div>
                        <div class="recent-table-wrap">
                            <table class="table align-middle">
                                <thead><tr><th>Patient</th><th>Admission</th><th>Ailment</th></tr></thead>
                                <tbody id="recentAdmissionsBody"><tr><td colspan="3" class="loading-row"><span class="loading-spinner"></span></td></tr></tbody>
                            </table>
                        </div>
                    </section>
                    <section class="doctor-directory" aria-labelledby="doctorDirectoryTitle">
                        <div class="doctor-directory-heading">
                            <div>
                                <h2 id="doctorDirectoryTitle">${icon("person-badge")} Doctor directory</h2>
                                <p>Illustrative directory details</p>
                            </div>
                            <span class="doctor-count">${DOCTORS.length} doctors</span>
                        </div>
                        <ul class="doctor-list">
                            ${DOCTORS.map(doctor => `<li class="doctor-entry">
                                <span class="doctor-avatar">${icon("person")}</span>
                                <span class="doctor-info">
                                    <strong>${escapeHtml(doctor.name)}</strong>
                                    <span>${escapeHtml(doctor.department)} - ${escapeHtml(doctor.experience)}</span>
                                    <small>${icon("clock")} ${escapeHtml(doctor.availability)}</small>
                                </span>
                            </li>`).join("")}
                        </ul>
                    </section>
                </div>
            </div>
        </section>`;
}

function prepareReportsLayout() {
    const main = elements.appContainer.querySelector("main");
    const filters = elements.reportForm?.closest("section");
    const results = elements.tableBody?.closest("section");
    if (!main || !filters || !results) {
        return;
    }
    const layout = document.createElement("div");
    layout.className = "reports-layout";
    filters.classList.add("reports-filter");
    results.classList.add("reports-results");
    results.querySelector(".table-responsive")?.classList.add("report-results-table");
    const summary = document.createElement("div");
    summary.className = "report-summary";
    summary.id = "reportStatus";
    summary.setAttribute("role", "status");
    summary.setAttribute("aria-live", "polite");
    results.insertBefore(summary, results.querySelector(".table-responsive"));
    const oldStatus = document.getElementById("reportStatus");
    if (oldStatus && oldStatus !== summary) {
        oldStatus.remove();
    }
    elements.reportStatus = summary;
    main.appendChild(layout);
    layout.append(filters, results);
    const heading = filters.querySelector("h2");
    if (heading) {
        heading.innerHTML = `${icon("funnel")} ${heading.textContent}`;
        const headingRow = document.createElement("div");
        headingRow.className = "reports-heading";
        heading.parentElement?.insertBefore(headingRow, heading);
        headingRow.appendChild(heading);
        const toggle = document.createElement("button");
        toggle.className = "btn btn-outline-secondary filters-toggle";
        toggle.type = "button";
        toggle.setAttribute("aria-controls", "reportForm");
        toggle.setAttribute("aria-expanded", "true");
        toggle.innerHTML = `${icon("funnel")} Filters`;
        headingRow.appendChild(toggle);
        toggle.addEventListener("click", () => {
            const expanded = toggle.getAttribute("aria-expanded") === "true";
            toggle.setAttribute("aria-expanded", String(!expanded));
            filters.classList.toggle("filters-collapsed", expanded);
        });
    }
    const form = elements.reportForm;
    if (form) {
        form.classList.remove("row", "g-3", "align-items-end");
        form.classList.add("report-form");
        form.querySelectorAll(":scope > div").forEach(field => {
            field.classList.remove("col-12", "col-md-3", "col-md-2");
            field.classList.add("report-field");
        });
        const runButton = form.querySelector('[type="submit"]');
        const showAllButton = document.getElementById("resetFilters");
        if (runButton) {
            runButton.innerHTML = `${icon("funnel")} Run report`;
        }
        if (showAllButton) {
            showAllButton.innerHTML = `${icon("arrow-counterclockwise")} Show all`;
        }
        if (window.innerWidth < 768) {
            filters.classList.add("filters-collapsed");
            filters.querySelector(".filters-toggle")?.setAttribute("aria-expanded", "false");
        }
    }
}

function prepareUpdatePage() {
    if (!elements.patientSelect || !elements.updateFormSection) {
        return;
    }
    const selectorSection = elements.patientSelect.closest("section");
    const emptyState = document.createElement("div");
    emptyState.className = "update-empty-state";
    emptyState.innerHTML = `${icon("person-lines-fill")}<span>Select a patient and load their record to begin editing.</span>`;
    selectorSection?.insertAdjacentElement("afterend", emptyState);
    elements.updateEmptyState = emptyState;
}

function preparePatientsPage() {
    const heading = document.querySelector(".section-heading");
    const refresh = document.getElementById("refreshPatients");
    if (!heading || !refresh) {
        return;
    }
    const actions = document.createElement("div");
    actions.className = "section-actions";
    const add = document.createElement("a");
    add.className = "btn btn-primary";
    add.href = "add-patient.html";
    add.innerHTML = `${icon("plus-lg")} Add patient`;
    refresh.innerHTML = `${icon("arrow-clockwise")} Refresh list`;
    heading.appendChild(actions);
    actions.append(add, refresh);
}

function prepareFormPage() {
    if (!elements.patientForm) {
        return;
    }
    populateDoctorOptions();
    populateAilmentOptions();
    setupPatientNameInput();
    applyFormLayout();
    setupInputIcons();
    const saveButton = elements.patientForm.querySelector('[type="submit"]');
    const cancelLink = elements.patientForm.querySelector('a[href="index.html"]');
    if (saveButton) {
        saveButton.innerHTML = `${icon(page === "update" ? "check2-square" : "person-plus")} ${page === "update" ? "Save changes" : "Save patient"}`;
    }
    if (cancelLink) {
        cancelLink.innerHTML = `${icon("arrow-left")} Cancel`;
    }
}

function setupPatientNameInput() {
    const field = elements.patientName;
    if (!field) {
        return;
    }
    field.addEventListener("beforeinput", event => {
        if (event.data && /[^A-Za-z ]/.test(event.data)) {
            event.preventDefault();
        }
    });
    field.addEventListener("input", () => {
        const cursor = field.selectionStart;
        const value = field.value;
        const sanitized = value.replace(/[^A-Za-z ]/g, "");
        if (sanitized !== value) {
            const nextCursor = value.slice(0, cursor).replace(/[^A-Za-z ]/g, "").length;
            field.value = sanitized;
            field.setSelectionRange(nextCursor, nextCursor);
        }
    });
}

function populateDoctorOptions() {
    const select = elements.assignedDoctor;
    if (!select) {
        return;
    }
    select.replaceChildren(new Option("Select a doctor...", ""));
    DOCTORS.forEach(doctor => {
        select.add(new Option(`${doctor.name} (${doctor.department})`, doctor.name));
    });
}

function prepareDeletePage() {
    if (!elements.patientSelect || !elements.deletePatientButton) {
        return;
    }
    const section = elements.patientSelect.closest("section");
    if (section) {
        section.classList.remove("card", "section-card", "p-4", "form-card");
        section.classList.add("delete-section");
        const details = document.createElement("div");
        details.className = "selected-details d-none";
        details.id = "selectedPatientDetails";
        section.appendChild(details);
        section.querySelector("#deleteNotice")?.remove();
        const strip = document.createElement("div");
        strip.className = "danger-strip d-none";
        strip.id = "deleteNotice";
        strip.innerHTML = `${icon("exclamation-triangle")} Deleting this patient is permanent and cannot be undone.`;
        section.appendChild(strip);
        const area = document.createElement("div");
        area.className = "delete-action-area d-none";
        area.id = "deleteActionArea";
        elements.deletePatientButton.classList.add("btn-danger");
        area.appendChild(elements.deletePatientButton);
        section.appendChild(area);
        elements.deleteNotice = strip;
        elements.selectedPatientDetails = details;
        elements.deleteActionArea = area;
    }
    const row = elements.patientSelect.closest(".row");
    row?.classList.add("selection-row");
    row?.classList.remove("row");
    row?.querySelectorAll(":scope > div").forEach(column => column.classList.remove("col-md-8", "col-md-4", "col-12"));
    setupInputIcons();
    elements.deletePatientButton.innerHTML = `${icon("trash")} Delete patient`;
}

function applyDateValidationInline() {
    addReportInlineHelp();
}

async function deletePatient(id, patientName, afterDelete) {
    createDeleteConfirmation(patientName, async () => {
        const button = document.querySelector("#deletePatientButton");
        setButtonBusy(button, true);
        try {
            await requestJson(`${API_URL}/${encodeURIComponent(id)}`, {method: "DELETE"});
            if (afterDelete) {
                await afterDelete();
            }
            setButtonBusy(button, false, true);
        } catch (error) {
            setButtonBusy(button, false);
            throw error;
        }
    });
}

async function initialize() {
    setupIcons();
    buildShell();
    if (page === "home") {
        buildHome();
    }
    if (page === "reports") {
        prepareReportsLayout();
        setupInputIcons();
        applyDateValidationInline();
    }
    if (page === "add" || page === "update") {
        prepareFormPage();
    }
    if (page === "update") {
        prepareUpdatePage();
    }
    if (page === "delete") {
        prepareDeletePage();
    }

    if (page === "add" || page === "update") {
        elements.patientForm?.addEventListener("submit", event => savePatient(event));
    }

    if (page === "update") {
        await loadPatients();
        elements.patientSelect.addEventListener("change", () => {
            elements.loadPatientButton.disabled = !elements.patientSelect.value;
            elements.updateFormSection.classList.add("d-none");
            elements.updateEmptyState?.classList.remove("d-none");
        });
        elements.loadPatientButton.addEventListener("click", async () => {
            setButtonBusy(elements.loadPatientButton, true);
            try {
                await loadSelectedPatient();
                setButtonBusy(elements.loadPatientButton, false, true);
            } catch (error) {
                setButtonBusy(elements.loadPatientButton, false);
                showAlert(error.message);
            }
        });
        const requestedId = new URLSearchParams(window.location.search).get("id");
        if (requestedId) {
            elements.patientSelect.value = requestedId;
            if (elements.patientSelect.value) {
                await loadSelectedPatient();
            } else {
                showAlert("That patient could not be found.");
            }
        }
    }

    if (page === "delete") {
        await loadPatients();
        elements.patientSelect.addEventListener("change", () => {
            const selected = allPatients.find(patient => String(patient.patientId) === elements.patientSelect.value);
            elements.deletePatientButton.disabled = !selected;
            elements.deleteNotice.classList.toggle("d-none", !selected);
            elements.deleteActionArea.classList.toggle("d-none", !selected);
            elements.selectedPatientDetails.classList.toggle("d-none", !selected);
            if (selected) {
                elements.selectedPatientDetails.innerHTML = [
                    ["Patient name", selected.patientName],
                    ["Age", selected.age],
                    ["Gender", selected.gender],
                    ["Admission date", formatDate(selected.admissionDate)],
                    ["Ailment", selected.ailment],
                    ["Assigned doctor", selected.assignedDoctor]
                ].map(([label, value]) => `<div><span class="detail-label">${label}</span><span class="detail-value">${escapeHtml(value)}</span></div>`).join("");
            }
        });
        elements.deletePatientButton.addEventListener("click", () => {
            const patient = allPatients.find(item => String(item.patientId) === elements.patientSelect.value);
            if (patient) {
                deletePatient(patient.patientId, patient.patientName, async () => {
                    await loadPatients();
                    elements.selectedPatientDetails.classList.add("d-none");
                    elements.deleteNotice.classList.add("d-none");
                    elements.deleteActionArea.classList.add("d-none");
                    showAlert("Patient deleted successfully.", "success");
                });
            }
        });
    }

    if (page === "patients") {
        preparePatientsPage();
        setupPatientTableHeaderIcons();
        document.getElementById("refreshPatients")?.addEventListener("click", async event => {
            const button = event.currentTarget;
            setButtonBusy(button, true);
            try {
                await loadPatients();
                setButtonBusy(button, false, true);
            } catch (error) {
                setButtonBusy(button, false);
                showAlert(error.message);
            }
        });
        elements.tableBody?.addEventListener("click", event => {
            const button = event.target.closest(".delete-button");
            if (!button) {
                return;
            }
            deletePatient(button.dataset.id, button.dataset.name, async () => loadPatients());
        });
        await loadPatients();
    }

    if (page === "reports") {
        setupPatientTableHeaderIcons();
        elements.reportForm.addEventListener("submit", event => runReport(event).catch(error => showAlert(error.message)));
        elements.resetFilters.addEventListener("click", async () => {
            elements.reportForm.reset();
            document.querySelectorAll(".is-invalid").forEach(field => field.classList.remove("is-invalid"));
            document.querySelectorAll(".inline-help").forEach(help => help.textContent = "");
            try {
                const patients = await loadPatients();
                elements.reportStatus.textContent = `Showing ${patients.length} of ${allPatients.length} patients`;
            } catch (error) {
                showAlert(error.message);
            }
        });
        elements.startDate.addEventListener("input", () => clearOtherReportFilters("dates"));
        elements.endDate.addEventListener("input", () => clearOtherReportFilters("dates"));
        elements.ailmentFilter.addEventListener("input", () => clearOtherReportFilters("ailment"));
        elements.doctorFilter.addEventListener("input", () => clearOtherReportFilters("doctor"));
        await loadPatients();
        elements.reportStatus.textContent = `Showing ${allPatients.length} of ${allPatients.length} patients`;
    }

    if (page === "home") {
        const patients = await requestJson(API_URL);
        if (!Array.isArray(patients)) {
            throw new Error("The patient list response was not valid.");
        }
        allPatients = patients;
        addRecentAdmissions();
    }
}

function setupPatientTableHeaderIcons() {
    const headers = document.querySelectorAll(".table thead th");
    headers.forEach(header => {
        const label = header.textContent.trim().toLowerCase();
        const iconName = label.includes("admission") ? "calendar-event"
            : label.includes("ailment") ? "heart-pulse"
            : label.includes("doctor") ? "person-badge"
            : label === "patient" ? "person"
            : "";
        if (iconName) {
            header.innerHTML = `${icon(iconName)} ${header.textContent}`;
        }
    });
}

function clearOtherReportFilters(activeFilter) {
    if (elements.reportStatus) {
        elements.reportStatus.textContent = `Showing ${allPatients.length} patients`;
    }
    if (activeFilter !== "dates") {
        elements.startDate.value = "";
        elements.endDate.value = "";
        document.querySelectorAll("#startDate, #endDate").forEach(field => field.classList.remove("is-invalid"));
        document.querySelectorAll(".inline-help").forEach(help => help.textContent = "");
    }
    if (activeFilter !== "ailment") {
        elements.ailmentFilter.value = "";
    }
    if (activeFilter !== "doctor") {
        elements.doctorFilter.value = "";
    }
}

initialize().catch(error => showAlert(error.message));
