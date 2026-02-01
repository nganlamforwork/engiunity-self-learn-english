package com.engiunity.modules.ai.provider;

import com.engiunity.common.ai.AIProvider;
import com.engiunity.modules.ai.entities.AIModelInfo;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;

import java.util.List;

public interface AIProviderService {

    AIProvider getProvider();

    boolean validateKey(String apiKey);

    AIResponse generate(AIRequest request, String apiKey);

    List<? extends AIModelInfo> fetchAvailableModels(String apiKey);
}
