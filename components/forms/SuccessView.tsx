"use client";

import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

export function SuccessView(): JSX.Element {
  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-2xl px-4"
    >
      {/* Logo Header */}
      <div className="mb-12 flex justify-center">
        <img
          src="https://zvsteels.com/assets/img/zv_logo.png"
          alt="ZV Logo"
          className="h-24 w-24 object-contain mix-blend-lighten"
        />
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl border border-blue-900/30 bg-[#0a0f1c]/80 backdrop-blur-xl p-12 text-center shadow-2xl">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="mb-8 flex justify-center"
        >
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
              <CheckCircle2 className="h-10 w-10 text-blue-500" />
            </div>
          </div>
        </motion.div>
        <h2 className="text-3xl font-bold text-white mb-4">
          Thank You!
        </h2>
        <p className="text-slate-400 font-medium leading-relaxed max-w-xs mx-auto">
          Your information has been successfully received by our system. Your evaluation process has started.
        </p>
      </div>
    </motion.section>
  );
}
