package com.engiunity.modules.vocab.controller;

import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.Role;
import com.engiunity.common.annotations.RequireRole;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.vocab.dtos.VocabWordbookSearchRequest;
import com.engiunity.modules.vocab.dtos.VocabWordbookStatsResponse;
import com.engiunity.modules.vocab.dtos.BatchImportResult;
import com.engiunity.modules.vocab.entities.VocabWordbook;
import com.engiunity.modules.vocab.service.VocabWordbookService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/vocab/wordbook")
@RequireRole(Role.USER)
@RequiredArgsConstructor
@Slf4j
public class VocabWordbookController {

    private final VocabWordbookService wordbookService;

    /**
     * Lists the user's wordbook with search and pagination.
     */
    @GetMapping
    public ResponseEntity<Page<VocabWordbook>> getWordbook(
            @CurrentUser User user,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("normalized").ascending());
        Page<VocabWordbook> wordbook = wordbookService.getWordbook(user.getId(), search, pageable);
        return ResponseEntity.ok(wordbook);
    }

    /**
     * Retrieves details for a specific word.
     */
    @GetMapping("/{wordId}")
    public ResponseEntity<VocabWordbook> getWordDetails(
            @CurrentUser User user,
            @PathVariable String wordId) {
        VocabWordbook word = wordbookService.getWordById(wordId, user.getId());
        return ResponseEntity.ok(word);
    }

    /**
     * Manually adds a word to the wordbook.
     */
    @PostMapping
    public ResponseEntity<VocabWordbook> addWord(
            @CurrentUser User user,
            @RequestBody VocabWordbook word) {
        log.info("Manually adding word to wordbook for user: {}", user.getId());
        VocabWordbook savedWord = wordbookService.addWordManually(user.getId(), word);
        return ResponseEntity.ok(savedWord);
    }

    /**
     * Manually adds a batch of words to the wordbook.
     */
    @PostMapping("/batch")
    public ResponseEntity<BatchImportResult> addWordsBatch(
            @CurrentUser User user,
            @RequestBody List<VocabWordbook> words) {
        log.info("Batch adding {} words to wordbook for user: {}", words.size(), user.getId());
        BatchImportResult result = wordbookService.addWordsBatch(user.getId(), words);
        return ResponseEntity.ok(result);
    }

    /**
     * Marks a word as reviewed (Simplified SRS).
     */
    @PatchMapping("/{wordId}/review")
    public ResponseEntity<VocabWordbook> markAsReviewed(
            @CurrentUser User user,
            @PathVariable String wordId) {
        log.info("Marking word {} as reviewed for user: {}", wordId, user.getId());
        VocabWordbook updatedWord = wordbookService.markAsReviewed(wordId, user.getId());
        return ResponseEntity.ok(updatedWord);
    }

    /**
     * Soft deletes a word from the wordbook.
     */
    @DeleteMapping("/{wordId}")
    public ResponseEntity<Void> deleteWord(
            @CurrentUser User user,
            @PathVariable String wordId) {
        log.info("Deleting word {} from wordbook for user: {}", wordId, user.getId());
        wordbookService.deleteWord(wordId, user.getId());
        return ResponseEntity.noContent().build();
    }

    /**
     * Updates an existing word in the wordbook.
     */
    @PutMapping("/{wordId}")
    public ResponseEntity<VocabWordbook> updateWord(
            @CurrentUser User user,
            @PathVariable String wordId,
            @RequestBody VocabWordbook updatedWord) {
        log.info("Updating word {} in wordbook for user: {}", wordId, user.getId());
        VocabWordbook word = wordbookService.updateWord(wordId, updatedWord, user.getId());
        return ResponseEntity.ok(word);
    }

    /**
     * Advanced search for wordbook entries.
     */
    @PostMapping("/search")
    public ResponseEntity<Page<VocabWordbook>> searchWordbook(
            @CurrentUser User user,
            @RequestBody VocabWordbookSearchRequest request) {
        log.info("Searching wordbook with filters for user: {}", user.getId());
        Page<VocabWordbook> results = wordbookService.searchWordbook(user.getId(), request);
        return ResponseEntity.ok(results);
    }

    /**
     * Retrieves global wordbook statistics for the current user.
     */
    @GetMapping("/stats")
    public ResponseEntity<VocabWordbookStatsResponse> getStats(@CurrentUser User user) {
        log.info("Fetching global wordbook stats for user: {}", user.getId());
        VocabWordbookStatsResponse stats = wordbookService.getWordbookStats(user.getId());
        return ResponseEntity.ok(stats);
    }
}
