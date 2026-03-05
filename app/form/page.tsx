"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IntroForm, type IntroFormValues } from "@/components/forms/IntroForm";
import { QuestionnaireForm } from "@/components/forms/QuestionnaireForm";
import { SuccessView } from "@/components/forms/SuccessView";

export default function FormPage(): JSX.Element {
  const [introValues, setIntroValues] = useState<IntroFormValues | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => {
    const submitted = localStorage.getItem("zv-form-submitted") === "true";
    if (submitted) {
      setHasSubmitted(true);
    }
  }, []);

  if (hasSubmitted) {
    return (
      <main className="min-h-screen flex items-center justify-center py-12 px-4 relative overflow-hidden">
        {/* Background Glows matching the image */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] -z-10" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px] -z-10" />
        <div className="w-full max-w-2xl z-10">
          <SuccessView />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Background Glows matching the image */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-96 h-96 bg-blue-600/5 rounded-full blur-[120px] -z-10" />
      
      <div className="w-full max-w-4xl z-10 transition-all duration-500">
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
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <QuestionnaireForm introValues={introValues} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

