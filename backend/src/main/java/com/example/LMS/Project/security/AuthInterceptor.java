package com.example.LMS.Project.security;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;

import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.Repo.UserRepository;
import com.example.LMS.Project.enumlms.Role;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthInterceptor implements HandlerInterceptor {
	private final TokenService tokens;
	private final UserRepository users;

	public AuthInterceptor(TokenService tokens, UserRepository users) {
		this.tokens = tokens;
		this.users = users;
	}

	@Override
	public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
		String method = request.getMethod();
		String path = request.getRequestURI().substring(request.getContextPath().length());

		// public: CORS preflight, login, and the course list shown on the website
		if ("OPTIONS".equals(method) || ("POST".equals(method) && path.equals("/api/login"))
				|| ("GET".equals(method) && path.matches("/api/courses(/\\d+)?"))) {
			return true;
		}

		Long userId = null;
		String header = request.getHeader("Authorization");
		if (header != null && header.startsWith("Bearer ")) {
			userId = tokens.verify(TokenService.API, header.substring(7));
		} else if ("GET".equals(method) && path.matches("/api/(video/(play|view)|notes/(view|download))/[^/]+")) {
			userId = tokens.verify(TokenService.MEDIA, request.getParameter("token"));
		}

		User user = userId == null ? null : users.findById(userId).orElse(null);
		if (user == null) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in");
		}
		if (handler instanceof HandlerMethod hm && hm.hasMethodAnnotation(AdminOnly.class)
				&& user.getRole() != Role.ADMIN) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admins only");
		}
		request.setAttribute("user", user);
		return true;
	}
}
