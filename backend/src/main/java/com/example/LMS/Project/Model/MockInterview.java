package com.example.LMS.Project.Model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.example.LMS.Project.enumlms.Department;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "mock_interview")
@Data
public class MockInterview {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne
	@JsonIgnore
	private User student;

	@Enumerated(EnumType.STRING)
	private Department department;

	private String level;
	private String interviewType;
	private int totalQuestions;
	private Double score;

	@Column(columnDefinition = "TEXT")
	private String feedback;

	private String status; // IN_PROGRESS or COMPLETED

	@CreationTimestamp
	private LocalDateTime createdAt;
}
