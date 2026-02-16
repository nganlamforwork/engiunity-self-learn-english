import { apiClient } from '@/lib/api-client';
import { formatCSVCell } from '@/lib/utils';
import { SpeakingSimulationSession } from '@/types/speaking-simulation';

export const speakingSimulationService = {
  /**
   * Fetches full session details.
   */
  getSessionDetails: async (id: string): Promise<SpeakingSimulationSession> => {
    const response = await apiClient.get<SpeakingSimulationSession>(`/api/v1/speaking/simulation/sessions/${id}`);
    return response.data;
  },

  /**
   * Logic to format session data into a CSV Blob.
   */
  generateCsvBlob: (session: SpeakingSimulationSession): Blob | null => {
    const content = session.fullContent;
    if (!content) return null;

    const rows: string[][] = [
      ["Topic", "Subtopic", "Part Number", "Question content"]
    ];

    // Part 1
    if (content.part1?.questions) {
      content.part1.questions.forEach((q) => {
        rows.push([
          session.part1Topic || "",
          session.part1Subtopic || "",
          "1",
          q.questionText
        ]);
      });
    }

    // Part 2
    if (content.part2?.cueCard) {
      const cueCard = content.part2.cueCard;
      const combinedCueCard = [
        cueCard.instructions,
        ...cueCard.bulletPoints.map(point => `- ${point}`)
      ].join("\n");

      rows.push([
        session.part2And3Topic || "",
        session.part2And3Subtopic || "",
        "2",
        combinedCueCard
      ]);
    }

    // Part 3
    if (content.part3?.questions) {
      content.part3.questions.forEach((q) => {
        rows.push([
          session.part2And3Topic || "",
          session.part2And3Subtopic || "",
          "3",
          q.questionText
        ]);
      });
    }

    // Join headers and rows with BOM for Excel compatibility
    const csvContent = '\uFEFF' + rows
      .map(row => row.map(cell => formatCSVCell(cell)).join(","))
      .join("\n");

    return new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  }
};
