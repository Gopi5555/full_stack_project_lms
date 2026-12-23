package com.example.LMS.Project.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.LMS.Project.security.AdminOnly;

import com.example.LMS.Project.Model.User;
import org.springframework.web.bind.annotation.RequestAttribute;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.LMS.Project.Model.Assignment;
import com.example.LMS.Project.Model.Submission;
import com.example.LMS.Project.Repo.SubmissionRepository;
import com.example.LMS.Project.service.AssignmentServices;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

	@Autowired
	private AssignmentServices service;
	@Autowired
	private SubmissionRepository submissionRepo;

	// ✅ CREATE
	@PostMapping
	@AdminOnly
	public Assignment create(@RequestBody Assignment a, @RequestAttribute("user") User user) {
		return service.createAssignment(a, user.getEmail());
	}

	// ✅ STUDENT VIEW
	@GetMapping("/student")
	public List<Assignment> getForStudent(@RequestAttribute("user") User user) {
		return service.getAssignmentsForStudent(user.getEmail());
	}

	// ✅ ADMIN VIEW
	@GetMapping("/all")
	@AdminOnly
	public List<Assignment> getAll() {
		return service.getAllAssignments();
	}

	// ✅ UPDATE
	@PutMapping("/{id}")
	@AdminOnly
	public Assignment update(@PathVariable Long id, @RequestBody Assignment a, @RequestAttribute("user") User user) {
		return service.updateAssignment(id, a, user.getEmail());
	}

	// ✅ DELETE
	@DeleteMapping("/{id}")
	@AdminOnly
	public String delete(@PathVariable Long id, @RequestAttribute("user") User user) {
		service.deleteAssignment(id, user.getEmail());
		return "Deleted Successfully";
	}

	// ✅ SUBMIT
	@PostMapping("/submit")
	public Submission submit(@RequestBody Submission s, @RequestAttribute("user") User user) {
		if (s.getFileUrl() == null || !s.getFileUrl().matches("(?i)https?://.+")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid http(s) link");
		}
		s.setId(null);
		s.setStudentName(user.getName());
		return submissionRepo.save(s);
	}
}