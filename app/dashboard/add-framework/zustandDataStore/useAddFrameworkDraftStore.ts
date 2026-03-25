"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SubmissionMode = "existing" | "new";
export type AuthorityMode = "none" | "existing" | "new";

/* useDraftStore allows for easier state management through custom hooks,
   through zustand library.
   - It hydrates all fields in multi-step form with empty default values.
   - Persist State to local storage. Updates through set.
   https://zustand.docs.pmnd.rs/reference/middlewares/persist
*/

export interface StepOneDraft {
  submissionMode: SubmissionMode;
  existingFrameworkId: string;
  existingFrameworkName: string;
  newFrameworkName: string;
  newFrameworkType: string;
  newFrameworkAccess: string;
  newFrameworkShortDescription: string;
  newFrameworkDescription: string;
  newFrameworkKeyRequirements: string;
  authorityMode: AuthorityMode;
  existingAuthorityId: string;
  existingAuthorityName: string;
  newAuthorityName: string;
  newAuthorityWebsite: string;
  newAuthorityContactEmail: string;
  newAuthorityContactPhone: string;
  newAuthorityAddress: string;
  frameWorkDependency: boolean;
  frameWorkDependencyId: string;
  frameWorkDependencyName: string;
  frameWorkDependencyType: string;
  frameWorkDependencyDescription: string;
  versionLabel: string;
  regulatoryStatus: string;
  effectiveDate: string;
  isCurrent: boolean;
}

export interface StepTwoDraft {
  addDocument: boolean;
  documentTitle: string;
  fileType: string;
  websiteUrl: string;
  storageUrl: string; // We don't store anything in current implementation
  language: string;
  publicationDate: string;
}

export interface StepThreeDraft {
  jurisdiction: string[]; // List of selected ids
  industry: string[]; // List of selected ids
  sector: string[]; // List of selected ids
  compliance: string[]; // List of selected ids
  attributes: string[]; // List of selected ids
}

export type StepThreeKey = keyof StepThreeDraft;

export interface subcategory {
  name: string;
  reference: string;
}

export interface StepFourDraft {
  subcategories: subcategory[];
}

// State/Data
export interface DraftState {
  stepOne: StepOneDraft;
  stepTwo: StepTwoDraft;
  stepThree: StepThreeDraft;
  stepFour: StepFourDraft;
}

// Extends to add logic
interface DraftStateStore extends DraftState {
  hasHydrated: boolean;
  setStepOne: (partialUpdate: Partial<StepOneDraft>) => void;
  setStepTwo: (partialUpdate: Partial<StepTwoDraft>) => void;
  setStepThree: (key: StepThreeKey, newId: string) => void;
  setStepFour: (mapping: subcategory) => void;
  setStepFourValue: (mapping: subcategory) => void;
  resetDraft: () => void;
  setHasHydrated: (value: boolean) => void;
}

const defaultStepOneDraft: StepOneDraft = {
  submissionMode: "new",
  existingFrameworkId: "",
  existingFrameworkName: "",
  newFrameworkName: "",
  newFrameworkType: "",
  newFrameworkAccess: "",
  newFrameworkShortDescription: "",
  newFrameworkDescription: "",
  newFrameworkKeyRequirements: "",
  authorityMode: "none",
  existingAuthorityId: "",
  existingAuthorityName: "",
  newAuthorityName: "",
  newAuthorityWebsite: "",
  newAuthorityContactEmail: "",
  newAuthorityContactPhone: "",
  newAuthorityAddress: "",
  frameWorkDependency: false,
  frameWorkDependencyId: "",
  frameWorkDependencyName: "",
  frameWorkDependencyType: "",
  frameWorkDependencyDescription: "",
  versionLabel: "",
  regulatoryStatus: "",
  effectiveDate: "",
  isCurrent: true,
};

const defaultStepTwoDraft: StepTwoDraft = {
  addDocument: false,
  documentTitle: "",
  fileType: "",
  websiteUrl: "",
  storageUrl: "", // We don't store anything in current implementation
  language: "",
  publicationDate: "",
};

const defaultStepThreeDraft: StepThreeDraft = {
  jurisdiction: [],
  industry: [],
  sector: [],
  compliance: [],
  attributes: [],
};

const defaultStepFourDraft: StepFourDraft = {
  subcategories: [],
};

const defaultDraftState: DraftState = {
  stepOne: defaultStepOneDraft,
  stepTwo: defaultStepTwoDraft,
  stepThree: defaultStepThreeDraft,
  stepFour: defaultStepFourDraft,
};

// Global client-side state container hook function
export const useDraftStore = create<DraftStateStore>()(
  persist(
    (set) => ({
      // Hydrates with default values
      ...defaultDraftState,
      hasHydrated: false,

      // setStep(One-Two) Merges partial update to saved state.
      setStepOne: (partialUpdate) =>
        set((state) => ({
          stepOne: {
            ...state.stepOne,
            ...partialUpdate,
          },
        })),

      setStepTwo: (partialUpdate) =>
        set((state) => ({
          stepTwo: {
            ...state.stepTwo,
            ...partialUpdate,
          },
        })),

      // Step three is generic merge into given array (key) & id.
      setStepThree: (key, newId) =>
        set((state) => {
          // Adds if not exists, else remove
          const current = state.stepThree[key];
          const exists = current.includes(newId);
          return {
            stepThree: {
              ...state.stepThree,
              [key]: exists
                ? current.filter((id) => id !== newId)
                : [...current, newId],
            },
          };
        }),

      // set step four adds subcategory if not apart of state. Else removes it.
      setStepFour: (newMappedSubcategory) =>
        set((state) => {
          const current = state.stepFour.subcategories;
          const exists = current.some(
            (subCategory) => subCategory.name === newMappedSubcategory.name,
          );
          return {
            stepFour: {
              ...state.stepFour,
              subcategories: exists
                ? current.filter(
                    (subCategory) =>
                      subCategory.name !== newMappedSubcategory.name,
                  )
                : [...current, newMappedSubcategory],
            },
          };
        }),

      // Updates reference of name if it exists
      setStepFourValue: (updateSubcategory) =>
        set((state) => ({
          stepFour: {
            ...state.stepFour,
            subcategories: state.stepFour.subcategories.map((sub) =>
              sub.name === updateSubcategory.name
                ? { ...sub, reference: updateSubcategory.reference }
                : sub,
            ),
          },
        })),

      // Sets local storage to default values
      resetDraft: () =>
        set({
          ...defaultDraftState,
        }),

      //
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "framework-draft",
      storage: createJSONStorage(() => localStorage),
      // Store only data
      partialize: (state) => ({
        stepOne: state.stepOne,
        stepTwo: state.stepTwo,
        stepThree: state.stepThree,
        stepFour: state.stepFour,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
