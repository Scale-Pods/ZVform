"use client";

import { Controller, type Control } from "react-hook-form";
import { motion } from "framer-motion";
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
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="w-full"
    >
      <div className="mb-6 text-center">
        <p className="text-[0.65rem] font-bold uppercase tracking-widest text-blue-500/80 mb-1">
          Question {index + 1} of {total}
        </p>
        <h2 className="text-xl font-bold text-white">
          {question.question}
        </h2>
      </div>

      <div className="space-y-6">
        <Controller
          name={fieldName}
          control={control}
          rules={{
            required: question.required ? "This field is required" : false
          }}
          render={({ field }) => {
            switch (question.type) {
              case "yesno":
                const val = field.value as { selection?: string; details?: string } | undefined;
                return (
                  <div className="flex flex-col gap-5">
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => field.onChange({ ...val, selection: "yes" })}
                        className={cn(
                          "flex-1 rounded-xl border h-12 text-sm font-bold transition-all duration-200 active:scale-95",
                          val?.selection === "yes"
                            ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                            : "border-slate-800 bg-[#161d2f]/50 text-slate-400 hover:border-blue-500/30 hover:bg-[#161d2f]"
                        )}
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => field.onChange({ ...val, selection: "no" })}
                        className={cn(
                          "flex-1 rounded-xl border h-12 text-sm font-bold transition-all duration-200 active:scale-95",
                          val?.selection === "no"
                            ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-900/40"
                            : "border-slate-800 bg-[#161d2f]/50 text-slate-400 hover:border-blue-500/30 hover:bg-[#161d2f]"
                        )}
                      >
                        No
                      </button>
                    </div>

                    {question.allowCustom && (
                      <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="text-[0.65rem] font-bold text-slate-500 uppercase tracking-widest ml-1">
                          Optional Details
                        </label>
                        <Textarea
                          placeholder="Type your answer or provide more context..."
                          className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 min-h-[100px] rounded-xl text-sm"
                          value={val?.details || ""}
                          onChange={(e) => field.onChange({ ...val, details: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                );
              case "textarea":
                return (
                  <div className="space-y-1.5">
                    <Textarea
                      placeholder={question.placeholder ?? "Type your response..."}
                      className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 min-h-[160px] rounded-xl"
                      hasError={!!error}
                      {...(field as any)}
                    />
                  </div>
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
                        className="block w-full cursor-pointer rounded-xl border-2 border-dashed border-slate-800 bg-[#161d2f]/30 px-4 py-12 text-center text-sm text-slate-500 hover:border-blue-500/50 hover:bg-[#161d2f]/50 transition-all duration-300"
                      />
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
                        <p className="font-bold text-slate-400 group-hover:text-blue-400 transition-colors">
                          {Array.isArray(field.value) && field.value.length > 0 
                            ? `${field.value.length} files selected` 
                            : "Upload your resume"}
                        </p>
                        <p className="text-[0.65rem] text-slate-600">
                          PDF, DOCX up to 10MB
                        </p>
                      </div>
                    </div>
                  </div>
                );
              case "radio":
              case "select":
                return (
                  <div className="grid grid-cols-1 gap-3">
                    {question.options?.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => field.onChange(option.value)}
                        className={cn(
                          "w-full rounded-xl border h-12 px-6 text-sm font-medium text-left transition-all duration-200 active:scale-[0.98]",
                          field.value === option.value
                            ? "border-blue-500 bg-blue-600/10 text-blue-400 shadow-lg shadow-blue-500/5"
                            : "border-slate-800 bg-[#161d2f]/50 text-slate-400 hover:border-blue-500/30 hover:bg-[#161d2f]"
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                );
              case "number":
              case "text":
              default:
                return (
                  <Input
                    placeholder={question.placeholder ?? "Type your answer"}
                    className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 h-12 rounded-xl"
                    hasError={!!error}
                    {...(field as any)}
                  />
                );
            }
          }}
        />

        {error && (
          <p className="text-[0.7rem] font-medium text-red-400 ml-1 mt-1">
            {error.message ?? "This field is required"}
          </p>
        )}
      </div>

      <div className="flex gap-3 mt-8">
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          disabled={index === 0}
          className="h-12 px-6 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl font-bold transition-all"
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={onNext}
          disabled={isSubmitting}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl transition-all shadow-lg shadow-blue-900/40"
        >
          {isLast ? "Complete Application" : "Next"}
        </Button>
      </div>
    </motion.section>
  );
}

