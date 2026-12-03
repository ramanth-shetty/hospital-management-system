Here are the General Instructions and General Specifications for all mini-project 

batches developing a HTML + Bootstrap + Vanilla JavaScript frontend paired with a 

Java Spring Boot REST API backend and relational database, complete with 

Employee add/report snapshots.

Every batch must follow a consistent, full-stack REST architecture so all projects 

remain auditable, modular, and executable during lab evaluation:

• Frontend Stack \& Placement: Build the UI using semantic HTML5, Bootstrap 5

(CSS/JS), and Vanilla JavaScript (fetch() API) inside src/main/resources/static/

(index.html, css/style.css, js/app.js). Avoid unapproved heavy build frameworks unless

explicitly approved for a specialized batch.

• Backend REST API Conventions: Implement layered Java Spring Boot components 

(@RestController, @Service, @Repository, and @Entity) exchanging JSON payloads 

with proper HTTP status codes (200 OK, 201 Created, 400 Bad Request, 404 Not 

Found). Use plural resource URIs such as /api/<resource> (for example, 

/api/employees).

• Database \& Persistence: Persist records in a relational database (MySQL or 

PostgreSQL) via Spring Data JPA (JpaRepository). Never hardcode mock arrays as the 

final data store.

• Validation \& Error Handling: Validate required fields, data types, and ranges on 

both the client form and backend entity/DTO before saving; surface clear error alerts 

or JSON error messages on failure.

• Source Control \& Documentation: Maintain a clean Git repository with meaningful 

commits, a working application.properties (or environment-variable-backed 

configuration), API endpoint documentation, and screenshots of live execution and 

database/report outputs.

5\. Hospital Management System (/api/v1/patients)

• What the Project Does: Manages inpatient/outpatient records (PatientID, 

PatientName, Age, Gender, AdmissionDate, Ailment, AssignedDoctor) and 

generates reports by admission date window, ailment keyword, and assigned 

doctor.

• Frontend Design (HTML + Bootstrap + JS):

• Form / Modal: Inputs for patientName, age (0–120), gender, 

admissionDate, ailment, and assignedDoctor.

• Table \& Report Controls: Displays patient rows with Edit and Delete

actions, plus filter/report controls for Admission Dates (?start=\&end=), 

Ailment (?ailment=), and Doctor (?doctor=).

• Backend Design (Spring Boot):

• Controller (PatientController): Exposes /api/v1/patients CRUD and 

/api/v1/patients/reports/{admissions|ailment|doctor}.

• Service \& JPA (PatientService, PatientRepository): Validates 0 <= Age 

<= 120 and non-empty Ailment and AssignedDoctor, supports 

doctor/department grouping metrics, and uses 

findByAdmissionDateBetween, findByAilmentContainingIgnoreCase, and

findByAssignedDoctorIgnoreCase.



5\. Hospital Management System REST API

Layer 4: Database Layer (MySQL Schema)

• Table: Patients

• Columns:

• PatientID (INT, PRIMARY KEY, AUTO\_INCREMENT)

• PatientName (VARCHAR(100), NOT NULL)

• Age (INT, NOT NULL)

• Gender (VARCHAR(10), NOT NULL)

• AdmissionDate (DATE, NOT NULL)

• Ailment (VARCHAR(255), NOT NULL)

• AssignedDoctor (VARCHAR(100), NOT NULL)

Layer 3: Persistence Layer (Spring Data JPA)

• Entity: @Entity Patient mapping Patients table

• Repository: PatientRepository extends JpaRepository<Patient, Integer>

• Custom Query Signatures:

• findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate)

• findByAilmentContainingIgnoreCase(String ailment)

• findByAssignedDoctorIgnoreCase(String doctorName)

Layer 2: Business Logic Layer (Service Architecture)

• Validations: Age between 0 and 120, non-empty ailment and doctor assignments.

• Calculations: Patient count grouping by doctor or medical department.

• Service Interface \& Implementation: PatientService managing patient flow and 

doctor assignments.

Layer 1: Presentation Layer (REST API Endpoints Specification)

&#x20;  

|Operation|HTTP|Path|Input Payload /<br />Query| Output Body|Status|
|-|-|-|-|-|-|
|PatientAdd|POST|/api/v1/patients|Body: PatientDTO|PatientDTO|201|
|PatientDisplay|GET|/api/v1/patients|None|List<PatientDTO>|200|
|PatientGetById|GET|/api/v1/patients/{patientId}|Path: patientId|PatientDTO|200|
|PatientUpdate|PUT|/api/v1/patients/{patientId}|Path: patientId, Body: DTO |PatientDTO|200|
|PatientDelete|DELETE|/api/v1/patients/{patientId}|Path: patientId|Void|204|
|Rep: Dates|GET|/api/v1/patients/reports/admissions|Query: start, end|List<PatientDTO>|200|
|Rep: Ailment |GET|/api/v1/patients/reports/ailment|Query: ailment|List<PatientDTO>|200|
|Rep: Doctor|GET|/api/v1/patients/reports/doctor|Query: doctor |List<PatientDTO>|200|











