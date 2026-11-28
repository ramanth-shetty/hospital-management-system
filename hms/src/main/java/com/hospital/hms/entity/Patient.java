package com.hospital.hms.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Entity
@Table(name = "Patients")
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PatientID")
    private Integer patientId;

    @NotBlank
    @Size(max = 100)
    @Column(name = "PatientName", nullable = false, length = 100)
    private String patientName;

    @NotNull
    @Min(0)
    @Max(120)
    @Column(name = "Age", nullable = false)
    private Integer age;

    @NotBlank
    @Size(max = 10)
    @Column(name = "Gender", nullable = false, length = 10)
    private String gender;

    @NotNull
    @Column(name = "AdmissionDate", nullable = false)
    private LocalDate admissionDate;

    @NotBlank
    @Size(max = 255)
    @Column(name = "Ailment", nullable = false)
    private String ailment;

    @NotBlank
    @Size(max = 100)
    @Column(name = "AssignedDoctor", nullable = false, length = 100)
    private String assignedDoctor;

    public Patient() {
    }

    public Patient(Integer patientId, String patientName, Integer age, String gender,
                   LocalDate admissionDate, String ailment, String assignedDoctor) {
        this.patientId = patientId;
        this.patientName = patientName;
        this.age = age;
        this.gender = gender;
        this.admissionDate = admissionDate;
        this.ailment = ailment;
        this.assignedDoctor = assignedDoctor;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public LocalDate getAdmissionDate() {
        return admissionDate;
    }

    public void setAdmissionDate(LocalDate admissionDate) {
        this.admissionDate = admissionDate;
    }

    public String getAilment() {
        return ailment;
    }

    public void setAilment(String ailment) {
        this.ailment = ailment;
    }

    public String getAssignedDoctor() {
        return assignedDoctor;
    }

    public void setAssignedDoctor(String assignedDoctor) {
        this.assignedDoctor = assignedDoctor;
    }
}
