package com.engiunity.modules.vocab.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BatchImportResult {
    private int successCount;
    private int skippedCount;
    private int totalAttempted;
}
