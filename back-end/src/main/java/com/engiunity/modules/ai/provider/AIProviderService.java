package com.engiunity.modules.ai.provider;

import com.engiunity.common.ai.AIProvider;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;

public interface AIProviderService {

    AIProvider getProvider();

    boolean validateKey(String apiKey);

    AIResponse generate(AIRequest request, String apiKey);
}
