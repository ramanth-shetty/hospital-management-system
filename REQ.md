# Hospital Management System — Mini-Project Specification

## 1. Project Overview
The **Hospital Management System** (`/api/v1/patients`) is a full-stack web application designed to manage inpatient and outpatient records (`PatientID`, `PatientName`, `Age`, `Gender`, `AdmissionDate`, `Ailment`, `AssignedDoctor`) and generate reports filtered by admission date window, ailment keyword, and assigned doctor.

---

## 2. General Instructions & Architecture Standards
Every mini-project batch must follow a consistent, full-stack REST architecture so all projects remain auditable, modular, and executable during lab evaluation:

* **Architecture Flow:** 4-Layer Spring Boot Backend (`REST Controller` $\rightarrow$ `Service` $\rightarrow$ `Spring Data JPA Repository` $\rightarrow$ `MySQL Table`) paired with an HTML5 + Bootstrap 5 + Vanilla JavaScript (`fetch()`) frontend.
* **Frontend Stack & Placement:** Build the UI using semantic HTML5, Bootstrap 5 (CSS/JS), and Vanilla JavaScript (`fetch()` API) inside `src/main/resources/static/` (`index.html`, `css/style.css`, `js/app.js`). Avoid unapproved heavy build frameworks unless explicitly approved for a specialized batch.
* **Backend REST API Conventions:** Implement layered Java Spring Boot components (`@RestController`, `@Service`, `@Repository`, and `@Entity`) exchanging JSON payloads with proper HTTP status codes (`200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `404 Not Found`). Use plural resource URIs (`/api/v1/patients`).
* **Database & Persistence:** Persist records in a relational database (MySQL or PostgreSQL) via Spring Data JPA (`JpaRepository`). Never hardcode mock arrays as the final data store.
* **Validation & Error Handling:** Validate required fields, data types, and ranges on both the client form and backend entity/DTO before saving; surface clear error alerts or JSON error messages on failure.
* **Source Control & Documentation:** Maintain a clean Git repository with meaningful commits, a working `application.properties` (or environment-variable-backed configuration), API endpoint documentation, and screenshots of live execution and database/report outputs.

---

## 3. Baseline Specifications Across All Projects

| Specification Area | Baseline Requirement |
| :--- | :--- |
| **Core Entity & Schema** | Primary domain entity (`Patient`) with an auto-generated primary key (`@Id` + `@GeneratedValue`), domain attributes, and appropriate column constraints (`nullable = false`, etc.). |
| **Full CRUD Endpoints** | `GET /api/v1/patients` (list all), `GET /api/v1/patients/{patientId}` (fetch by ID), `POST /api/v1/patients` (create), `PUT /api/v1/patients/{patientId}` (update), and `DELETE /api/v1/patients/{patientId}` (delete). |
| **Query / Filter / Report Endpoint** | Filtered query and report endpoints (`/reports/admissions`, `/reports/ailment`, `/reports/doctor`) reflected in the UI. |
| **Responsive UI Controls** | Responsive Bootstrap layout with a structured data table, create/edit form (or modal), delete confirmation, and filter/search report view triggers. |
| **Non-Functional & Audit Readiness** | Clean separation of concerns across layers, zero console/runtime errors during normal flows, reproducible startup instructions, and verifiable output snapshots. |

---

## 4. Backend Design (4-Layer Spring Boot Architecture)

### Layer 4: Database Layer (MySQL Schema)
* **Table Name:** `Patients`
* **Columns:**
  * `PatientID` (`INT`, `PRIMARY KEY`, `AUTO_INCREMENT`)
  * `PatientName` (`VARCHAR(100)`, `NOT NULL`)
  * `Age` (`INT`, `NOT NULL`)
  * `Gender` (`VARCHAR(10)`, `NOT NULL`)
  * `AdmissionDate` (`DATE`, `NOT NULL`)
  * `Ailment` (`VARCHAR(255)`, `NOT NULL`)
  * `AssignedDoctor` (`VARCHAR(100)`, `NOT NULL`)

### Layer 3: Persistence Layer (Spring Data JPA)
* **Entity:** `@Entity Patient` mapping the `Patients` table with Bean Validation annotations.
* **Repository:** `PatientRepository extends JpaRepository<Patient, Integer>`
* **Custom Query Signatures:**
  ```java
  List<Patient> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);
  List<Patient> findByAilmentContainingIgnoreCase(String ailment);
  List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);
  ```

### Layer 2: Business Logic Layer (Service Architecture)
* **Service Interface & Implementation:** `PatientService` / `PatientServiceImpl` managing patient flow, CRUD operations, filtering logic, and doctor assignments.
* **Validations:**
  * `Age` must be within range: $0 \le \text{Age} \le 120$.
  * Non-empty/non-blank `PatientName`, `Gender`, `AdmissionDate`, `Ailment`, and `AssignedDoctor`.
* **Calculations / Aggregations:** Supports patient count grouping by doctor or medical department.

### Layer 1: Presentation Layer (REST API Endpoints Specification)
* **Controller:** `PatientController` (`@RestController`, `@RequestMapping("/api/v1/patients")`)

| Operation | HTTP Method | Path | Input Payload / Query | Output Body | HTTP Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PatientAdd** | `POST` | `/api/v1/patients` | Body: `PatientDTO` | `PatientDTO` | `201 Created` |
| **PatientDisplay** | `GET` | `/api/v1/patients` | None | `List<PatientDTO>` | `200 OK` |
| **PatientGetById** | `GET` | `/api/v1/patients/{patientId}` | Path: `patientId` | `PatientDTO` | `200 OK` |
| **PatientUpdate** | `PUT` | `/api/v1/patients/{patientId}` | Path: `patientId`, Body: `PatientDTO` | `PatientDTO` | `200 OK` |
| **PatientDelete** | `DELETE` | `/api/v1/patients/{patientId}` | Path: `patientId` | `Void` | `204 No Content` |
| **Rep: Dates** | `GET` | `/api/v1/patients/reports/admissions` | Query: `start`, `end` | `List<PatientDTO>` | `200 OK` |
| **Rep: Ailment** | `GET` | `/api/v1/patients/reports/ailment` | Query: `ailment` | `List<PatientDTO>` | `200 OK` |
| **Rep: Doctor** | `GET` | `/api/v1/patients/reports/doctor` | Query: `doctor` | `List<PatientDTO>` | `200 OK` |

---

## 5. Frontend Design (HTML5 + Bootstrap 5 + Vanilla JS)

Hosted inside `src/main/resources/static/` (`index.html`, `css/style.css`, `js/app.js`):

* **Create / Edit Form (or Modal):**
  * `patientName`: Text input (`required`)
  * `age`: Number input (`min="0"`, `max="120"`, `required`)
  * `gender`: Dropdown or radio buttons (`Male`, `Female`, `Other`)
  * `admissionDate`: Date picker (`<input type="date">`, `required`)
  * `ailment`: Text input (`required`)
  * `assignedDoctor`: Text input (`required`)
* **Data Table & Actions:**
  * Displays persisted patient rows (`PatientID`, `PatientName`, `Age`, `Gender`, `AdmissionDate`, `Ailment`, `AssignedDoctor`).
  * Includes **Edit** (`PUT /api/v1/patients/{patientId}`) and **Delete** (`DELETE /api/v1/patients/{patientId}` with confirmation prompt) buttons for each record.
* **Filter & Report Toolbar Controls:**
  * **Admission Date Window Report:** Start date & End date inputs triggering `GET /api/v1/patients/reports/admissions?start=&end=`
  * **Ailment Search Report:** Keyword input triggering `GET /api/v1/patients/reports/ailment?ailment=`
  * **Assigned Doctor Report:** Doctor name input triggering `GET /api/v1/patients/reports/doctor?doctor=`
  * **Reset / Show All:** Button to reload full patient list (`GET /api/v1/patients`).

---

## 6. Frontend $\leftrightarrow$ Backend Integration Checklist

* **DTO JSON Keys:** Keep JSON property names in `js/app.js` strictly aligned with your `PatientDTO` / `Patient` entity fields (e.g., `patientId`, `patientName`, `age`, `gender`, `admissionDate`, `ailment`, `assignedDoctor`).
* **Handling `204 No Content` on Delete:** When executing `DELETE /api/v1/patients/{patientId}`, check `response.ok` (or `response.status === 204`) rather than calling `response.json()` on an empty response body.
* **Clean Query Parameter Encoding:** Build report URLs using `new URLSearchParams({ ... })` in JavaScript so values like dates, spaces in doctor names, or ailment keywords encode properly for `@RequestParam` on `PatientController`.
* **HTTP CRUD Mapping:**
  * **C**reate $\rightarrow$ `POST`
  * **R**ead $\rightarrow$ `GET`
  * **U**pdate $\rightarrow$ `PUT`
  * **D**elete $\rightarrow$ `DELETE`