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

const baseQuestions: QuestionConfig[] = [
  {
    id: "q1_experience",
    question: "Do you have experience in this type of role?",
    type: "yesno",
    required: true
  },
  {
    id: "q2_responsibilities",
    question:
      "Have you handled similar responsibilities as mentioned in the job description?",
    type: "yesno",
    required: true
  },
  {
    id: "q3_location",
    question: "Are you comfortable working in our job location?",
    type: "yesno",
    required: true
  },
  {
    id: "q4_hours",
    question: "Are you comfortable with the working hours mentioned?",
    type: "yesno",
    required: true
  },
  {
    id: "q5_targets",
    question:
      "Are you willing to work under targets or deadlines (if applicable)?",
    type: "yesno",
    required: true
  },
  {
    id: "q6_notice",
    question: "Are you currently serving a notice period?",
    type: "yesno",
    required: true
  },
  {
    id: "q7_joining",
    question: "Can you join within the required time frame?",
    type: "yesno",
    required: true
  },
  {
    id: "q8_salary",
    question:
      "Are you comfortable with the salary range offered for this position?",
    type: "yesno",
    required: true
  },
  {
    id: "q9_interview",
    question:
      "Are you open to attending an in-person or video interview in the next round?",
    type: "yesno",
    required: true
  },
  {
    id: "q10_comment",
    question: "Anything else we should know about your profile?",
    type: "textarea",
    required: false,
    placeholder: "Share specific achievements, preferences, or expectations."
  },
  {
    id: "q11_resume",
    question: "Upload your resume or relevant documents.",
    type: "file",
    required: false,
    placeholder: "PDF, DOCX or similar formats are preferred."
  }
];

const questionSchemaShape: Record<string, z.ZodTypeAny> = baseQuestions.reduce(
  (acc, q) => {
    if (q.type === "file") {
      acc[q.id] = z
        .array(z.instanceof(File))
        .optional()
        .or(z.undefined());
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
    if (stepIndex === 0) return;
    setStepIndex((prev) => prev - 1);
  };

  const onSubmit = async (values: QuestionnaireFormValues): Promise<void> => {
    setStatus("submitting");
    setErrorMessage(null);

    const filesField = values["q11_resume"] as unknown;
    const files = Array.isArray(filesField) ? (filesField as File[]) : [];

    const answers = baseQuestions
      .filter((q) => q.id !== "q11_resume")
      .map((q) => {
        const raw = values[q.id];
        let answer = "";
        if (Array.isArray(raw)) {
          answer = raw.map(String).join(", ");
        } else if (raw instanceof FileList) {
          answer = Array.from(raw)
            .map((f) => f.name)
            .join(", ");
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
      files: files.map((file) => file.name)
    };

    try {
      const body = new FormData();
      body.append("json", JSON.stringify(payload));
      files.forEach((file) => {
        body.append("files", file, file.name);
      });

      const res = await fetch("/api/submit", {
        method: "POST",
        body
      });

      if (!res.ok) {
        throw new Error("Failed to submit form");
      }

      setStatus("success");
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
    return (
      <motion.section
        layout
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-xl"
      >
        <div className="glass-panel overflow-hidden rounded-2xl border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
          <div className="relative p-8 text-center">
            <div className="mb-6 flex justify-center">
              <img
                src="https://zvsteels.com/assets/img/zv_logo.png"
                alt="ZV Steels"
                className="h-12 w-12 object-contain"
              />
            </div>
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
              className="mb-6 flex justify-center"
            >
              <div className="relative">
                <div className="h-16 w-16 rounded-full bg-emerald-500/10" />
                <CheckCircle2 className="absolute inset-0 m-auto h-10 w-10 text-emerald-500" />
              </div>
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground">
              Application Received
            </h2>
            <p className="mt-3 text-sm text-muted-foreground font-medium leading-relaxed max-w-sm mx-auto">
              Thank you for your interest in ZV Steels. Your responses have been securely captured and routed to our hiring pipeline.
            </p>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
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
          isSubmitting={isSubmitting || status === "submitting"}
        />
      </AnimatePresence>

      {status === "submitting" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel flex items-center gap-3 rounded-xl border border-primary/30 px-4 py-3 text-xs text-foreground font-medium"
        >
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <p>Submitting your responses to our secure evaluation pipeline…</p>
        </motion.div>
      )}

      {status === "error" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel flex items-center justify-between gap-3 rounded-xl border border-destructive/50 bg-destructive/10 px-4 py-3 text-xs text-foreground"
        >
          <div className="flex items-center gap-2 font-medium text-destructive">
            <TriangleAlert className="h-4 w-4" />
            <p>{errorMessage}</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setStatus("idle");
              setErrorMessage(null);
            }}
          >
            Try again
          </Button>
        </motion.div>
      )}
    </div>
  );
}

