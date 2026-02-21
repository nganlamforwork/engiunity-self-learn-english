package com.engiunity.modules.writing.entities;

import lombok.*;
import java.util.List;

/**
 * An AI generated example response for an IELTS Writing task.
 * Can be linked to a specific user attempt (REFINE mode) 
 * or directly to a task (CREATE mode).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingExampleResponse {
    /** The actual essay content. */
    private String content;

    /** AI's explanation for improvements or band award. */
    private List<String> explanations;

    /** The target band score (either requested or calculated). */
    private Double targetBand;

    /** The increment from original score (for REFINE mode). */
    private Double targetBandIncrement;

    /** Mode: REFINE or CREATE. */
    private CreateWritingExampleMode mode; 

    /** Timestamp of generation. */
    private Long generatedAt;
}
