package com.example.LMS.Project.Repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.LMS.Project.Model.MockInterview;

public interface MockInterviewRepo extends JpaRepository<MockInterview, Long> {
	List<MockInterview> findByStudentIdOrderByIdDesc(Long studentId);
}
