package com.engiunity.modules.ai.dtos;

import lombok.Data;

@Data
public class UpdateApiKeyRequest {
    private String label;
    private Integer priority;
}
