package com.engiunity.modules.writing.prompt;

import com.engiunity.modules.ai.service.AIPromptLoader;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/**
 * Component that provides formatted AI prompts for the Writing module.
 */
@Component
@RequiredArgsConstructor
public class WritingPrompts {

    private final AIPromptLoader promptLoader;

    private static final String PATH_TASK_2_GEN = "prompts/writing/create_writing_task_2.txt";

    public record PromptBundle(String system, String user) {}

    private PromptBundle loadAndSplit(String path) {
        String content = promptLoader.load(path);
        String system = "";
        String user = content;

        if (content.contains("===SYSTEM===") && content.contains("===USER===")) {
            int systemStart = content.indexOf("===SYSTEM===") + "===SYSTEM===".length();
            int systemEnd = content.indexOf("===USER===");
            int userStart = systemEnd + "===USER===".length();

            system = content.substring(systemStart, systemEnd).trim();
            user = content.substring(userStart).trim();
        }

        return new PromptBundle(system, user);
    }

    /**
     * Prompt for generating IELTS Writing Task 2.
     */
    public PromptBundle getTask2GenerationPrompt(String topic, String subtopic, String subtype) {
        PromptBundle bundle = loadAndSplit(PATH_TASK_2_GEN);
        
        return new PromptBundle(
                bundle.system(),
                bundle.user()
                        .replace("{topic}", topic != null ? topic : "")
                        .replace("{subtopic}", subtopic != null && !subtopic.isBlank() ? subtopic : "N/A")
                        .replace("{subtype}", subtype != null ? subtype : "")
        );
    }
}
