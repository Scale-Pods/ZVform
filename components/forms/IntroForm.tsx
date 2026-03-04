"use client";

import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAutosaveForm } from "@/lib/hooks/useAutosaveForm";

const introSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.string().min(2, "Role is required"),
});

export type IntroFormValues = z.infer<typeof introSchema>;

interface IntroFormProps {
  onNext: (values: IntroFormValues) => void;
}

export function IntroForm({ onNext }: IntroFormProps): JSX.Element {
  const form = useForm<IntroFormValues>({
    resolver: zodResolver(introSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "",
    },
    mode: "onBlur",
  });

  useAutosaveForm({ form, storageKey: "zv-intro-form" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = (data: IntroFormValues): void => {
    onNext(data);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto w-full max-w-2xl"
    >
      {/* Logo Header */}
      <div className="mb-12 flex justify-center">
        <img
          src="https://zvsteels.com/assets/img/zv_logo.png"
          alt="ZV Logo"
          className="h-24 w-24 object-contain mix-blend-lighten"
        />
      </div>

      <div className="glass-panel relative overflow-hidden rounded-3xl border border-blue-900/30 bg-[#0a0f1c]/80 backdrop-blur-xl p-8 shadow-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-white mb-2">
            Tell us about yourself
          </h1>
          <p className="text-sm text-slate-400 font-medium">
            Basic information to start your evaluation.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-slate-300 ml-1"
              htmlFor="name"
            >
              Full Name <span className="text-blue-500">*</span>
            </label>
            <Input
              id="name"
              className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 h-12 rounded-xl"
              placeholder="John Doe"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-[0.7rem] font-medium text-destructive ml-1">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-slate-300 ml-1"
              htmlFor="email"
            >
              Email Address <span className="text-blue-500">*</span>
            </label>
            <Input
              id="email"
              type="email"
              className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 h-12 rounded-xl"
              placeholder="john@example.com"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-[0.7rem] font-medium text-destructive ml-1">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              className="text-xs font-semibold text-slate-300 ml-1"
              htmlFor="role"
            >
              Role Applying For <span className="text-blue-500">*</span>
            </label>
            <Input
              id="role"
              className="bg-[#161d2f]/50 border-slate-800 text-white placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 h-12 rounded-xl"
              placeholder="e.g. Production Manager"
              {...register("role")}
            />
            {errors.role && (
              <p className="text-[0.7rem] font-medium text-destructive ml-1">
                {errors.role.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold h-12 rounded-xl transition-all shadow-lg shadow-blue-900/40"
            disabled={isSubmitting}
          >
            Get Started
          </Button>

          <p className="text-center text-[0.7rem] text-slate-500 font-medium">
            We respect your privacy. Your information is secure.
          </p>
        </form>
      </div>
    </motion.section>
  );
}
