package com.example.LMS.Project.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.LMS.Project.Model.Question;
import com.example.LMS.Project.Model.Quiz;
import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.Repo.QuestionRepo;
import com.example.LMS.Project.enumlms.Role;
import com.example.LMS.Project.security.AdminOnly;
import com.example.LMS.Project.service.QuizService;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

	public record Score(int correct, int total) {
	}

	@Autowired
	private QuizService service;

	@Autowired
	private QuestionRepo questionRepo;

	@AdminOnly
	@PostMapping
	public Quiz create(@RequestBody Quiz quiz, @RequestAttribute("user") User user) {
		quiz.setId(null);
		return service.createQuiz(quiz, user.getEmail());
	}

	@GetMapping("/student")
	public List<Quiz> getStudent(@RequestAttribute("user") User user) {
		return service.getStudentQuiz(user.getEmail());
	}

	@AdminOnly
	@GetMapping("/all")
	public List<Quiz> getAll() {
		return service.getAllQuiz();
	}

	@AdminOnly
	@PostMapping("/question/{quizId}")
	public Question addQuestion(@PathVariable Long quizId, @RequestBody Question q) {
		if (q.getCorrectAnswer() == null || !q.getCorrectAnswer().trim().matches("(?i)[ABCD]")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correct answer must be A, B, C or D");
		}
		q.setId(null);
		q.setCorrectAnswer(q.getCorrectAnswer().trim().toUpperCase());
		q.setQuiz(service.getQuizById(quizId));
		return questionRepo.save(q);
	}

	@GetMapping("/questions/{quizId}")
	public List<Question> getQuestions(@PathVariable Long quizId, @RequestAttribute("user") User user) {
		checkAccess(quizId, user);
		return questionRepo.findByQuizId(quizId);
	}

	/** Body: { "questionId": "A", ... }. Scored here so answers never reach the browser. */
	@PostMapping("/{id}/submit")
	public Score submit(@PathVariable Long id, @RequestBody Map<Long, String> answers,
			@RequestAttribute("user") User user) {
		checkAccess(id, user);
		List<Question> questions = questionRepo.findByQuizId(id);
		int correct = 0;
		for (Question q : questions) {
			String given = answers.get(q.getId());
			if (given != null && given.equalsIgnoreCase(q.getCorrectAnswer())) {
				correct++;
			}
		}
		return new Score(correct, questions.size());
	}

	@GetMapping("/{id}")
	public Quiz getQuiz(@PathVariable Long id, @RequestAttribute("user") User user) {
		return checkAccess(id, user);
	}

	private Quiz checkAccess(Long quizId, User user) {
		Quiz quiz = service.getQuizById(quizId);
		if (user.getRole() != Role.ADMIN && quiz.getDepartment() != user.getDepartment()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your department");
		}
		return quiz;
	}
}
