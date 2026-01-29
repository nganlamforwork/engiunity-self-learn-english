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
  "breakdown": {
    "grammar": number (0-100),
    "logic": number (0-100),
    "vocabulary": number (0-100)
  },
  "grammarCheck": [
    {
      "line": number,
      "error": "string",
      "correction": "string",
      "reason": "string"
    }
  ],
  "logicConsistency": {
    "rating": "Excellent|Good|Fair|Poor",
    "feedback": "string",
    "suggestions": ["string"]
  },
  "vocabularyIntegration": [
    {
      "word": "string",
      "used": boolean,
      "correct": boolean,
      "feedback": "string"
    }
  ],
  "overallFeedback": "string (encouraging, constructive summary)"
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
  "breakdown": {
    "grammar": 60,
    "logic": 75,
    "vocabulary": 70
  },
  "grammarCheck": [
    {
      "line": 1,
      "error": "have many feature",
      "correction": "has many features",
      "reason": "Subject-verb agreement: 'smartphone' is singular, needs 'has'. 'Feature' should be plural 'features'"
    },
    {
      "line": 2,
      "error": "cutting-edge device",
      "correction": "a cutting-edge device",
      "reason": "Missing article 'a' before singular countable noun"
    },
    {
      "line": 2,
      "error": "enhance our life",
      "correction": "enhances our lives",
      "reason": "Subject-verb agreement: 'device' is singular. 'Life' should be plural 'lives' when referring to multiple people"
    },
    {
      "line": 3,
      "error": "The performance are good",
      "correction": "The performance is good",
      "reason": "Subject-verb agreement: 'performance' is singular, needs 'is'"
    },
    {
      "line": 4,
      "error": "for integrate different application",
      "correction": "to integrate different applications",
      "reason": "Use infinitive 'to integrate' after 'for' purpose. 'Application' should be plural"
    }
  ],
  "logicConsistency": {
    "rating": "Good",
    "feedback": "The paragraph has a clear focus on smartphones and their benefits. Ideas flow logically from innovation to features to daily usage.",
    "suggestions": [
      "Consider adding a transition between sentences 2 and 3 (e.g., 'Moreover,' or 'Additionally,')",
      "The conclusion could be stronger - consider summarizing the main benefits",
      "Try to vary sentence structure more (all sentences follow similar pattern)"
    ]
  },
  "vocabularyIntegration": [
    {
      "word": "innovative",
      "used": true,
      "correct": true,
      "feedback": "✓ Used correctly as an adjective to describe the smartphone"
    },
    {
      "word": "feature",
      "used": true,
      "correct": false,
      "feedback": "✗ Used as singular 'feature' but should be plural 'features' in this context"
    },
    {
      "word": "cutting-edge",
      "used": true,
      "correct": true,
      "feedback": "✓ Correctly used as an adjective, though missing article 'a' before 'device'"
    },
    {
      "word": "device",
      "used": true,
      "correct": true,
      "feedback": "✓ Properly used as a noun"
    },
    {
      "word": "performance",
      "used": true,
      "correct": true,
      "feedback": "✓ Correctly used, though verb agreement error ('are' → 'is')"
    },
    {
      "word": "interface",
      "used": true,
      "correct": true,
      "feedback": "✓ Appropriately used in context"
    },
    {
      "word": "seamless",
      "used": true,
      "correct": true,
      "feedback": "✓ Excellent use as an adjective describing the interface"
    },
    {
      "word": "enhance",
      "used": true,
      "correct": false,
      "feedback": "✗ Verb form error: should be 'enhances' (third person singular)"
    },
    {
      "word": "integrate",
      "used": true,
      "correct": false,
      "feedback": "✗ Should use infinitive 'to integrate' instead of 'for integrate'"
    }
  ],
  "overallFeedback": "Good effort! You've successfully incorporated all the target vocabulary words and your ideas are clear. The main areas to focus on are subject-verb agreement and article usage. Your vocabulary choices show good understanding of the words' meanings. With attention to these grammar points, your writing will improve significantly. Keep practicing!"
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
