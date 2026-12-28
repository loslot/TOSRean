"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";
import type { Answer } from "../types";

export const useQuiz = (courseId: number) => useQuery({ queryKey: ["quiz", courseId], queryFn: () => api.getQuiz(courseId) });
export const useStartAttempt = (courseId: number) => useMutation({ mutationFn: () => api.startAttempt(courseId) });

/** Grades the attempt, then loads the correct answers. */
export function useSubmitAttempt(attemptId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (answers: Answer[]) => {
      const score = await api.submitAttempt(attemptId, answers);
      return { score, questions: await api.getReview(attemptId, answers) };
    },
    // The attempt also changes the progress, the certificates and the AI lock.
    onSuccess: () => client.invalidateQueries({ predicate: ({ queryKey }) => queryKey[0] !== "me" }),
  });
}

export const useBuilder = (courseId: number) => useQuery({ queryKey: ["quiz-builder", courseId], queryFn: () => api.getBuilder(courseId) });

/** Runs any change of the builder, then loads the quiz again. */
export const useBuilderAction = () => useSend("quiz-builder", (action: () => Promise<unknown>) => action());
