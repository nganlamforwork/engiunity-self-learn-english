package com.engiunity.modules.vocab.mapper;

import com.engiunity.modules.vocab.dtos.VocabSessionResponse;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

/**
 * MapStruct mapper for converting Vocab module entities to DTOs.
 */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface VocabMapper {

    /**
     * Converts a VocabMasterySession entity to a detailed response DTO.
     */
    @Mapping(target = "config", source = "config")
    @Mapping(target = "journey", source = "journey")
    @Mapping(target = "content", source = "content")
    VocabSessionResponse toResponse(VocabMasterySession session);

    /**
     * Map configuration metadata.
     */
    @Mapping(target = "sourceTag", source = "sourceTag")
    VocabSessionResponse.ConfigDto toConfigDto(VocabMasterySession.SessionConfig config);

    /**
     * Map learning journey state.
     */
    @Mapping(target = "discoveryEditCount", source = "phaseStates.discovery.editCount")
    VocabSessionResponse.LearningJourneyDto toJourneyDto(VocabMasterySession.LearningJourney journey);

    /**
     * Map learning content and vocab list.
     */
    @Mapping(target = "isWordsLocked", source = "vocabularyList.locked")
    @Mapping(target = "words", source = "vocabularyList.words")
    @Mapping(target = "narratives", source = "contextualNarratives")
    VocabSessionResponse.LearningContentDto toContentDto(VocabMasterySession.LearningContent content);
}
