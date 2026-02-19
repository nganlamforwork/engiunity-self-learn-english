package com.engiunity.modules.writing;

import com.engiunity.exceptions.BusinessException;
import com.engiunity.exceptions.ErrorCode;
import com.engiunity.exceptions.ForbiddenException;
import com.engiunity.exceptions.ResourceNotFoundException;
import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.writing.dtos.AdminCreateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.AdminUpdateWritingTaskRequest;
import com.engiunity.modules.writing.dtos.WritingTaskResponse;
import com.engiunity.modules.writing.entities.TaskSource;
import com.engiunity.modules.writing.entities.TaskType;
import com.engiunity.modules.writing.entities.WritingTask;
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
 * Service for writing exam tasks (đề thi). Admin operations (SYSTEM tasks) and future user/AI operations.
 */
@Service
@Transactional
@RequiredArgsConstructor
public class WritingTaskService {

    private final WritingTaskRepository writingTaskRepository;
    private final MongoTemplate mongoTemplate;

    @Autowired(required = false)
    private ImageStorageService imageStorageService;

    @Autowired(required = false)
    private StorageProperties storageProperties;

    private static final int NAME_MAX_LENGTH = 200;
    private static final int BODY_MAX_LENGTH = 10_000;
    private static final int TOPIC_MAX_LENGTH = 100;

    // ---------- Admin: SYSTEM tasks ----------

    /**
     * Create a SYSTEM task (admin/superadmin only). ownerId is null.
     */
    public WritingTaskResponse createSystemTask(AdminCreateWritingTaskRequest request, User admin) {
        validateAdmin(admin);
        validateCreateBody(request.getBody(), request.getTopic(), null, TaskSource.SYSTEM);

        if (request.getName() != null && request.getName().trim().length() > NAME_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Name must be at most " + NAME_MAX_LENGTH + " characters");
        }
        if (request.getBody().length() > BODY_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body must be at most " + BODY_MAX_LENGTH + " characters");
        }
        if (request.getTopic().length() > TOPIC_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic must be at most " + TOPIC_MAX_LENGTH + " characters");
        }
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
                .ownerId(null)
                .difficulty(request.getDifficulty())
                .sourceLabel(trimOrNull(request.getSourceLabel()))
                .notes(trimOrNull(request.getNotes()))
                .build();
        task.onBeforeCreate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Create a SYSTEM task with illustration file. Task is saved first to get ID, then file is uploaded
     * with key {@code writing/illustrations/{taskId}_task1_1.{ext}} for easy find/query/delete.
     */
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
        validateAdmin(admin);
        validateCreateBody(request.getBody(), request.getTopic(), null, TaskSource.SYSTEM);
        if (request.getName() != null && request.getName().trim().length() > NAME_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Name must be at most " + NAME_MAX_LENGTH + " characters");
        }
        if (request.getBody().length() > BODY_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body must be at most " + BODY_MAX_LENGTH + " characters");
        }
        if (request.getTopic().length() > TOPIC_MAX_LENGTH) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic must be at most " + TOPIC_MAX_LENGTH + " characters");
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
                .ownerId(null)
                .difficulty(request.getDifficulty())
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

    /**
     * List tasks (admin). Paginated. Optional filter by source, taskType. Optional search by body and/or name/topic/subtopic.
     */
    @Transactional(readOnly = true)
    public Page<WritingTaskResponse> listTasks(Pageable pageable, TaskSource source, TaskType taskType,
            String searchBody, String search, boolean includeDeleted, User admin) {
        validateAdmin(admin);
        
        List<Criteria> andList = new ArrayList<>();
        if (source != null) andList.add(Criteria.where("source").is(source));
        if (taskType != null) andList.add(Criteria.where("taskType").is(taskType));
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

    /**
     * Get one task by id. Admin can get any task (SYSTEM, USER, AI).
     */
    @Transactional(readOnly = true)
    public WritingTaskResponse getById(String id, User admin) {
        validateAdmin(admin);
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * PATCH: admin full edit (same as create except id): taskType, name, body, illustrationImageUrl, topic, subtopic, difficulty, sourceLabel, notes.
     */
    public WritingTaskResponse updateTaskMetadata(String id, AdminUpdateWritingTaskRequest request, User admin) {
        validateAdmin(admin);
        WritingTask task = writingTaskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Writing task not found", ErrorCode.WRITING_TASK_NOT_FOUND));

        boolean hasUpdate = false;
        if (request.getTaskType() != null) {
            TaskType newType = request.getTaskType();
            TaskType oldType = task.getTaskType();
            if (oldType == TaskType.TASK_1 && newType == TaskType.TASK_2) {
                if (task.getIllustrationImageUrl() != null) {
                    cleanupOldImage(task.getIllustrationImageUrl());
                    task.setIllustrationImageUrl(null);
                    hasUpdate = true;
                }
            }
            task.setTaskType(newType);
            hasUpdate = true;
        }
        if (request.getName() != null) {
            String trimmed = request.getName().trim();
            if (trimmed.length() > NAME_MAX_LENGTH) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Name must be at most " + NAME_MAX_LENGTH + " characters");
            }
            task.setName(trimmed.isEmpty() ? null : trimmed);
            hasUpdate = true;
        }
        if (request.getBody() != null) {
            String b = request.getBody().trim();
            if (b.length() > BODY_MAX_LENGTH) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body must be at most " + BODY_MAX_LENGTH + " characters");
            }
            if (b.isEmpty()) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body cannot be empty");
            }
            task.setBody(b);
            hasUpdate = true;
        }
        if (request.getIllustrationImageUrl() != null) {
            String newUrl = request.getIllustrationImageUrl().trim();
            String oldUrl = task.getIllustrationImageUrl();
            
            if (newUrl.isEmpty()) {
                newUrl = null;
            }

            // Cleanup old image if it changed and was a local CDN image
            if (oldUrl != null && !oldUrl.equals(newUrl)) {
                cleanupOldImage(oldUrl);
            }

            task.setIllustrationImageUrl(newUrl);
            hasUpdate = true;
        }
        if (request.getTopic() != null) {
            String t = request.getTopic().trim();
            if (t.length() > TOPIC_MAX_LENGTH) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic must be at most " + TOPIC_MAX_LENGTH + " characters");
            }
            task.setTopic(t.isEmpty() ? null : t);
            hasUpdate = true;
        }
        if (request.getSubtopic() != null) {
            String st = request.getSubtopic().trim();
            if (st.length() > TOPIC_MAX_LENGTH) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Subtopic must be at most " + TOPIC_MAX_LENGTH + " characters");
            }
            task.setSubtopic(st.isEmpty() ? null : st);
            hasUpdate = true;
        }
        if (request.getDifficulty() != null) {
            task.setDifficulty(request.getDifficulty());
            hasUpdate = true;
        }
        if (request.getSourceLabel() != null) {
            String sl = request.getSourceLabel().trim();
            if (sl.length() > 100) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Source must be at most 100 characters");
            }
            task.setSourceLabel(sl.isEmpty() ? null : sl);
            hasUpdate = true;
        }
        if (request.getNotes() != null) {
            String n = request.getNotes().trim();
            if (n.length() > 500) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Notes must be at most 500 characters");
            }
            task.setNotes(n.isEmpty() ? null : n);
            hasUpdate = true;
        }
        if (!hasUpdate) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "At least one field must be provided");
        }

        task.onBeforeUpdate();
        task = writingTaskRepository.save(task);
        return WritingTaskResponse.fromEntity(task);
    }

    /**
     * Delete a task. Admin can delete any task (SYSTEM, USER, AI).
     */
    @Transactional
    public void deleteTask(String id, User admin) {
        validateAdmin(admin);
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

    @Transactional
    public void batchDeleteTasks(List<String> ids, User admin) {
        validateAdmin(admin);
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
                // Just log warning, don't fail the whole update
                org.slf4j.LoggerFactory.getLogger(WritingTaskService.class)
                    .warn("Failed to cleanup old image from storage: {}", objectKey, e);
            }
        }
    }

    private void validateAdmin(User user) {
        if (user == null || (user.getRole() != Role.ADMIN && user.getRole() != Role.SUPERADMIN)) {
            throw new ForbiddenException(ErrorCode.FORBIDDEN);
        }
    }

    private void validateCreateBody(String body, String topic, Long ownerId, TaskSource source) {
        if (body == null || body.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Body is required");
        }
        if (topic == null || topic.isBlank()) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Topic is required");
        }
        if (source == TaskSource.USER || source == TaskSource.AI) {
            if (ownerId == null) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Owner is required for USER/AI tasks");
            }
        }
    }

    private static String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
