import { SegmentFeedback } from "@/types/writing";

export interface TextSegment {
  text: string;
  feedback?: SegmentFeedback;
  index?: number;
}
