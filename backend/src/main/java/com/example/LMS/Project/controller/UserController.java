package com.example.LMS.Project.controller;

import com.example.LMS.Project.security.AdminOnly;

import org.springframework.web.bind.annotation.RequestAttribute;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.service.UserServices;

@RestController
@RequestMapping("api")
public class UserController {

	@Autowired
	private UserServices userService;

	@PostMapping("/addData")
	@AdminOnly
	public String insertData(@RequestBody User ru) {
		return userService.addUser(ru);
	}

	@GetMapping("/students")
	@AdminOnly
	public List<User> getStudents(@RequestAttribute("user") User user) {

		return userService.getStudents(user.getEmail());
	}
	@PutMapping("/updateUser/{id}")
	@AdminOnly
	public User updateUser(@PathVariable Long id,
	                               @RequestAttribute("user") User user,
	                               @RequestBody User updatedUser) {
	    return userService.updateUser(id, user.getEmail(), updatedUser);
	}

}
