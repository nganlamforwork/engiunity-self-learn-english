import { PartStatus, SpeakingSimulationSession } from "@/types/speaking-simulation";

/**
 * Determines the next appropriate part to navigate to.
 * Returns the first selected part that is not yet marked as finished.
 * If all selected parts are marked, returns the first selected part.
 */
export function getNextInProgressPart(session: SpeakingSimulationSession): number {
  const statuses = [session.part1Status, session.part2Status, session.part3Status];
  
  // Find first selected part that isn't MARKED
  for (let i = 1; i <= 3; i++) {
    if (session.selectedParts[i] && statuses[i - 1] !== PartStatus.MARKED) {
      return i;
    }
  }
  
  // Fallback: Return first selected part if all are marked
  for (let i = 1; i <= 3; i++) {
    if (session.selectedParts[i]) return i;
  }
  
  return 1;
}

/**
 * Returns the path for a specific speaking part execution.
 */
export function getPartPath(sessionId: string, partNumber: number): string {
  return `/learning/speaking/simulation/sessions/${sessionId}/part-${partNumber}`;
}

/**
 * Finds the next selected part that is not yet DONE or MARKED.
 * Useful for redirection after completing a part.
 */
export function getNextPartToExecute(session: SpeakingSimulationSession, currentPartNumber: number): number | null {
  const statuses = [session.part1Status, session.part2Status, session.part3Status];
  
  // Check parts after currentPartNumber
  for (let i = currentPartNumber + 1; i <= 3; i++) {
    if (session.selectedParts[i] && statuses[i - 1] === PartStatus.PENDING || statuses[i - 1] === PartStatus.DOING) {
      return i;
    }
  }
  
  // Also check parts before currentPartNumber in case user skipped some
  for (let i = 1; i < currentPartNumber; i++) {
    if (session.selectedParts[i] && statuses[i - 1] === PartStatus.PENDING || statuses[i - 1] === PartStatus.DOING) {
      return i;
    }
  }
  
  return null;
}
