package com.example.LMS.Project.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.Repo.UserRepository;
import com.example.LMS.Project.enumlms.Department;
import com.example.LMS.Project.enumlms.Role;
import com.example.LMS.Project.security.Passwords;

/** Creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD if that email does not exist. */
@Component
public class AdminBootstrap implements CommandLineRunner {
	private final UserRepository users;
	private final String email;
	private final String password;

	public AdminBootstrap(UserRepository users, @Value("${app.admin.email:}") String email,
			@Value("${app.admin.password:}") String password) {
		this.users = users;
		this.email = email;
		this.password = password;
	}

	@Override
	public void run(String... args) {
		if (email.isBlank() || password.isBlank() || users.findByEmail(email) != null) {
			return;
		}
		User admin = new User();
		admin.setName("Admin");
		admin.setEmail(email);
		admin.setPassword(Passwords.hash(password));
		admin.setRole(Role.ADMIN);
		admin.setDepartment(Department.JAVA);
		users.save(admin);
	}
}
