package com.engiunity.modules.vocab.mapper;

import com.engiunity.modules.vocab.dtos.VocabSessionResponse;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import java.util.List;

/**
 * MapStruct mapper for converting Vocab module entities to DTOs.
 */
@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface VocabMapper {

    @Mapping(target = "config", source = "session.config")
    @Mapping(target = "journey", source = "session.journey")
    @Mapping(target = "content", source = "session.content")
    @Mapping(target = "syncStatus", source = "session.syncStatus")
    @Mapping(target = "productionHistory", source = "history")
    VocabSessionResponse toResponse(VocabMasterySession session, List<VocabProductionHistory> history);

    /**
     * Converts a VocabMasterySession entity to a detailed response DTO (Standard).
     */
    @Mapping(target = "config", source = "config")
    @Mapping(target = "journey", source = "journey")
    @Mapping(target = "content", source = "content")
    @Mapping(target = "syncStatus", source = "syncStatus")
    VocabSessionResponse toResponse(VocabMasterySession session);

    /**
     * Map configuration metadata.
     */
    @Mapping(target = "sourceTag", source = "sourceTag")
    VocabSessionResponse.ConfigDto toConfigDto(VocabMasterySession.SessionConfig config);

    /**
     * Map learning journey state.
     */
    @Mapping(target = "phaseStates", source = "phaseStates")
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
