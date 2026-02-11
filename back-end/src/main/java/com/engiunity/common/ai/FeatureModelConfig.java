package com.engiunity.common.ai;

import lombok.Builder;
import lombok.Data;
import java.util.List;

@Data
@Builder
public class FeatureModelConfig {
    /**
     * The model ID recommended for this feature.
     * This ID MUST be present in the {@code allowedModels} list.
     */
    private String recommendedModel;
    
    /**
     * The list of models allowed for this feature.
     */
    private List<String> allowedModels;
}
