package com.engiunity.common.ai;

/**
 * Supported output formats for AI responses.
 * Different providers may implement these using specific configurations 
 * (e.g., MIME types or prompt instructions).
 */
public enum AIResponseFormat {
    /**
     * Standard free-form text response.
     */
    TEXT,

    /**
     * Strictly structured JSON object or array.
     */
    JSON,

    /**
     * Response formatted using Markdown syntax.
     */
    MARKDOWN
}
