import { create } from "zustand";
import { api } from "@/lib/api";
import type { Assignment, QuestionType } from "@/types";

/* Form state  */

export interface CreateFormData {
  file: File | null;
  dueDate: Date | undefined;
  questionTypes: QuestionType[];
  additionalInstructions: string;
}

const defaultForm: CreateFormData = {
  file: null,
  dueDate: undefined,
  questionTypes: [
    { type: "Multiple Choice Questions", count: 4, marksEach: 1 },
    { type: "Short Questions", count: 3, marksEach: 2 },
  ],
  additionalInstructions: "",
};

/* Store  */

interface AppState {
  /* assignments list */
  assignments: Assignment[];
  loading: boolean;
  error: string | null;
  fetchAssignments: () => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;

  formData: CreateFormData;
  updateForm: (d: Partial<CreateFormData>) => void;
  resetForm: () => void;
  submitAssignment: () => Promise<string>;

  current: Assignment | null;
  currentLoading: boolean;
  fetchAssignment: (id: string) => Promise<void>;
  setCurrent: (a: Assignment) => void;
  regenerate: (id: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  
  assignments: [],
  loading: false,
  error: null,

  fetchAssignments: async () => {
    set({ loading: true, error: null });
    try {
      const data = await api.getAssignments();
      set({ assignments: data, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  deleteAssignment: async (id) => {
    await api.deleteAssignment(id);
    set((s) => ({
      assignments: s.assignments.filter((a) => a._id !== id),
    }));
  },

  /*  form  */
  formData: { ...defaultForm },

  updateForm: (d) =>
    set((s) => ({ formData: { ...s.formData, ...d } })),

  resetForm: () => set({ formData: { ...defaultForm } }),

  submitAssignment: async () => {
    const { formData } = get();
    const payload = {
      dueDate: formData.dueDate?.toISOString(),
      questionTypes: formData.questionTypes,
      additionalInstructions: formData.additionalInstructions,
    };
    const created = await api.createAssignment(
      payload,
      formData.file || undefined
    );
    set((s) => ({
      assignments: [created, ...s.assignments],
      formData: { ...defaultForm },
    }));
    return created._id as string;
  },

  current: null,
  currentLoading: false,

  fetchAssignment: async (id) => {
    set({ currentLoading: true });
    try {
      const data = await api.getAssignment(id);
      set({ current: data, currentLoading: false });
    } catch (e: any) {
      set({ error: e.message, currentLoading: false });
    }
  },

  setCurrent: (a) => set({ current: a }),

  regenerate: async (id) => {
    const data = await api.regenerateAssignment(id);
    set({ current: data });
  },
}));
