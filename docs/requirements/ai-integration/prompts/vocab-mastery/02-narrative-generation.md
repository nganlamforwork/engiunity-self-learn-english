# Narrative Generation Prompt

## Purpose
Generate a thematic English paragraph that naturally incorporates all target vocabulary words, along with a code-switching Vietnamese translation.

## Model Recommendation
- **Recommended**: `gemini-1.5-flash-002`
- **Alternative**: `gemini-1.5-pro-002` (for more creative narratives)
- **Temperature**: 1.0
- **Response Format**: JSON

---

## Prompt Template

```
Write a coherent {{length}}-word paragraph about "{{topic}} - {{subTopic}}" at CEFR {{level}} that naturally incorporates ALL of these words:
{{wordList}}

Requirements:
- Natural narrative flow with engaging storytelling
- All words used in appropriate context
- Language complexity matches CEFR {{level}}
- Coherent theme related to {{topic}} and {{subTopic}}
- Words should be integrated seamlessly, not forced

Then provide a Vietnamese translation where the target English words are NOT translated (code-switching approach). Keep the English words in the Vietnamese text to help learners associate meaning through context.

Return as JSON with this exact structure:
{
  "text_en": "string (English paragraph)",
  "text_mixed_vi": "string (Vietnamese with English keywords preserved)",
  "word_usage": [
    {
      "word": "string",
      "used_correctly": boolean,
      "context": "string (brief note on usage)"
    }
  ]
}
```

---

## Input Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `length` | Number | Yes | Target word count (150-250) | `200` |
| `topic` | String | Yes | Main topic | `"Technology"` |
| `subTopic` | String | Yes | Specific sub-topic | `"Smartphones"` |
| `level` | String | Yes | CEFR level | `"B2"` |
| `wordList` | String[] | Yes | Target vocabulary words | `["innovative", "feature", "cutting-edge"]` |

---

## Example Request

**Input**:
```json
{
  "length": 200,
  "topic": "Technology",
  "subTopic": "Smartphones",
  "level": "B2",
  "wordList": ["innovative", "feature", "cutting-edge", "device", "performance", "interface", "seamless", "enhance", "functionality", "integrate"]
}
```

**Generated Prompt**:
```
Write a coherent 200-word paragraph about "Technology - Smartphones" at CEFR B2 that naturally incorporates ALL of these words:
innovative, feature, cutting-edge, device, performance, interface, seamless, enhance, functionality, integrate

Requirements:
- Natural narrative flow with engaging storytelling
- All words used in appropriate context
- Language complexity matches CEFR B2
- Coherent theme related to Technology and Smartphones
- Words should be integrated seamlessly, not forced

Then provide a Vietnamese translation where the target English words are NOT translated (code-switching approach). Keep the English words in the Vietnamese text to help learners associate meaning through context.

Return as JSON with this exact structure:
{
  "text_en": "string (English paragraph)",
  "text_mixed_vi": "string (Vietnamese with English keywords preserved)",
  "word_usage": [
    {
      "word": "string",
      "used_correctly": boolean,
      "context": "string (brief note on usage)"
    }
  ]
}
```

---

## Expected Response

```json
{
  "text_en": "The smartphone industry has become incredibly innovative in recent years, with companies competing to release devices with the most cutting-edge features. Modern smartphones are no longer just communication tools; they are powerful devices that enhance our daily lives in countless ways. The performance of today's flagship phones is remarkable, often rivaling that of laptops from just a few years ago. Manufacturers focus heavily on creating a seamless user interface that makes complex functionality feel intuitive and accessible. They integrate advanced cameras, AI assistants, and health tracking features into a single device. Each new generation brings improvements that enhance the overall user experience, from faster processors to more efficient batteries. The ability to integrate various services and applications has made smartphones indispensable in modern life.",
  
  "text_mixed_vi": "Ngành công nghiệp smartphone đã trở nên cực kỳ innovative trong những năm gần đây, với các công ty cạnh tranh để release các devices với những features cutting-edge nhất. Smartphones hiện đại không chỉ là công cụ liên lạc; chúng là những devices mạnh mẽ enhance cuộc sống hàng ngày của chúng ta theo vô số cách. Performance của các flagship phones ngày nay thật đáng kinh ngạc, thường sánh ngang với laptop từ vài năm trước. Các nhà sản xuất tập trung mạnh vào việc tạo ra một interface seamless khiến functionality phức tạp trở nên trực quan và dễ tiếp cận. Họ integrate camera tiên tiến, AI assistants, và tính năng theo dõi sức khỏe vào một device duy nhất. Mỗi thế hệ mới mang lại những cải tiến enhance trải nghiệm người dùng tổng thể, từ bộ xử lý nhanh hơn đến pin hiệu quả hơn. Khả năng integrate các dịch vụ và ứng dụng khác nhau đã khiến smartphones trở nên không thể thiếu trong cuộc sống hiện đại.",
  
  "word_usage": [
    {
      "word": "innovative",
      "used_correctly": true,
      "context": "Describes industry advancement"
    },
    {
      "word": "cutting-edge",
      "used_correctly": true,
      "context": "Modifies 'features' appropriately"
    },
    {
      "word": "device",
      "used_correctly": true,
      "context": "Used as noun, plural and singular forms"
    },
    {
      "word": "performance",
      "used_correctly": true,
      "context": "Refers to phone capabilities"
    },
    {
      "word": "interface",
      "used_correctly": true,
      "context": "User interface context"
    },
    {
      "word": "seamless",
      "used_correctly": true,
      "context": "Describes smooth user experience"
    },
    {
      "word": "enhance",
      "used_correctly": true,
      "context": "Verb form, used twice naturally"
    },
    {
      "word": "functionality",
      "used_correctly": true,
      "context": "Refers to features and capabilities"
    },
    {
      "word": "integrate",
      "used_correctly": true,
      "context": "Verb form, used twice in different contexts"
    }
  ]
}
```

---

## Validation Rules

1. **Word Count**: Must be within ±10% of target length
2. **All Words Used**: Every word in `wordList` must appear at least once
3. **Code-Switching**: Vietnamese translation must preserve English keywords
4. **Natural Flow**: Narrative must be coherent and engaging
5. **CEFR Alignment**: Language complexity matches specified level
6. **Thematic Coherence**: Content relates to topic and sub-topic

---

## Error Handling

**If words are missing**:
- Retry with explicit instruction to use ALL words
- List words that must be included

**If code-switching fails**:
- Provide example of correct code-switching format
- Emphasize that target words must remain in English

**If narrative is incoherent**:
- Increase temperature slightly (up to 1.2)
- Reduce word count requirement
- Simplify topic/sub-topic

---

## Tips for Better Results

1. **Word Order**: Present words in logical thematic groups
2. **Context Hints**: Include brief context for each word if needed
3. **Multiple Versions**: Generate 2-3 versions and select best
4. **Temperature Tuning**: Adjust based on creativity needs
   - 0.8-1.0: Balanced creativity and coherence
   - 1.0-1.2: More creative, varied narratives
   - 0.6-0.8: More structured, predictable narratives
