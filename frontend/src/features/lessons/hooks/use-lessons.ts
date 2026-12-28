"use client";

import { useQuery } from "@tanstack/react-query";
import { useSend } from "@/lib/hooks";
import * as api from "../api";

export const EDITOR = "lesson-editor";

export const usePreview = (id: number) => useQuery({ queryKey: ["preview", id], queryFn: () => api.getPreview(id) });
export const useEditorCourse = (id: number) => useQuery({ queryKey: [EDITOR, id], queryFn: () => api.getEditorCourse(id) });

/** Runs any change of the editor, then loads the course again. */
export const useEditorAction = () => useSend(EDITOR, (action: () => Promise<unknown>) => action());
