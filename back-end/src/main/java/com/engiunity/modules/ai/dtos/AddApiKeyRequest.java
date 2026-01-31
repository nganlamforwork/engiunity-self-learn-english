package com.engiunity.modules.ai.dtos;

import lombok.Data;

@Data
public class AddApiKeyRequest {
    private String apiKey;
    private String label;
}
