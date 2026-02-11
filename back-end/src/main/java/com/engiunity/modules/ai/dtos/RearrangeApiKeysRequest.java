package com.engiunity.modules.ai.dtos;

import lombok.Data;
import java.util.List;

@Data
public class RearrangeApiKeysRequest {
    private List<String> orderedKeyIds;
}
