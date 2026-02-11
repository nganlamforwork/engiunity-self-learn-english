package com.engiunity.modules.ai.mapper;

import com.engiunity.modules.ai.entities.AIModelInfo;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.service.AIEncryptionService;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.context.annotation.Primary;

import java.util.List;

@Primary
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AIMapper {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID().toString())")
    @Mapping(target = "encryptedKey", source = "encryptedData.encryptedString")
    @Mapping(target = "iv", source = "encryptedData.iv")
    @Mapping(target = "createdAt", expression = "java(java.time.Instant.now().toEpochMilli())")
    @Mapping(target = "lastValidated", expression = "java(java.time.Instant.now().toEpochMilli())")
    @Mapping(target = "label", source = "label")
    @Mapping(target = "priority", source = "priority")
    @Mapping(target = "isValid", source = "isValid")
    @Mapping(target = "availableModels", source = "availableModels")
    AIConfig.ApiKey toApiKey(String label, AIEncryptionService.EncryptedData encryptedData, int priority,
            boolean isValid, List<AIModelInfo> availableModels);
}
