# Content Rewrite Prompt

## Purpose
Rewrite user's paragraph to be grammatically perfect and logically coherent while preserving the author's original ideas and intent.

## Model Recommendation
- **Recommended**: `gemini-1.5-pro-002` (best quality)
- **Alternative**: `gemini-1.5-flash-002` (faster)
- **Temperature**: 0.7
- **Response Format**: Text

---

## Prompt Template

```
Rewrite this paragraph to be grammatically perfect and logically coherent while preserving the author's original ideas and intent:

{{userDraft}}

Target vocabulary words that must be used correctly: {{wordList}}

Requirements:
1. **Preserve Intent**: Keep the author's main ideas and perspective
2. **Fix Grammar**: Correct all grammatical errors (tense, articles, subject-verb agreement, etc.)
3. **Improve Logic**: Enhance sentence flow and coherence
4. **Natural Integration**: Ensure all target words are used correctly and naturally
5. **Maintain Style**: Keep similar tone and complexity level as original
6. **CEFR Level**: Rewrite should be appropriate for {{level}} level

Do NOT:
- Change the core message or ideas
- Add new information not implied in the original
- Make it overly formal or academic
- Remove the author's voice entirely

Return only the rewritten paragraph as plain text.
```

---

## Input Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `userDraft` | String | Yes | User's original paragraph | `"The smartphone is very innovative..."` |
| `wordList` | String[] | Yes | Target vocabulary words | `["innovative", "feature", "cutting-edge"]` |
| `level` | String | Yes | Target CEFR level | `"B2"` |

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
Rewrite this paragraph to be grammatically perfect and logically coherent while preserving the author's original ideas and intent:

The smartphone is very innovative and have many feature. It is cutting-edge device that enhance our life. The performance are good and the interface is seamless. Many people use it everyday for integrate different application.

Target vocabulary words that must be used correctly: innovative, feature, cutting-edge, device, performance, interface, seamless, enhance, integrate

Requirements:
1. **Preserve Intent**: Keep the author's main ideas and perspective
2. **Fix Grammar**: Correct all grammatical errors (tense, articles, subject-verb agreement, etc.)
3. **Improve Logic**: Enhance sentence flow and coherence
4. **Natural Integration**: Ensure all target words are used correctly and naturally
5. **Maintain Style**: Keep similar tone and complexity level as original
6. **CEFR Level**: Rewrite should be appropriate for B2 level

Do NOT:
- Change the core message or ideas
- Add new information not implied in the original
- Make it overly formal or academic
- Remove the author's voice entirely

Return only the rewritten paragraph as plain text.
```

---

## Expected Response

```
The smartphone is a highly innovative device with many useful features. It is a cutting-edge device that enhances our daily lives in numerous ways. The performance is excellent, and the interface is seamless, making it easy to use. Many people use it every day to integrate different applications, which helps them stay connected and productive.
```

---

## Comparison: Original vs. Rewrite

| Aspect | Original | Rewritten |
|--------|----------|-----------|
| **Grammar** | Multiple errors (have→has, feature→features, are→is) | All errors corrected |
| **Articles** | Missing "a" before "cutting-edge device" | Added where needed |
| **Verb Forms** | "enhance" → should be "enhances" | Corrected to "enhances" |
| **Prepositions** | "for integrate" → incorrect | Changed to "to integrate" |
| **Flow** | Choppy, repetitive | Smoother transitions |
| **Core Ideas** | Innovation, features, performance, daily use | ✓ All preserved |
| **Vocabulary** | All 9 words present | ✓ All 9 words used correctly |

---

## Alternative Rewrite Examples

### Version 1 (More Formal)
```
Smartphones represent highly innovative devices that offer numerous features. As cutting-edge devices, they significantly enhance our daily lives. Their excellent performance and seamless interface make them user-friendly. People worldwide use them daily to integrate various applications, thereby maintaining connectivity and productivity.
```

### Version 2 (More Casual)
```
Smartphones are really innovative devices packed with tons of features. They're cutting-edge devices that enhance how we live every day. The performance is great, and the interface is seamless, so they're super easy to use. Lots of people use them daily to integrate different apps, which helps them stay connected and get things done.
```

### Version 3 (Balanced - Recommended)
```
The smartphone is a highly innovative device with many useful features. It is a cutting-edge device that enhances our daily lives in numerous ways. The performance is excellent, and the interface is seamless, making it easy to use. Many people use it every day to integrate different applications, which helps them stay connected and productive.
```

---

## Validation Rules

1. **Word Count**: Should be similar to original (±20%)
2. **All Words Used**: Every word in `wordList` must appear
3. **Grammar**: Must be error-free
4. **Intent Preserved**: Core message unchanged
5. **Natural Flow**: Reads smoothly and coherently

---

## Error Handling

**If rewrite changes meaning**:
- Emphasize "preserve original ideas" more strongly
- Add "Do NOT add new information" reminder

**If rewrite is too formal**:
- Specify "maintain casual/conversational tone"
- Lower temperature to 0.5-0.6

**If vocabulary is missing**:
- Explicitly list words that MUST be included
- Add validation step in prompt

---

## Tips for Better Results

1. **Temperature Tuning**:
   - 0.5-0.6: More conservative, closer to original
   - 0.7-0.8: Balanced improvement
   - 0.9-1.0: More creative rephrasing

2. **Style Guidance**:
   - Add tone indicators: "casual", "formal", "academic"
   - Specify audience: "for general readers", "for students"

3. **Complexity Control**:
   - For lower CEFR: "Use simple sentence structures"
   - For higher CEFR: "Use varied, complex sentences"

4. **Multiple Versions**:
   - Generate 2-3 rewrites
   - Let user choose preferred version
   - Useful for learning different styles
