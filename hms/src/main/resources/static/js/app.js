const API_URL = "/api/v1/patients";
const patientModal = new bootstrap.Modal(document.getElementById("patientModal"));

const elements = {
    alertArea: document.getElementById("alertArea"),
    tableBody: document.getElementById("patientTableBody"),
    emptyState: document.getElementById("emptyState"),
    form: document.getElementById("patientForm"),
    modalTitle: document.getElementById("patientModalLabel"),
    patientId: document.getElementById("patientId"),
    patientName: document.getElementById("patientName"),
    age: document.getElementById("age"),
    gender: document.getElementById("gender"),
    admissionDate: document.getElementById("admissionDate"),
    ailment: document.getElementById("ailment"),
    assignedDoctor: document.getElementById("assignedDoctor"),
    reportForm: document.getElementById("reportForm"),
    resetFilters: document.getElementById("resetFilters")
};

function showAlert(message, type = "danger") {
    elements.alertArea.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
        ${escapeHtml(message)}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>`;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[character]));
}

async function getErrorMessage(response) {
    try {
        const error = await response.json();
        return error.message || "The request could not be completed.";
    } catch (error) {
        return `Request failed with status ${response.status}.`;
    }
}

async function loadPatients(url = API_URL) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }
    renderPatients(await response.json());
    elements.alertArea.innerHTML = "";
}

function renderPatients(patients) {
    elements.tableBody.innerHTML = patients.map(patient => `
        <tr>
            <td>${escapeHtml(patient.patientId)}</td>
            <td>${escapeHtml(patient.patientName)}</td>
            <td>${escapeHtml(patient.age)}</td>
            <td>${escapeHtml(patient.gender)}</td>
            <td>${escapeHtml(patient.admissionDate)}</td>
            <td>${escapeHtml(patient.ailment)}</td>
            <td>${escapeHtml(patient.assignedDoctor)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1 edit-button" data-id="${patient.patientId}">Edit</button>
                <button class="btn btn-sm btn-outline-danger delete-button" data-id="${patient.patientId}">Delete</button>
            </td>
        </tr>`).join("");
    elements.emptyState.classList.toggle("d-none", patients.length !== 0);
}

function resetForm() {
    elements.form.reset();
    elements.patientId.value = "";
    elements.modalTitle.textContent = "Add Patient";
}

function populateForm(patient) {
    elements.patientId.value = patient.patientId;
    elements.patientName.value = patient.patientName;
    elements.age.value = patient.age;
    elements.gender.value = patient.gender;
    elements.admissionDate.value = patient.admissionDate;
    elements.ailment.value = patient.ailment;
    elements.assignedDoctor.value = patient.assignedDoctor;
    elements.modalTitle.textContent = "Edit Patient";
    patientModal.show();
}

async function savePatient(event) {
    event.preventDefault();
    if (!elements.form.reportValidity()) {
        return;
    }
    const id = elements.patientId.value;
    const patient = {
        patientName: elements.patientName.value.trim(),
        age: Number(elements.age.value),
        gender: elements.gender.value,
        admissionDate: elements.admissionDate.value,
        ailment: elements.ailment.value.trim(),
        assignedDoctor: elements.assignedDoctor.value.trim()
    };
    const response = await fetch(id ? `${API_URL}/${id}` : API_URL, {
        method: id ? "PUT" : "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(patient)
    });
    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }
    patientModal.hide();
    await loadPatients();
    showAlert(id ? "Patient updated successfully." : "Patient added successfully.", "success");
}

async function deletePatient(id) {
    if (!window.confirm("Are you sure you want to delete this patient?")) {
        return;
    }
    const response = await fetch(`${API_URL}/${id}`, {method: "DELETE"});
    if (!response.ok) {
        throw new Error(await getErrorMessage(response));
    }
    await loadPatients();
    showAlert("Patient deleted successfully.", "success");
}

async function runReport(event) {
    event.preventDefault();
    const startInput = document.getElementById("startDate");
    const endInput = document.getElementById("endDate");
    const start = startInput.value;
    const end = endInput.value;
    const ailment = document.getElementById("ailmentFilter").value.trim();
    const doctor = document.getElementById("doctorFilter").value.trim();
    let url = API_URL;

    if (start || end) {
        if (!start || !end) {
            showAlert("Please provide both admission start and end dates.");
            return;
        }
        if (start > end) {
            showAlert("Admission start date must be earlier than or equal to the end date.");
            endInput.focus();
            return;
        }
        url = `${API_URL}/reports/admissions?${new URLSearchParams({start, end})}`;
    } else if (ailment) {
        url = `${API_URL}/reports/ailment?${new URLSearchParams({ailment})}`;
    } else if (doctor) {
        url = `${API_URL}/reports/doctor?${new URLSearchParams({doctor})}`;
    }
    await loadPatients(url);
}

document.getElementById("addPatientButton").addEventListener("click", resetForm);
elements.form.addEventListener("submit", event => savePatient(event).catch(error => showAlert(error.message)));
elements.reportForm.addEventListener("submit", event => runReport(event).catch(error => showAlert(error.message)));
elements.resetFilters.addEventListener("click", async () => {
    elements.reportForm.reset();
    try {
        await loadPatients();
    } catch (error) {
        showAlert(error.message);
    }
});
elements.tableBody.addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }
    try {
        const id = button.dataset.id;
        if (button.classList.contains("edit-button")) {
            const response = await fetch(`${API_URL}/${id}`);
            if (!response.ok) {
                throw new Error(await getErrorMessage(response));
            }
            populateForm(await response.json());
        } else if (button.classList.contains("delete-button")) {
            await deletePatient(id);
        }
    } catch (error) {
        showAlert(error.message);
    }
});

loadPatients().catch(error => showAlert(error.message));
