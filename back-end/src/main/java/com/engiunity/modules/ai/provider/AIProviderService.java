package com.engiunity.modules.ai.provider;

import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;

public interface AIProviderService {

    boolean validateKey(String apiKey);

    AIResponse generate(AIRequest request, String apiKey);
}
