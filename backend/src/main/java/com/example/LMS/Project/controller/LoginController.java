package com.example.LMS.Project.controller;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.LMS.Project.Model.LoginRequest;
import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.Repo.UserRepository;
import com.example.LMS.Project.enumlms.Department;
import com.example.LMS.Project.enumlms.Role;
import com.example.LMS.Project.security.Passwords;
import com.example.LMS.Project.security.TokenService;

@RestController
@RequestMapping("/api")
public class LoginController {

	public record LoginResponse(Long id, String name, String email, Role role, Department department, String token,
			String mediaToken) {
	}

	private final UserRepository userRepo;
	private final TokenService tokens;

	public LoginController(UserRepository userRepo, TokenService tokens) {
		this.userRepo = userRepo;
		this.tokens = tokens;
	}

	@PostMapping("/login")
	public LoginResponse login(@RequestBody LoginRequest request) {
		User user = userRepo.findByEmail(request.getEmail());
		if (user == null || !Passwords.matches(request.getPassword(), user.getPassword())) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
		}
		if (!Passwords.isHashed(user.getPassword())) {
			user.setPassword(Passwords.hash(request.getPassword()));
			userRepo.save(user);
		}
		return new LoginResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getDepartment(),
				tokens.create(TokenService.API, user.getId()), tokens.create(TokenService.MEDIA, user.getId()));
	}
}
