"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IntroForm, type IntroFormValues } from "@/components/forms/IntroForm";
import { QuestionnaireForm } from "@/components/forms/QuestionnaireForm";

export default function FormPage(): JSX.Element {
  const [introValues, setIntroValues] = useState<IntroFormValues | null>(null);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-steel-noise opacity-70 mix-blend-soft-light" />

      <div className="mx-auto flex max-w-5xl flex-col gap-8 lg:flex-row">
        <div className="flex-1">
          <AnimatePresence mode="wait">
            {!introValues ? (
              <IntroForm
                key="intro-form"
                onNext={(values) => {
                  setIntroValues(values);
                }}
              />
            ) : (
              <motion.div
                key="questionnaire"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.45, ease: [0.21, 0.8, 0.32, 1] }}
              >
                <QuestionnaireForm introValues={introValues} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="hidden w-full max-w-sm flex-col gap-4 lg:flex">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel relative overflow-hidden rounded-2xl border p-6"
          >
            <div className="relative z-10 space-y-3">
              <p className="field-label">Why this form</p>
              <h2 className="text-lg font-bold text-foreground">
                Industrial Talent Evaluation
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every answer you share helps us align your capabilities with our high-precision steel manufacturing environment.
              </p>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground font-medium">
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  <span>2-step intake with smart autosave</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  <span>Secure hiring pipeline routing</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1 w-1 rounded-full bg-primary" />
                  <span>Mobile & desktop optimized</span>
                </li>
              </ul>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel relative overflow-hidden rounded-2xl border p-6"
          >
            <div className="relative z-10 space-y-4">
              <p className="field-label">Your progress</p>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[0.65rem] font-bold tracking-widest uppercase">
                    <span className="text-muted-foreground">Basic Profile</span>
                    <span
                      className={
                        introValues ? "text-emerald-500" : "text-muted-foreground/60"
                      }
                    >
                      {introValues ? "Completed" : "Current Step"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: "20%" }}
                      animate={{ width: introValues ? "100%" : "50%" }}
                      transition={{ duration: 0.6, ease: [0.22, 0.8, 0.26, 0.94] }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[0.65rem] font-bold tracking-widest uppercase">
                    <span className="text-muted-foreground">Questionnaire</span>
                    <span className="text-muted-foreground/60">
                      {introValues ? "In Progress" : "Locked"}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-primary/30"
                      initial={{ width: "0%" }}
                      animate={{ width: introValues ? "30%" : "0%" }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                </div>

                <p className="text-[0.65rem] text-muted-foreground/80 font-medium leading-relaxed italic">
                  * Progress is saved locally. You can resume at any time.
                </p>
              </div>
            </div>
          </motion.div>
        </aside>
      </div>
    </div>
  );
}

