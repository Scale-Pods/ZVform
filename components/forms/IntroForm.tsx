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
  role: z.string().min(2, "Role is required")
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
      role: ""
    },
    mode: "onBlur"
  });

  useAutosaveForm({ form, storageKey: "zv-intro-form" });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = form;

  const onSubmit = (data: IntroFormValues): void => {
    onNext(data);
  };

  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.21, 0.8, 0.32, 1] }}
      className="mx-auto max-w-xl"
    >
      <div className="glass-panel relative overflow-hidden rounded-2xl border">
        <div className="relative z-10 p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="field-label mb-1">Step 1 of 2</p>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Tell us about yourself
              </h1>
              <p className="mt-1 text-sm text-muted-foreground font-medium">
                Basic information to start your evaluation.
              </p>
            </div>
            <div className="logo-container hidden h-12 w-12 items-center justify-center overflow-hidden rounded-xl border bg-white shadow-md sm:flex">
              <img
                src="https://zvsteels.com/assets/img/zv_logo.png"
                alt="Logo"
                className="h-8 w-8 object-contain"
              />
            </div>
          </div>

          <div className="mb-8 h-1 w-full overflow-hidden rounded-full bg-muted/50">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: "50%" }}
              transition={{ duration: 0.6, ease: [0.22, 0.8, 0.26, 0.94] }}
            />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-4 space-y-8"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground/80" htmlFor="name">
                  Full Name
                </label>
                {errors.name && (
                  <p className="text-[0.65rem] font-medium text-destructive">
                    {errors.name.message ?? "Required"}
                  </p>
                )}
              </div>
              <Input
                id="name"
                autoComplete="name"
                className="glass-input"
                placeholder="Enter your full name"
                {...(register("name"))}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground/80" htmlFor="email">
                  Work Email
                </label>
                {errors.email && (
                  <p className="text-[0.65rem] font-medium text-destructive">
                    {errors.email.message ?? "Required"}
                  </p>
                )}
              </div>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                className="glass-input"
                placeholder="name@company.com"
                {...(register("email"))}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground/80" htmlFor="role">
                  Role Applying For
                </label>
                {errors.role && (
                  <p className="text-[0.65rem] font-medium text-destructive">
                    {errors.role.message ?? "Required"}
                  </p>
                )}
              </div>
              <Input
                id="role"
                className="glass-input"
                placeholder="e.g. Production Manager"
                {...(register("role"))}
              />
            </div>

            <div className="steel-divider my-3" />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.7rem] text-muted-foreground font-medium italic">
                * Your information is used only for hiring decisions.
              </p>
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={isSubmitting}
              >
                <span>Get started</span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </motion.section>
  );
}
