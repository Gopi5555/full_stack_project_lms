package com.example.LMS.Project.service;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Component
public class FileStorage {
	private final Path root;

	public FileStorage(@Value("${app.upload-dir}") String dir) throws IOException {
		this.root = Paths.get(dir).toAbsolutePath().normalize();
		Files.createDirectories(root);
	}

	/** Saves under a safe, unique name and returns that name. */
	public String save(MultipartFile file) throws IOException {
		if (file.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
		}
		String name = UUID.randomUUID() + "_" + baseName(file.getOriginalFilename()).replaceAll("[^A-Za-z0-9._ -]", "_");
		try (InputStream in = file.getInputStream()) {
			Files.copy(in, root.resolve(name));
		}
		return name;
	}

	/** Only the file name is used, so old absolute (Windows) paths in the database still work. */
	public Path resolve(String storedPath) {
		String name = baseName(storedPath);
		if (name.isBlank() || name.equals(".") || name.equals("..")) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
		}
		return root.resolve(name);
	}

	private static String baseName(String path) {
		if (path == null) {
			return "file";
		}
		return path.substring(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1);
	}
}
