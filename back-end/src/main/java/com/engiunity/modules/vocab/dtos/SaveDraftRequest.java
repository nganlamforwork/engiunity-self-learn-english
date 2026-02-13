package com.engiunity.modules.vocab.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SaveDraftRequest {
    @NotNull
    private String userDraft;
}
