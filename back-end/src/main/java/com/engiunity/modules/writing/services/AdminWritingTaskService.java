package com.engiunity.modules.writing.services;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.AdminUpdateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
import com.engiunity.modules.writing.entities.WritingTaskDifficulty;
import com.engiunity.modules.writing.entities.WritingTaskSubtype;
import com.engiunity.modules.writing.repositories.WritingTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Service for administrative operations on writing tasks (đề thi).
 */
@Service
@Transactional
@RequiredArgsConstructor
public class AdminWritingTaskService {

    private final WritingTaskRepository writingTaskRepository;
    private final MongoTemplate mongoTemplate;

    @Autowired(required = false)
    private ImageStorageService imageStorageService;

    @Autowired(required = false)
    private StorageProperties storageProperties;

    public WritingTaskResponse createSystemTask(AdminCreateWritingTaskRequest request, User admin) {
        if (request.getTaskType() == TaskType.TASK_1) {
            String illustration = request.getIllustrationImageUrl();
            if (illustration == null || illustration.isBlank()) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Task 1 requires an illustration image.");
            }
        }

        WritingTask task = WritingTask.builder()
                .source(TaskSource.SYSTEM)
                .taskType(request.getTaskType())
                .name(trimOrNull(request.getName()))
                .body(request.getBody().trim())
                .illustrationImageUrl(trimOrNull(request.getIllustrationImageUrl()))
                .topic(request.getTopic().trim())
                .subtopic(trimOrNull(request.getSubtopic()))
                .createdBy(admin.getId())
                .difficulty(request.getDifficulty())
                .taskSubtype(request.getTaskSubtype() != null ? request.getTaskSubtype() : WritingTaskSubtype.UNKNOWN)
                .sourceLabel(trimOrNull(request.getSourceLabel()))
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    public WritingTaskResponse createSystemTaskWithIllustrationFile(
            AdminCreateWritingTaskRequest request,
            MultipartFile illustrationFile,
            User admin) {
        if (request.getTaskType() != TaskType.TASK_1) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Illustration file is only for Task 1.");
        }
        if (imageStorageService == null || storageProperties == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Image storage is not configured.");
        }
        validateIllustrationFile(illustrationFile);

        WritingTask task = WritingTask.builder()
                .source(TaskSource.SYSTEM)
                .taskType(request.getTaskType())
                .name(trimOrNull(request.getName()))
                .body(request.getBody().trim())
                .illustrationImageUrl(null)
                .topic(request.getTopic().trim())
                .subtopic(trimOrNull(request.getSubtopic()))
                .createdBy(admin.getId())
                .difficulty(request.getDifficulty())
                .taskSubtype(request.getTaskSubtype() != null ? request.getTaskSubtype() : WritingTaskSubtype.UNKNOWN)
                .sourceLabel(trimOrNull(request.getSourceLabel()))
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);

        String contentType = illustrationFile.getContentType();
        if (contentType == null || contentType.isBlank()) {
            contentType = "image/jpeg";
        }
        String ext = extensionFromContentType(contentType);
        String objectKey = "writing/illustrations/" + task.getId() + "_task1_1" + ext;
        try {
            byte[] bytes = illustrationFile.getBytes();
            String url = imageStorageService.upload(bytes, contentType, objectKey);
            task.setIllustrationImageUrl(url);
            task.onBeforeUpdate();
            task = writingTaskRepository.save(task);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.SERVER_ERROR, "Failed to upload illustration: " + e.getMessage());
        }
        return WritingTaskResponse.fromEntity(task);
    }

    @Transactional(readOnly = true)
    public Page<WritingTaskResponse> listTasks(Pageable pageable, TaskSource source, TaskType taskType,
            WritingTaskSubtype taskSubtype, WritingTaskDifficulty difficulty,
            String searchBody, String search, boolean includeDeleted) {
        
        List<Criteria> andList = new ArrayList<>();
        if (source != null) andList.add(Criteria.where("source").is(source));
        if (taskType != null) andList.add(Criteria.where("taskType").is(taskType));
        if (taskSubtype != null) andList.add(Criteria.where("taskSubtype").is(taskSubtype));
        if (difficulty != null) andList.add(Criteria.where("difficulty").is(difficulty));
        if (!includeDeleted) {
            andList.add(Criteria.where("deletedAt").is(null));
        }

        if (searchBody != null && !searchBody.isBlank()) {
            Pattern bodyPattern = Pattern.compile(Pattern.quote(searchBody.trim()), Pattern.CASE_INSENSITIVE);
            andList.add(Criteria.where("body").regex(bodyPattern));
        }

        if (search != null && !search.isBlank()) {
            Pattern searchPattern = Pattern.compile(Pattern.quote(search.trim()), Pattern.CASE_INSENSITIVE);
            andList.add(new Criteria().orOperator(
                    Criteria.where("name").regex(searchPattern),
                    Criteria.where("topic").regex(searchPattern),
                    Criteria.where("subtopic").regex(searchPattern)
            ));
        }

        Query query = andList.isEmpty() ? new Query() : new Query(new Criteria().andOperator(andList.toArray(new Criteria[0])));
        long total = mongoTemplate.count(query, WritingTask.class);
        List<WritingTask> list = mongoTemplate.find(query.with(pageable), WritingTask.class);
        return new PageImpl<>(list.stream().map(WritingTaskResponse::fromEntity).toList(), pageable, total);
    }

    @Transactional(readOnly = true)
    public WritingTaskResponse getById(String id) {
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        return WritingTaskResponse.fromEntity(task);
    }

    public WritingTaskResponse updateTask(String id, AdminUpdateWritingTaskRequest request) {
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        boolean hasUpdate = false;
        if (request.getTaskType() != null) {
            if (task.getTaskType() == TaskType.TASK_1 && request.getTaskType() == TaskType.TASK_2) {
                if (task.getIllustrationImageUrl() != null) {
                    cleanupOldImage(task.getIllustrationImageUrl());
                    task.setIllustrationImageUrl(null);
                }
            }
            task.setTaskType(request.getTaskType());
            hasUpdate = true;
        }
        if (request.getName() != null) {
            task.setName(trimOrNull(request.getName()));
            hasUpdate = true;
        }
        if (request.getBody() != null) {
            String b = request.getBody().trim();
            if (b.isEmpty()) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body cannot be empty");
            }
            task.setBody(b);
            hasUpdate = true;
        }
        if (request.getIllustrationImageUrl() != null) {
            String newUrl = trimOrNull(request.getIllustrationImageUrl());
            String oldUrl = task.getIllustrationImageUrl();
            if (oldUrl != null && !oldUrl.equals(newUrl)) {
                cleanupOldImage(oldUrl);
            }
            task.setIllustrationImageUrl(newUrl);
            hasUpdate = true;
        }
        if (request.getTopic() != null) {
            task.setTopic(request.getTopic().trim());
            hasUpdate = true;
        }
        if (request.getSubtopic() != null) {
            task.setSubtopic(trimOrNull(request.getSubtopic()));
            hasUpdate = true;
        }
        if (request.getDifficulty() != null) {
            task.setDifficulty(request.getDifficulty());
            hasUpdate = true;
        }
        if (request.getTaskSubtype() != null) {
            task.setTaskSubtype(request.getTaskSubtype());
            hasUpdate = true;
        }
        if (request.getSourceLabel() != null) {
            task.setSourceLabel(trimOrNull(request.getSourceLabel()));
            hasUpdate = true;
        }
        if (request.getNotes() != null) {
            task.setNotes(trimOrNull(request.getNotes()));
            hasUpdate = true;
        }

        if (hasUpdate) {
            task.onBeforeUpdate();
            task = writingTaskRepository.save(task);
        }
        return WritingTaskResponse.fromEntity(task);
    }

    public void deleteTask(String id, User admin) {
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        
        if (task.getIllustrationImageUrl() != null) {
            cleanupOldImage(task.getIllustrationImageUrl());
            task.setIllustrationImageUrl(null);
        }

        task.setDeletedAt(System.currentTimeMillis());
        task.setDeletedBy(admin.getId());
        writingTaskRepository.save(task);
    }

    public void batchDeleteTasks(List<String> ids, User admin) {
        if (ids == null || ids.isEmpty()) return;

        List<WritingTask> tasks = writingTaskRepository.findAllById(ids);
        long now = System.currentTimeMillis();
        Long adminId = admin.getId();

        tasks.forEach(task -> {
            if (task.getIllustrationImageUrl() != null) {
                cleanupOldImage(task.getIllustrationImageUrl());
                task.setIllustrationImageUrl(null);
            }
            task.setDeletedAt(now);
            task.setDeletedBy(adminId);
        });

        writingTaskRepository.saveAll(tasks);
    }

    private void validateIllustrationFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Illustration file is required.");
        }
        long maxSize = storageProperties.getMaxImageSizeBytes();
        if (file.getSize() > maxSize) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST,
                    "File size exceeds maximum allowed " + (maxSize / 1024 / 1024) + "MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "File content type is required.");
        }
        String[] allowed = storageProperties.getAllowedImageTypes();
        if (allowed != null && allowed.length > 0) {
            boolean allowedType = Arrays.stream(allowed).anyMatch(t -> t.equalsIgnoreCase(contentType));
            if (!allowedType) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST,
                        "File type not allowed. Allowed: " + String.join(", ", allowed));
            }
        }
    }

    private static String extensionFromContentType(String contentType) {
        String base = contentType.toLowerCase().split(";")[0].trim();
        return switch (base) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };
    }

    private void cleanupOldImage(String imageUrl) {
        if (imageStorageService == null || storageProperties == null) return;
        
        String cdnBase = null;
        if (storageProperties.getProvider() == StorageProperties.StorageProvider.BUNNY_CDN) {
            cdnBase = storageProperties.getBunny().getPublicBaseUrl();
        } else if (storageProperties.getProvider() == StorageProperties.StorageProvider.CLOUDFLARE_R2) {
            cdnBase = storageProperties.getCloudflare().getPublicBaseUrl();
        }

        if (cdnBase != null && imageUrl.startsWith(cdnBase)) {
            String objectKey = imageUrl.substring(cdnBase.length());
            if (objectKey.startsWith("/")) {
                objectKey = objectKey.substring(1);
            }
            try {
                imageStorageService.delete(objectKey);
            } catch (Exception e) {
                org.slf4j.LoggerFactory.getLogger(AdminWritingTaskService.class)
                    .warn("Failed to cleanup old image from storage: {}", objectKey, e);
            }
        }
    }

    private static String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
