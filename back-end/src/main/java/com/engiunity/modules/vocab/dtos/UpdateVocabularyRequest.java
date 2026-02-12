package com.engiunity.modules.vocab.dtos;

import com.engiunity.modules.vocab.entities.VocabMasterySession;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for updating the vocabulary list manually.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateVocabularyRequest {
    private List<VocabMasterySession.LearningContent.WordEntry> words;
}
