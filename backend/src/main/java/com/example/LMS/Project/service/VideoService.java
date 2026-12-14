package com.example.LMS.Project.service;

import com.example.LMS.Project.enumlms.Role;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.web.server.ResponseStatusException;

import java.io.File;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.LMS.Project.Model.User;
import com.example.LMS.Project.Model.Video;
import com.example.LMS.Project.Repo.UserRepository;
import com.example.LMS.Project.Repo.VideoRepo;
import com.example.LMS.Project.enumlms.Department;
import com.example.LMS.Project.interfaces.VideoInterface;

@Service
public class VideoService implements VideoInterface {
	@Autowired
	private VideoRepo videoRepo;

	@Autowired
	private FileStorage storage;

	@Autowired
	private UserRepository userRepo;

	@Override
	public String uploadVideo(String title, MultipartFile file, Department department, String email)
			throws IOException {

		User user = userRepo.findByEmail(email);

		if (user == null || user.getRole().name().equals("STUDENT")) {
			throw new RuntimeException("Only Admin can upload videos");
		}

		String fileName = storage.save(file);

		Video video = new Video();
		video.setTitle(title);
		video.setFileName(fileName);
		video.setFilePath(fileName);
		video.setUploadDate(LocalDateTime.now());
		video.setDepartment(department);
		video.setUploadedBy(user);

		videoRepo.save(video);

		return "Video uploaded successfully";
	}

	@Override
	public List<Video> getAllVideos() {
		return videoRepo.findAll();
	}

	@Override
	public List<Video> getVideosByDepartment(Department dept) {
		return videoRepo.findByDepartment(dept);
	}

	@Override
	public ResponseEntity<Resource> playVideo(String fileName, User user) throws Exception {
		return stream(videoRepo.findFirstByFileName(fileName), user);
	}

	@Override
	public ResponseEntity<Resource> viewVideo(Long id, User user) {
		return stream(videoRepo.findById(id).orElse(null), user);
	}

	// Spring handles Range requests for Resource bodies, so seeking works
	private ResponseEntity<Resource> stream(Video video, User user) {
		if (video == null) {
			return ResponseEntity.notFound().build();
		}
		if (user.getRole() != Role.ADMIN && video.getDepartment() != user.getDepartment()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your department");
		}
		Path path = storage.resolve(video.getFilePath());
		if (!Files.exists(path)) {
			return ResponseEntity.notFound().build();
		}
		MediaType type = MediaTypeFactory.getMediaType(path.getFileName().toString())
				.orElse(MediaType.APPLICATION_OCTET_STREAM);
		return ResponseEntity.ok().contentType(type).body(new FileSystemResource(path));
	}

	@Override
	public String deleteVideo(Long id) {

		Video video = videoRepo.findById(id).orElseThrow(() -> new RuntimeException("Video not found"));

		// delete file
		File file = storage.resolve(video.getFilePath()).toFile();
		if (file.exists()) {
			file.delete();
		}

		videoRepo.delete(video);

		return "Video deleted successfully";
	}

}
