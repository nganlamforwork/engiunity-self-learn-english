import type { WritingTaskResponse } from "@/types/writing";

export function displayName(task: WritingTaskResponse): string {
  if (task.name?.trim()) return task.name;
  const prefix = task.taskType === "TASK_1" ? "Task 1" : "Task 2";
  return `${prefix}: ${task.topic}`.slice(0, 60);
}
