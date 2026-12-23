package com.example.LMS.Project.Repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.LMS.Project.Model.MockInterviewQuestion;

public interface MockInterviewQuestionRepo extends JpaRepository<MockInterviewQuestion, Long> {
	List<MockInterviewQuestion> findByInterviewIdOrderByIdAsc(Long interviewId);
}
