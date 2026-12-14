package com.example.LMS.Project.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.example.LMS.Project.security.AuthInterceptor;

@Configuration
public class WebConfig implements WebMvcConfigurer {
	private final AuthInterceptor auth;
	private final String[] origins;

	public WebConfig(AuthInterceptor auth, @Value("${app.cors-origins}") String[] origins) {
		this.auth = auth;
		this.origins = origins;
	}

	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/**").allowedOrigins(origins).allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
	}

	@Override
	public void addInterceptors(InterceptorRegistry registry) {
		registry.addInterceptor(auth).addPathPatterns("/api/**");
	}
}
