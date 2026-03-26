"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserSupabase } from "@/lib/supabase/client";
import {
  StepOneDraft,
  StepTwoDraft,
  StepThreeDraft,
  StepFourDraft,
  useDraftStore,
} from "../zustandDataStore/useAddFrameworkDraftStore";
import styles from "../add-framework.module.css";

function checkMissingFields(stepOne: StepOneDraft, stepTwo: StepTwoDraft) {
  let content = []; // Stores invalid field divs to present to user
  if (stepOne.submissionMode === "existing") {
    if (stepOne.existingFrameworkId.length === 0) {
      content.push(<h2>In Step 1: Missing Select Existing Framework</h2>);
    }
  } else if (stepOne.submissionMode === "new") {
    if (stepOne.newFrameworkName.length === 0) {
      content.push(<h2>In Step 1: Missing Framework Name</h2>);
    }
    if (stepOne.newFrameworkType.length === 0) {
      content.push(<h2>In Step 1: Missing Framework Type</h2>);
    }
    if (stepOne.newFrameworkAccess.length === 0) {
      content.push(<h2>In Step 1: Missing Select Access Model</h2>);
    }
    // Regulatory Authority
    if (
      stepOne.authorityMode === "existing" &&
      stepOne.existingAuthorityId.length === 0
    ) {
      content.push(<h2>In Step 1: Missing Select Existing Authority</h2>);
    } else if (
      stepOne.authorityMode === "new" &&
      stepOne.newAuthorityName.length === 0
    ) {
      content.push(<h2>In Step 1: Missing Regulatory Authority Name</h2>);
    }
    // Framework dependency
    if (stepOne.frameWorkDependency) {
      if (stepOne.frameWorkDependencyId.length === 0) {
        content.push(<h2>In Step 1: Missing Select FrameWork Dependency</h2>);
      }

      if (stepOne.frameWorkDependencyType.length === 0) {
        content.push(
          <h2>In Step 1: Missing Select FrameWork Dependency Type</h2>,
        );
      }
    }
  }

  if (stepOne.versionLabel.length === 0) {
    content.push(<h2>In Step 1: Missing Version label</h2>);
  }
  if (stepOne.regulatoryStatus.length === 0) {
    content.push(<h2>In Step 1: Missing Select Regulatory Status</h2>);
  }

  if (stepTwo.addDocument) {
    if (stepTwo.documentTitle.length === 0) {
      content.push(<h2>In Step 2: Missing Document Title</h2>);
    }
    if (stepTwo.websiteUrl.length === 0) {
      content.push(<h2>In Step 2: Missing Document Website Link</h2>);
    }
  }

  return content;
}

function nullIfEmpty(value: string) {
  if (value.length === 0) return null;
  return value;
}

function formulateProcedurePayload(
  stepOne: StepOneDraft,
  stepTwo: StepTwoDraft,
  stepThree: StepThreeDraft,
  stepFour: StepFourDraft,
) {
  const payload = {
    new_framework: stepOne.submissionMode === "new",
    new_authority: stepOne.authorityMode === "new",
    new_authority_data: {
      // In stored procedure return new id into authority_id, else set to existing_authority_id
      name: stepOne.newAuthorityName,
      website: nullIfEmpty(stepOne.newAuthorityWebsite),
      email: nullIfEmpty(stepOne.newAuthorityContactEmail),
      phone: nullIfEmpty(stepOne.newAuthorityContactPhone),
      address: nullIfEmpty(stepOne.newAuthorityAddress),
    },
    new_framework_data: {
      name: stepOne.newFrameworkName,
      type: stepOne.newFrameworkType,
      access: stepOne.newFrameworkAccess,
      short_description: nullIfEmpty(stepOne.newFrameworkShortDescription),
      long_description: nullIfEmpty(stepOne.newFrameworkDescription),
      key_requirements: stepOne.newFrameworkKeyRequirements
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
      existing_authority_id:
        stepOne.authorityMode === "existing"
          ? stepOne.existingAuthorityId
          : null,
      hasDependency: stepOne.frameWorkDependency, // true, then procedure inserts below
      dependencyId: stepOne.frameWorkDependencyId,
      dependencyType: stepOne.frameWorkDependencyType,
      dependencyDescription: nullIfEmpty(
        stepOne.frameWorkDependencyDescription,
      ),
    },
    existing_framework_data: {
      id:
        stepOne.submissionMode === "existing"
          ? stepOne.existingFrameworkId
          : null,
    },
    framework_version_data: {
      version_label: stepOne.versionLabel,
      regulation_status: stepOne.regulatoryStatus,
      effective_date: stepOne.effectiveDate,
      is_current: stepOne.isCurrent, // If true update all with same parent id to false.
    },
    add_document: stepTwo.addDocument,
    document_data: {
      title: stepTwo.documentTitle,
      type: nullIfEmpty(stepTwo.fileType),
      website_url: stepTwo.websiteUrl,
      storage_url: nullIfEmpty(stepTwo.storageUrl), // We don't store anything in current implementation
      language: nullIfEmpty(stepTwo.language),
      published_date: nullIfEmpty(stepTwo.publicationDate),
    },
    junction_tables: {
      ...stepThree,
    },
    nist_junction: {
      ...stepFour,
    },
  };
  return payload;
}

export default function ReviewForm() {
  const router = useRouter();

  // Retrieve draft data.
  const stepOne = useDraftStore((state) => state.stepOne);
  const stepTwo = useDraftStore((state) => state.stepTwo);
  const stepThree = useDraftStore((state) => state.stepThree);
  const stepFour = useDraftStore((state) => state.stepFour);
  const resetDraft = useDraftStore((state) => state.resetDraft);

  // State
  const [isLoading, setIsLoading] = useState(false);

  // Final checks before submission
  const missingFields = checkMissingFields(stepOne, stepTwo);

  if (missingFields.length !== 0) {
    const display = missingFields.map((value, index) => {
      return <div key={index}>{value}</div>;
    });
    return <div className={styles.missingFields}>{display}</div>;
  }

  const onSubmit = async (event: React.SubmitEvent) => {
    event.preventDefault();
    setIsLoading(true);

    const supabase = getBrowserSupabase();
    const payload = formulateProcedurePayload(
      stepOne,
      stepTwo,
      stepThree,
      stepFour,
    );

    // Sending payload
    try {
      const { data, error } = await supabase.rpc("handle_new_framework", {
        payload: payload,
      });
      if (error) {
        throw error;
      }
      alert(`Successfully Submitted Framework: ${data}`);
      console.log("Successfully Submitted Framework:", data);
      resetDraft();
      router.push("/dashboard/add-framework");
    } catch (error: any) {
      alert(`Submission failed: ${error?.message} ${error?.hint}`);
      console.error("Submission failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className={styles.formCard} onSubmit={onSubmit}>
      <div>
        <h2>
          You're good to submit! You can go back to previous steps to review
          before submission.
        </h2>
        <p>
          Note: If submission is suscessful you will be redirected to the start.
          Else an error Message will be displayed.
        </p>
      </div>
      {isLoading && (
        <div className={`${styles.buttonWrapper}`}>
          <h2>Attemping to submit!</h2>{" "}
        </div>
      )}
      {!isLoading && (
        <div className={`${styles.buttonWrapper}`}>
          <button className={styles.primaryButton} type="submit">
            Submit
          </button>
        </div>
      )}
    </form>
  );
}
