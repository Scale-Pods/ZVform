import { Controller, type Control } from "react-hook-form";
import { motion } from "framer-motion";
import { Toggle } from "@/components/ui/toggle";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { QuestionConfig } from "@/lib/types/form";
import { cn } from "@/components/ui/utils";

export interface QuestionFormValues {
  [key: string]: unknown;
}

interface QuestionRendererProps {
  question: QuestionConfig;
  index: number;
  total: number;
  control: Control<QuestionFormValues>;
  errors: Record<string, { message?: string } | undefined>;
  onNext: () => void;
  onBack: () => void;
  isLast: boolean;
  isSubmitting: boolean;
}

export function QuestionRenderer({
  question,
  index,
  total,
  control,
  errors,
  onNext,
  onBack,
  isLast,
  isSubmitting
}: QuestionRendererProps): JSX.Element {
  const fieldName = question.id;
  const error = errors[fieldName];

  return (
    <motion.section
      key={question.id}
      layout
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -32 }}
      transition={{ duration: 0.38, ease: [0.21, 0.8, 0.32, 1] }}
      className="glass-panel relative overflow-hidden rounded-2xl border"
    >
      <div className="relative z-10 p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="field-label mb-1">
              Step 2 of 2 · Question {index + 1}/{total}
            </p>
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              {question.question}
            </h2>
            {question.placeholder && (
              <p className="mt-1 text-sm text-muted-foreground">
                {question.placeholder}
              </p>
            )}
          </div>
          <div className="logo-container hidden items-center gap-2 rounded-full border bg-white px-3 py-1.5 text-[0.6rem] tracking-[0.15em] text-slate-900 font-bold sm:inline-flex shadow-sm">
            <img
              src="https://zvsteels.com/assets/img/zv_logo.png"
              alt=""
              className="h-3 w-3 object-contain"
            />
            <span>INDUSTRIAL FIT CHECK</span>
          </div>
        </div>

        <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-muted/50">
          <motion.div
            className="h-full rounded-full bg-primary"
            initial={{ width: `${(index / total) * 100}%` }}
            animate={{ width: `${((index + 1) / total) * 100}%` }}
            transition={{ duration: 0.45, ease: [0.22, 0.8, 0.26, 0.94] }}
          />
        </div>

        <div className="space-y-8">
          <Controller
            name={fieldName}
            control={control}
            rules={{
              required: question.required ? "This field is required" : false
            }}
            render={({ field }) => {
              switch (question.type) {
                case "yesno":
                  return (
                    <div className="flex flex-wrap items-center gap-6">
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => field.onChange("yes")}
                          className={cn(
                            "rounded-xl border px-6 py-2.5 text-[0.7rem] font-bold tracking-widest uppercase transition-all duration-200 active:scale-95",
                            field.value === "yes"
                              ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                              : "border-input bg-background/50 text-muted-foreground hover:border-primary/50 hover:bg-background hover:text-foreground"
                          )}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => field.onChange("no")}
                          className={cn(
                            "rounded-xl border px-6 py-2.5 text-[0.7rem] font-bold tracking-widest uppercase transition-all duration-200 active:scale-95",
                            field.value === "no"
                              ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                              : "border-input bg-background/50 text-muted-foreground hover:border-primary/50 hover:bg-background hover:text-foreground"
                          )}
                        >
                          No
                        </button>
                      </div>
                      <span className="text-xs font-medium text-muted-foreground italic">
                        {field.value === "yes" ? "Selection: Confirmed" : field.value === "no" ? "Selection: Declined" : "Awaiting selection…"}
                      </span>
                    </div>
                  );
                case "textarea":
                  return (
                    <div className="space-y-1.5">
                      <Textarea
                        placeholder="Share your detailed response here..."
                        className="glass-input min-h-[120px]"
                        hasError={!!error}
                        {...(field as any)}
                      />
                    </div>
                  );
                case "number":
                  return (
                    <Input
                      type="number"
                      className="glass-input"
                      placeholder={question.placeholder ?? "Enter numerical value"}
                      hasError={!!error}
                      {...(field as any)}
                    />
                  );
                case "file":
                  return (
                    <div className="space-y-3">
                      <div className="relative group">
                        <input
                          type="file"
                          multiple
                          onChange={(event) => {
                            const fileList = event.target.files;
                            if (!fileList) {
                              field.onChange([]);
                              return;
                            }
                            const files = Array.from(fileList);
                            field.onChange(files);
                          }}
                          className="block w-full cursor-pointer rounded-xl border border-dashed border-input bg-background/30 px-4 py-8 text-[0.65rem] text-muted-foreground shadow-inner hover:border-primary/50 hover:bg-background/50 transition-all duration-300"
                        />
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
                          <p className="font-bold uppercase tracking-widest text-muted-foreground/60 group-hover:text-primary transition-colors">
                            {Array.isArray(field.value) && field.value.length > 0 ? `${field.value.length} files selected` : "Click to upload credentials"}
                          </p>
                          <p className="text-[0.6rem] text-muted-foreground/40 italic">
                            PDF, DOCX up to 10MB
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                case "radio":
                case "select":
                  return (
                    <div className="flex flex-wrap gap-3">
                      {question.options?.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => field.onChange(option.value)}
                          className={cn(
                            "relative overflow-hidden rounded-full border px-5 py-2.5 text-[0.65rem] font-bold uppercase tracking-[0.12em] transition-all duration-200 active:scale-95",
                            field.value === option.value
                              ? "border-primary bg-primary text-primary-foreground shadow-md"
                              : "border-input bg-background/50 text-muted-foreground hover:border-primary/50 hover:bg-background"
                          )}
                        >
                          <span>{option.label}</span>
                        </button>
                      ))}
                      {question.allowCustom && (
                        <Input
                          className="mt-2 min-w-[240px] glass-input"
                          placeholder="Please specify…"
                          hasError={!!error}
                          onChange={(event) =>
                            field.onChange(event.target.value)
                          }
                        />
                      )}
                    </div>
                  );
                case "custom":
                case "text":
                default:
                  return (
                    <Input
                      placeholder={question.placeholder ?? "Type your answer"}
                      hasError={!!error}
                      {...(field as any)}
                    />
                  );
              }
            }}
          />

          {error && (
            <p className="text-xs text-red-400">
              {error.message ?? "This field is required"}
            </p>
          )}
        </div>

        <div className="steel-divider my-6" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.2)]" />
            Responses autosave securely as you type.
          </div>
          <div className="flex flex-row-reverse gap-3 sm:flex-row">
            <Button
              type="button"
              onClick={onNext}
              disabled={isSubmitting}
              className="min-w-[120px]"
            >
              <span>{isLast ? "Submit application" : "Next question"}</span>
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={onBack}
              className="min-w-[96px]"
            >
              <span>Back</span>
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

