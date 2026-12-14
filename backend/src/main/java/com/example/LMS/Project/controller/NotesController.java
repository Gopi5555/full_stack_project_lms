package com.example.LMS.Project.controller;

import com.example.LMS.Project.service.FileStorage;
import com.example.LMS.Project.enumlms.Role;
import java.nio.charset.StandardCharsets;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.web.server.ResponseStatusException;

import com.example.LMS.Project.security.AdminOnly;

import com.example.LMS.Project.Model.User;
import org.springframework.web.bind.annotation.RequestAttribute;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.LMS.Project.Model.Notes;
import com.example.LMS.Project.service.NotesService;

@RestController
@RequestMapping("/api/notes")
public class NotesController {

	@Autowired
	private NotesService service;

	@Autowired
	private FileStorage storage;

	// ✅ Upload Notes (ADMIN only)
	@PostMapping("/upload")
	@AdminOnly
	public ResponseEntity<?> uploadNotes(@RequestParam("file") MultipartFile file,
			@RequestParam("description") String description, @RequestAttribute("user") User user
	) {
		try {
			Notes saved = service.uploadNotes(file, description, user.getEmail());
			return ResponseEntity.ok(saved);
		} catch (Exception e) {
			return ResponseEntity.badRequest().body(e.getMessage());
		}
	}

	// ✅ ADMIN → all notes
	@GetMapping("/all")
	@AdminOnly
	public List<Notes> getAll() {
		return service.getAllNotes();
	}

	// ✅ STUDENT → department wise notes
	@GetMapping("/department/{email}")
	public List<Notes> getByDepartment(@RequestAttribute("user") User user) {
		return service.getNotesForStudent(user.getEmail());
	}

	// ✅ VIEW FILE
	@GetMapping("/view/{id}")
	public ResponseEntity<Resource> viewFile(@PathVariable Long id, @RequestAttribute("user") User user)
			throws IOException {
		return send(id, user, true);
	}

	@GetMapping("/download/{id}")
	public ResponseEntity<Resource> downloadFile(@PathVariable Long id, @RequestAttribute("user") User user)
			throws IOException {
		return send(id, user, false);
	}

	private ResponseEntity<Resource> send(Long id, User user, boolean inline) throws IOException {
		Notes note = service.getById(id);
		if (user.getRole() != Role.ADMIN && note.getDepartment() != user.getDepartment()) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your department");
		}
		Path path = storage.resolve(note.getFilePath());
		if (!Files.exists(path)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
		}
		MediaType type = MediaTypeFactory.getMediaType(path.getFileName().toString())
				.orElse(MediaType.APPLICATION_OCTET_STREAM);
		// only PDFs and images open in the browser; anything else downloads
		boolean safe = type.equals(MediaType.APPLICATION_PDF) || type.equals(MediaType.IMAGE_PNG)
				|| type.equals(MediaType.IMAGE_JPEG);
		ContentDisposition disposition = ContentDisposition.builder(inline && safe ? "inline" : "attachment")
				.filename(note.getFileName(), StandardCharsets.UTF_8).build();
		return ResponseEntity.ok().header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
				.header("X-Content-Type-Options", "nosniff").contentType(type).body(new FileSystemResource(path));
	}

	@DeleteMapping("/{id}")
	@AdminOnly
	public ResponseEntity<?> deleteNote(@PathVariable Long id, @RequestAttribute("user") User user) {
		service.deleteById(id, user.getEmail());
		return ResponseEntity.ok("Deleted Successfully");
	}
}