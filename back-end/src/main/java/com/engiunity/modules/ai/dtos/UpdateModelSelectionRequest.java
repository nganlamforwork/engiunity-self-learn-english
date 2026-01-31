package com.engiunity.modules.ai.dtos;

import com.engiunity.common.ai.GeminiModel;
import com.engiunity.common.ai.ModelSelectionMode;
import lombok.Data;

@Data
public class UpdateModelSelectionRequest {
    private ModelSelectionMode mode;
    private GeminiModel strictModeModel; // Optional, required if mode is STRICT
}
