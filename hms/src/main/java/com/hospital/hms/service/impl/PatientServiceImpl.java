package com.hospital.hms.service.impl;

import com.hospital.hms.dto.PatientDTO;
import com.hospital.hms.entity.Patient;
import com.hospital.hms.exception.PatientNotFoundException;
import com.hospital.hms.repository.PatientRepository;
import com.hospital.hms.service.PatientService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository patientRepository;

    public PatientServiceImpl(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @Override
    public PatientDTO createPatient(PatientDTO patientDTO) {
        validatePatient(patientDTO);
        return toDto(patientRepository.save(toEntity(patientDTO)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return patientRepository.findAll().stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer patientId) {
        return toDto(findPatient(patientId));
    }

    @Override
    public PatientDTO updatePatient(Integer patientId, PatientDTO patientDTO) {
        validatePatient(patientDTO);
        Patient patient = findPatient(patientId);
        patient.setPatientName(patientDTO.getPatientName().trim());
        patient.setAge(patientDTO.getAge());
        patient.setGender(patientDTO.getGender().trim());
        patient.setAdmissionDate(patientDTO.getAdmissionDate());
        patient.setAilment(patientDTO.getAilment().trim());
        patient.setAssignedDoctor(patientDTO.getAssignedDoctor().trim());
        return toDto(patientRepository.save(patient));
    }

    @Override
    public void deletePatient(Integer patientId) {
        Patient patient = findPatient(patientId);
        patientRepository.delete(patient);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null || startDate.isAfter(endDate)) {
            throw new IllegalArgumentException("Start date and end date are required, and start must not be after end");
        }
        return patientRepository.findByAdmissionDateBetween(startDate, endDate).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> findByAilment(String ailment) {
        validateQuery(ailment, "Ailment");
        return patientRepository.findByAilmentContainingIgnoreCase(ailment.trim()).stream()
                .map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> findByDoctor(String doctor) {
        validateQuery(doctor, "Doctor");
        return patientRepository.findByAssignedDoctorIgnoreCase(doctor.trim()).stream()
                .map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountByDoctor() {
        return patientRepository.findAll().stream()
                .collect(Collectors.groupingBy(Patient::getAssignedDoctor, Collectors.counting()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountByDepartment() {
        // The schema has no department column, so ailment is the available clinical grouping.
        return patientRepository.findAll().stream()
                .collect(Collectors.groupingBy(Patient::getAilment, Collectors.counting()));
    }

    private Patient findPatient(Integer patientId) {
        return patientRepository.findById(patientId).orElseThrow(() -> new PatientNotFoundException(patientId));
    }

    private void validatePatient(PatientDTO patientDTO) {
        if (patientDTO == null) {
            throw new IllegalArgumentException("Patient data is required");
        }
        validateQuery(patientDTO.getPatientName(), "Patient name");
        validateQuery(patientDTO.getGender(), "Gender");
        validateQuery(patientDTO.getAilment(), "Ailment");
        validateQuery(patientDTO.getAssignedDoctor(), "Assigned doctor");
        if (patientDTO.getAge() == null || patientDTO.getAge() < 0 || patientDTO.getAge() > 120) {
            throw new IllegalArgumentException("Age must be between 0 and 120");
        }
        if (patientDTO.getAdmissionDate() == null) {
            throw new IllegalArgumentException("Admission date is required");
        }
    }

    private void validateQuery(String value, String fieldName) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(fieldName + " is required");
        }
    }

    private Patient toEntity(PatientDTO dto) {
        return new Patient(null, dto.getPatientName().trim(), dto.getAge(), dto.getGender().trim(),
                dto.getAdmissionDate(), dto.getAilment().trim(), dto.getAssignedDoctor().trim());
    }

    private PatientDTO toDto(Patient patient) {
        return new PatientDTO(patient.getPatientId(), patient.getPatientName(), patient.getAge(),
                patient.getGender(), patient.getAdmissionDate(), patient.getAilment(), patient.getAssignedDoctor());
    }
}
