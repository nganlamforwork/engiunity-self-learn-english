package com.engiunity.common.ai;

import java.util.List;
import java.util.Map;

/**
 * Centralized constants and configuration defaults for the AI module.
 * <p>
 * Contains:
 * <ul>
 * <li>Default model recommendations per feature.</li>
 * <li>Alert threshold definitions.</li>
 * <li>Model pricing tables (Tokens per $).</li>
 * <li>System limits (Max keys, etc).</li>
 * </ul>
 */
public class AIConstants {

        /**
         * System-wide recommended models for each AI feature
         * This is NOT stored per-user in Flexible Mode
         */
        public static final Map<AIFeature, GeminiModel> DEFAULT_RECOMMENDED_MODELS = Map.of(
                        AIFeature.VOCAB_GENERATION, GeminiModel.FLASH_002,
                        AIFeature.NARRATIVE_GENERATION, GeminiModel.FLASH_002,
                        AIFeature.CODE_SWITCHING, GeminiModel.FLASH_002,
                        AIFeature.WRITING_EVALUATION, GeminiModel.PRO_002,
                        AIFeature.CONTENT_REWRITE, GeminiModel.PRO_002);

        public static final Map<AIAlertType, AlertTypeMetadata> ALERT_TYPE_DESCRIPTIONS = Map.ofEntries(
                        Map.entry(AIAlertType.DAILY_USAGE_THRESHOLD, new AlertTypeMetadata(
                                        "User has reached a threshold percentage (80%, 90%, 100%) of their daily token limit",
                                        AlertSeverity.WARNING,
                                        "Percentage-based (80%, 90%, 100%)")),
                        Map.entry(AIAlertType.MONTHLY_USAGE_THRESHOLD, new AlertTypeMetadata(
                                        "User has reached a threshold percentage (80%, 90%, 100%) of their monthly token limit",
                                        AlertSeverity.WARNING,
                                        "Percentage-based (80%, 90%, 100%)")),
                        Map.entry(AIAlertType.DAILY_LIMIT_EXCEEDED, new AlertTypeMetadata(
                                        "User has exhausted their daily token limit; AI features are blocked until tomorrow",
                                        AlertSeverity.CRITICAL,
                                        "100% of daily limit")),
                        Map.entry(AIAlertType.MONTHLY_LIMIT_EXCEEDED, new AlertTypeMetadata(
                                        "User has exhausted their monthly token limit; AI features are blocked until next month",
                                        AlertSeverity.CRITICAL,
                                        "100% of monthly limit")),
                        Map.entry(AIAlertType.INVALID_KEY, new AlertTypeMetadata(
                                        "A specific API key failed authentication with Google AI",
                                        AlertSeverity.CRITICAL,
                                        "API key validation failure")),
                        Map.entry(AIAlertType.HIGH_COST, new AlertTypeMetadata(
                                        "Daily AI costs have exceeded twice the user's average daily cost",
                                        AlertSeverity.WARNING,
                                        "Daily cost > 2x average")),
                        Map.entry(AIAlertType.RATE_LIMIT, new AlertTypeMetadata(
                                        "Google AI API rate limit was hit during a request",
                                        AlertSeverity.WARNING,
                                        "429 response from Google API")),
                        Map.entry(AIAlertType.ALL_KEYS_INVALID, new AlertTypeMetadata(
                                        "All user API keys have failed validation; no valid keys available",
                                        AlertSeverity.CRITICAL,
                                        "All keys invalid")),
                        Map.entry(AIAlertType.KEY_QUOTA_WARNING, new AlertTypeMetadata(
                                        "A specific API key is approaching its quota limit",
                                        AlertSeverity.WARNING,
                                        "Quota monitoring threshold")),
                        Map.entry(AIAlertType.RETRY_MODE_LATENCY, new AlertTypeMetadata(
                                        "Multiple retry attempts were detected in retry-in-order mode",
                                        AlertSeverity.INFO,
                                        "Retry pattern detection")));

        public static final Map<GeminiModel, ModelPricing> MODEL_PRICING = Map.of(
                        GeminiModel.FLASH_002, new ModelPricing(0.075, 0.30),
                        GeminiModel.FLASH_8B, new ModelPricing(0.0375, 0.15),
                        GeminiModel.PRO_002, new ModelPricing(1.25, 5.00),
                        GeminiModel.FLASH_2_0_EXP, new ModelPricing(0, 0) // Free (experimental)
        );

        public static final List<Integer> DEFAULT_ALERT_THRESHOLDS = List.of(80, 90, 100);

        public static final RetryMode DEFAULT_RETRY_MODE = RetryMode.FIRST_ONLY;

        public static final ModelSelectionMode DEFAULT_MODEL_SELECTION_MODE = ModelSelectionMode.FLEXIBLE;

        public static final int MAX_API_KEYS = 3;

        public static final int MIN_API_KEYS = 1;

        public static final int COST_PRECISION_DECIMALS = 6;
}
