package com.engiunity.modules.vocab.dtos;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VocabWordbookStatsResponse {
    private long total;
    private long mastered;
    private long unmastered;
}
