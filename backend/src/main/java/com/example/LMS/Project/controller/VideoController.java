package com.example.LMS.Project.controller;

import com.example.LMS.Project.enumlms.Role;

import com.example.LMS.Project.security.AdminOnly;

import com.example.LMS.Project.Model.User;
import org.springframework.web.bind.annotation.RequestAttribute;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.LMS.Project.Model.Video;
import com.example.LMS.Project.enumlms.Department;
import com.example.LMS.Project.service.VideoService;

@RestController
@RequestMapping("/api/video")
public class VideoController {

	@Autowired
	private VideoService videoService;

	@PostMapping("/upload")
	@AdminOnly
	public String uploadVideo(@RequestParam("title") String title, @RequestParam("video") MultipartFile file,
			@RequestParam("department") Department department, @RequestAttribute("user") User user) throws IOException {
		return videoService.uploadVideo(title, file, department, user.getEmail());
	}

	@GetMapping("/all")
	@AdminOnly
	public List<Video> getAllVideos() {
		return videoService.getAllVideos();
	}

	@GetMapping("/department/{dept}")
	public List<Video> getVideosByDepartment(@PathVariable Department dept, @RequestAttribute("user") User user) {
		// students always get their own department
		return videoService.getVideosByDepartment(user.getRole() == Role.ADMIN ? dept : user.getDepartment());
	}

	@GetMapping("/play/{fileName}")
	public ResponseEntity<Resource> playVideo(@PathVariable String fileName, @RequestAttribute("user") User user)
			throws Exception {
		return videoService.playVideo(fileName, user);
	}

	@GetMapping("/view/{id}")
	public ResponseEntity<Resource> viewVideo(@PathVariable Long id, @RequestAttribute("user") User user) {
		return videoService.viewVideo(id, user);
	}

	// ✅ FIXED DELETE (IMPORTANT)
	@DeleteMapping("/{id}")
	@AdminOnly
	public String deleteVideo(@PathVariable Long id) {
		return videoService.deleteVideo(id);
	}
}