package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.CreateWritingExampleMode;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for generating writing example responses.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateWritingExampleRequest {
    /** 
     * Target band increment (e.g., 0.5 to 2.0).
     * Used for REFINE mode: added to user's current band.
     */
    @DecimalMin(value = "0.5", message = "Increment must be at least 0.5")
    @DecimalMax(value = "2.0", message = "Increment cannot exceed 2.0")
    private Double increment;

    /** 
     * Specific target band score (e.g., 6.5, 7.0, 8.0).
     * Used for CREATE mode.
     */
    @DecimalMin(value = "5.0", message = "Target band must be at least 5.0")
    @DecimalMax(value = "9.0", message = "Target band cannot exceed 9.0")
    private Double targetBand;

    /** Generation mode: REFINE or CREATE. */
    @NotNull(message = "Mode is required")
    private CreateWritingExampleMode mode;
}
