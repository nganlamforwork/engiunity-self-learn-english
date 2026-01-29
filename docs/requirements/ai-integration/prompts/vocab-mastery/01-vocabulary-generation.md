# Vocabulary Generation Prompt

## Purpose
Generate a list of vocabulary words based on topic, sub-topic, and CEFR level with complete linguistic information including transliteration.

## Model Recommendation
- **Recommended**: `gemini-1.5-flash-002`
- **Alternative**: `gemini-1.5-flash-8b` (faster, cheaper)
- **Temperature**: 0.8
- **Response Format**: JSON

---

## Prompt Template

```
Generate {{wordCount}} vocabulary words for the topic "{{topic}}" and sub-topic "{{subTopic}}" at CEFR level {{level}}.

For each word provide:
1. Word and part of speech
2. Transliteration (IPA phonetic notation)
3. English-to-English definition (detailed, clear explanation)
4. Vietnamese translation (concise)
5. English example sentence with word in context
6. Vietnamese translation of the example sentence

{{#if excludedWords}}
Exclude these words: {{excludedWords}}
{{/if}}

Return as JSON array with this exact structure:
[
  {
    "word": "string",
    "transliteration": "string (IPA format)",
    "pos": "string (Noun|Verb|Adjective|Adverb|etc.)",
    "definition": {
      "en": "string",
      "vi": "string"
    },
    "example": {
      "en": "string",
      "vi": "string"
    }
  }
]

Requirements:
- Words must be thematically coherent with the topic/sub-topic
- Difficulty must match CEFR level {{level}}
- Transliteration must use standard IPA notation
- English definitions should be clear and educational
- Example sentences should demonstrate natural usage
- Ensure variety in parts of speech
```

---

## Input Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `wordCount` | Number | Yes | Number of words to generate (10-20) | `15` |
| `topic` | String | Yes | Main topic category | `"Technology"` |
| `subTopic` | String | Yes | Specific sub-topic | `"Smartphones"` |
| `level` | String | Yes | CEFR level (A1, A2, B1, B2, C1, C2) | `"B2"` |
| `excludedWords` | String[] | No | Words to exclude (already learned) | `["phone", "app"]` |

---

## Example Request

**Input**:
```json
{
  "wordCount": 10,
  "topic": "Technology",
  "subTopic": "Smartphones",
  "level": "B2",
  "excludedWords": ["phone", "application"]
}
```

**Generated Prompt**:
```
Generate 10 vocabulary words for the topic "Technology" and sub-topic "Smartphones" at CEFR level B2.

For each word provide:
1. Word and part of speech
2. Transliteration (IPA phonetic notation)
3. English-to-English definition (detailed, clear explanation)
4. Vietnamese translation (concise)
5. English example sentence with word in context
6. Vietnamese translation of the example sentence

Exclude these words: phone, application

Return as JSON array with this exact structure:
[
  {
    "word": "string",
    "transliteration": "string (IPA format)",
    "pos": "string (Noun|Verb|Adjective|Adverb|etc.)",
    "definition": {
      "en": "string",
      "vi": "string"
    },
    "example": {
      "en": "string",
      "vi": "string"
    }
  }
]

Requirements:
- Words must be thematically coherent with the topic/sub-topic
- Difficulty must match CEFR level B2
- Transliteration must use standard IPA notation
- English definitions should be clear and educational
- Example sentences should demonstrate natural usage
- Ensure variety in parts of speech
```

---

## Expected Response

```json
[
  {
    "word": "innovative",
    "transliteration": "/ˈɪnəveɪtɪv/",
    "pos": "Adjective",
    "definition": {
      "en": "Introducing new ideas; original and creative in thinking",
      "vi": "Sáng tạo, đổi mới"
    },
    "example": {
      "en": "Apple is known for its **innovative** products that change the tech industry.",
      "vi": "Apple nổi tiếng với các sản phẩm **innovative** làm thay đổi ngành công nghệ."
    }
  },
  {
    "word": "feature",
    "transliteration": "/ˈfiːtʃər/",
    "pos": "Noun",
    "definition": {
      "en": "A distinctive attribute or aspect of something, especially a product or service",
      "vi": "Tính năng, đặc điểm"
    },
    "example": {
      "en": "The new smartphone has many advanced **features** like facial recognition.",
      "vi": "Chiếc smartphone mới có nhiều **features** tiên tiến như nhận diện khuôn mặt."
    }
  },
  {
    "word": "cutting-edge",
    "transliteration": "/ˈkʌtɪŋ edʒ/",
    "pos": "Adjective",
    "definition": {
      "en": "At the forefront of technological or other developments; highly advanced",
      "vi": "Tiên tiến nhất, tân tiến"
    },
    "example": {
      "en": "This device uses **cutting-edge** technology to deliver superior performance.",
      "vi": "Thiết bị này sử dụng công nghệ **cutting-edge** để mang lại hiệu suất vượt trội."
    }
  }
]
```

---

## Validation Rules

1. **Array Length**: Must match `wordCount` parameter
2. **Word Uniqueness**: No duplicate words in response
3. **Transliteration Format**: Must be valid IPA notation enclosed in slashes
4. **POS Values**: Must be standard parts of speech (Noun, Verb, Adjective, Adverb, Preposition, etc.)
5. **Definition Quality**: English definition must be educational (not just synonyms)
6. **Example Sentences**: Must contain the target word and be natural English
7. **CEFR Alignment**: Word difficulty must match specified level

---

## Error Handling

**If AI returns invalid format**:
- Retry with more explicit JSON schema
- Add example output to prompt
- Reduce word count if timeout occurs

**If words don't match level**:
- Add explicit difficulty examples to prompt
- Specify vocabulary size ranges for each CEFR level

**If transliteration is incorrect**:
- Emphasize IPA standard in prompt
- Provide IPA examples for reference
