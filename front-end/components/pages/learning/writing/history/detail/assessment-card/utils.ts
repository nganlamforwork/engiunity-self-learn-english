import { SegmentFeedback } from "@/types/writing";
import { TextSegment } from "./types";

/**
 * Splits text into segments based on feedback spans.
 */
export function segmentText(content: string, feedback: SegmentFeedback[] | null | undefined): TextSegment[] {
  if (!feedback || feedback.length === 0) return [{ text: content }];

  const sortedFeedback = [...feedback].sort((a, b) => {
    const iconA = content.indexOf(a.span);
    const iconB = content.indexOf(b.span);
    return iconA - iconB;
  });

  const segments: TextSegment[] = [];
  let lastIndex = 0;

  sortedFeedback.forEach((f, idx) => {
    const startIndex = content.indexOf(f.span, lastIndex);
    if (startIndex === -1) return;

    // Add normal text before span
    if (startIndex > lastIndex) {
      segments.push({ text: content.substring(lastIndex, startIndex) });
    }

    // Add span text
    segments.push({
      text: f.span,
      feedback: f,
      index: idx + 1
    });

    lastIndex = startIndex + f.span.length;
  });

  // Add remaining text
  if (lastIndex < content.length) {
    segments.push({ text: content.substring(lastIndex) });
  }

  return segments;
}
