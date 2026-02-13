# Writing Evaluation Prompt

## Purpose
Evaluate user-written English paragraphs for grammar, logic, coherence, and vocabulary integration, providing detailed feedback.

## Model Recommendation
- **Recommended**: `gemini-1.5-pro-002` (best for detailed analysis)
- **Alternative**: `gemini-1.5-flash-002` (faster, less detailed)
- **Temperature**: 0.3 (low for consistent evaluation)
- **Response Format**: JSON

---

## Prompt Template

```
Evaluate this English paragraph written by a {{level}} learner:

{{userDraft}}

Target vocabulary that should be used: {{wordList}}

Provide a comprehensive evaluation with:

1. **Overall Score** (0-100):
   - Grammar: 30%
   - Logic & Coherence: 30%
   - Vocabulary Integration: 40%

2. **Grammar Check**:
   - List all grammar errors with line numbers
   - Include: syntax errors, tense consistency, article usage, subject-verb agreement, preposition errors
   - Format: "Line X: [error] → [correction] (reason)"

3. **Logic and Coherence**:
   - Evaluate sentence flow and idea progression
   - Check narrative structure and transitions
   - Identify any logical inconsistencies
   - Provide constructive suggestions

4. **Vocabulary Integration**:
   - Check if target words are used correctly
   - Evaluate contextual appropriateness
   - Note natural vs. forced integration
   - Identify missing target words

Return as JSON with this exact structure:
{
  "score": number (0-100),
  "overallFeedback": "string (encouraging, constructive summary)",
  "grammarNotes": ["string (Line X: error → correction)"],
  "vocabAnalysis": [
    {
      "word": "string",
      "used": boolean,
      "correctContext": boolean,
      "userSentence": "string",
      "comment": "string",
      "suggestion": "string"
    }
  ],
  "refinedVersion": {
    "text": "string (improved paragraph)",
    "improvements": ["string"]
  }
}
```

---

## Input Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `userDraft` | String | Yes | User's written paragraph | `"The smartphone is very innovative..."` |
| `wordList` | String[] | Yes | Target vocabulary words | `["innovative", "feature", "cutting-edge"]` |
| `level` | String | Yes | User's CEFR level | `"B2"` |

---

## Example Request

**Input**:
```json
{
  "userDraft": "The smartphone is very innovative and have many feature. It is cutting-edge device that enhance our life. The performance are good and the interface is seamless. Many people use it everyday for integrate different application.",
  "wordList": ["innovative", "feature", "cutting-edge", "device", "performance", "interface", "seamless", "enhance", "integrate"],
  "level": "B2"
}
```

**Generated Prompt**:
```
Evaluate this English paragraph written by a B2 learner:

The smartphone is very innovative and have many feature. It is cutting-edge device that enhance our life. The performance are good and the interface is seamless. Many people use it everyday for integrate different application.

Target vocabulary that should be used: innovative, feature, cutting-edge, device, performance, interface, seamless, enhance, integrate

[... rest of prompt template ...]
```

---

## Expected Response

```json
{
  "score": 68,
  "overallFeedback": "Good effort! You've successfully incorporated all the target vocabulary words and your ideas are clear. The main areas to focus on are subject-verb agreement and article usage.",
  "grammarNotes": [
    "Line 1: 'have many feature' → 'has many features' (Subject-verb agreement: 'smartphone' is singular; 'feature' should be plural)",
    "Line 2: 'cutting-edge device' → 'a cutting-edge device' (Missing article 'a')",
    "Line 3: 'performance are' → 'performance is' (Subject-verb agreement: 'performance' is singular)"
  ],
  "vocabAnalysis": [
    {
      "word": "innovative",
      "used": true,
      "correctContext": true,
      "userSentence": "The smartphone is very innovative...",
      "comment": "Used correctly as an adjective",
      "suggestion": ""
    }
  ],
  "refinedVersion": {
    "text": "The smartphone is a highly innovative device with many features...",
    "improvements": [
      "Fixed subject-verb agreement and pluralization",
      "Added missing articles",
      "Enhanced flow between sentences"
    ]
  }
}
```

---

## Validation Rules

1. **Score Range**: All scores must be 0-100
2. **Grammar Errors**: Must include line number, error, correction, and reason
3. **Vocabulary Coverage**: Must evaluate ALL words in `wordList`
4. **Constructive Tone**: Feedback must be encouraging and educational
5. **Specific Examples**: All feedback must reference specific text

---

## Error Handling

**If evaluation is too harsh**:
- Emphasize constructive, encouraging tone in prompt
- Add "Remember this is a {{level}} learner" reminder

**If grammar errors are missed**:
- Use lower temperature (0.2-0.3)
- Add explicit grammar categories to check

**If feedback is too generic**:
- Request specific line references
- Ask for concrete examples in feedback

---

## Scoring Guidelines

### Grammar (30%)
- **90-100**: Near-perfect grammar, minor errors only
- **70-89**: Good grammar with some errors
- **50-69**: Multiple grammar errors but comprehensible
- **30-49**: Frequent errors affecting clarity
- **0-29**: Severe grammar issues

### Logic & Coherence (30%)
- **90-100**: Excellent flow, clear progression
- **70-89**: Good structure with minor gaps
- **50-69**: Adequate but could improve transitions
- **30-49**: Choppy or unclear progression
- **0-29**: Incoherent or confusing

### Vocabulary Integration (40%)
- **90-100**: All words used correctly and naturally
- **70-89**: Most words correct, minor issues
- **50-69**: Some words misused or forced
- **30-49**: Many vocabulary errors
- **0-29**: Incorrect or missing vocabulary
