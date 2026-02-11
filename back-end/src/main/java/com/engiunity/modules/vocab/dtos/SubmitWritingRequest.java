package com.engiunity.modules.vocab.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for submitting a user's writing draft for Step 3 (Production).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitWritingRequest {
    /**
     * The paragraph or sentences written by the user.
     */
    private String userDraft;
}
