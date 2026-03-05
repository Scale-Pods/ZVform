"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import type { QuestionConfig, SubmissionPayload } from "@/lib/types/form";
import { QuestionRenderer, type QuestionFormValues } from "@/components/questions/QuestionRenderer";
import { useAutosaveForm } from "@/lib/hooks/useAutosaveForm";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { SuccessView } from "@/components/forms/SuccessView";

const baseQuestions: QuestionConfig[] = [
  {
    id: "q_intro",
    question: "Please introduce yourself briefly.",
    type: "textarea",
    required: true,
    placeholder: "Tell us about your background and key achievements..."
  },
  {
    id: "q_experience",
    question: "Do you have experience in this type of role?",
    type: "yesno",
    required: true,
    allowCustom: true
  },
  {
    id: "q_responsibilities",
    question: "What are your main responsibilities in your current or last job?",
    type: "textarea",
    required: true,
    placeholder: "Describe your core duties and impact..."
  },
  {
    id: "q_tools",
    question: "Do you have experience using the tools or systems required for this role?",
    type: "yesno",
    required: true,
    allowCustom: true
  },
  {
    id: "q_change_reason",
    question: "Why are you looking for a job change?",
    type: "textarea",
    required: true,
    placeholder: "Share your motivations for seeking a new opportunity..."
  },
  {
    id: "q_targets",
    question: "Are you comfortable working under targets or deadlines if required?",
    type: "yesno",
    required: true,
    allowCustom: true
  },
  {
    id: "q_challenge",
    question: "Can you share one challenge you faced at work and how you handled it?",
    type: "textarea",
    required: true,
    placeholder: "Describe the situation, your actions, and the outcome..."
  },
  {
    id: "q_location_hours",
    question: "Are you comfortable with the job location and working hours?",
    type: "yesno",
    required: true,
    allowCustom: true
  },
  {
    id: "q_salary_notice",
    question: "What is your current salary, expected salary, and notice period?",
    type: "textarea",
    required: true,
    placeholder: "E.g. Current: X, Expected: Y, Notice: Z days"
  },
  {
    id: "q_next_round",
    question: "If shortlisted, would you be available for the next round of interview?",
    type: "yesno",
    required: true,
    allowCustom: true
  }
];

const questionSchemaShape: Record<string, z.ZodTypeAny> = baseQuestions.reduce(
  (acc, q) => {
    if (q.type === "file") {
      acc[q.id] = z
        .array(z.instanceof(File))
        .optional()
        .or(z.undefined());
    } else if (q.type === "yesno" && q.allowCustom) {
      acc[q.id] = z.object({
        selection: z.string().min(1, "Please select Yes or No"),
        details: z.string().optional()
      });
    } else if (q.required) {
      acc[q.id] = z.string().min(1, "This field is required");
    } else {
      acc[q.id] = z.string().optional();
    }
    return acc;
  },
  {} as Record<string, z.ZodTypeAny>
);

const questionnaireSchema = z.object(questionSchemaShape);

export type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;

interface QuestionnaireFormProps {
  introValues: {
    name: string;
    email: string;
    role: string;
  };
}

export function QuestionnaireForm({
  introValues
}: QuestionnaireFormProps): JSX.Element {
  const [stepIndex, setStepIndex] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const form = useForm<QuestionnaireFormValues>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: {},
    mode: "onBlur"
  });

  useAutosaveForm({ form, storageKey: "zv-questionnaire-form" });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues
  } = form;

  const isLast = stepIndex === baseQuestions.length - 1;

  const onNext = async (): Promise<void> => {
    const values = getValues();
    const currentQuestion = baseQuestions[stepIndex];
    const fieldName = currentQuestion.id as keyof QuestionnaireFormValues;

    try {
      await questionnaireSchema
        .pick({ [fieldName]: true } as any)
        .parseAsync({ [fieldName]: values[fieldName] });
      if (!isLast) {
        setStepIndex((prev) => prev + 1);
      } else {
        void handleSubmit(onSubmit)();
      }
    } catch {
      // errors handled by RHF
    }
  };

  const onBack = (): void => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  };

  const onSubmit = async (values: QuestionnaireFormValues): Promise<void> => {
    setStatus("submitting");
    setErrorMessage(null);

    const answers = baseQuestions.map((q) => {
      const raw = values[q.id];
      let answer = "";
      
      if (q.type === "yesno") {
        const val = raw as { selection?: string; details?: string };
        const selection = val?.selection || "None";
        const details = val?.details?.trim();
        answer = details ? `${selection} - ${details}` : selection;
      } else if (Array.isArray(raw)) {
        answer = raw.map(String).join(", ");
      } else if (raw != null) {
        answer = String(raw);
      }
      
      return {
        question: q.question,
        answer
      };
    });

    const payload: SubmissionPayload = {
      name: introValues.name,
      email: introValues.email,
      role: introValues.role,
      answers,
      files: []
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Failed to submit form");
      }

      setStatus("success");
      window.localStorage.setItem("zv-form-submitted", "true");
      window.localStorage.removeItem("zv-intro-form");
      window.localStorage.removeItem("zv-questionnaire-form");
    } catch (error) {
      console.error(error);
      setStatus("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting."
      );
    }
  };

  if (status === "success") {
    return <SuccessView />;
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div className="glass-panel relative overflow-hidden rounded-3xl border border-blue-900/30 bg-[#0a0f1c]/80 backdrop-blur-xl p-8 shadow-2xl">
        <AnimatePresence mode="wait">
          <QuestionRenderer
            key={baseQuestions[stepIndex].id}
            question={baseQuestions[stepIndex]}
            index={stepIndex}
            total={baseQuestions.length}
            control={control as any}
            errors={errors as any}
            onNext={onNext}
            onBack={onBack}
            isLast={isLast}
            isSubmitting={isSubmitting}
          />
        </AnimatePresence>

        {status === "submitting" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0a101f]/80 backdrop-blur-sm"
          >
            <Loader2 className="h-10 w-10 animate-spin text-blue-500 mb-4" />
            <p className="text-white font-bold tracking-tight">
              Submitting Application...
            </p>
          </motion.div>
        )}

        {status === "error" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center"
          >
            <TriangleAlert className="h-8 w-8 text-red-500" />
            <div>
              <p className="text-sm font-bold text-red-400">
                Submission Error
              </p>
              <p className="text-xs text-red-400/80 mt-1">
                {errorMessage}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => handleSubmit(onSubmit)()}
              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
            >
              Try Again
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
