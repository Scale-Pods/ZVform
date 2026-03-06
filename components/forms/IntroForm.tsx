"use client";

import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAutosaveForm } from "@/lib/hooks/useAutosaveForm";
import { useEffect, useState } from "react";
import { ChevronDown, Loader2 } from "lucide-react";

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

  const [campaigns, setCampaigns] = useState<{ CampaignName: string }[]>([]);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    async function fetchCampaigns() {
      setIsFetching(true);
      try {
        const url = process.env.NEXT_PUBLIC_N8N_CAMPAIGNS_URL || "https://n8n.srv1010832.hstgr.cloud/webhook/d1633660-82e0-4947-851d-376646ee42ae";
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch");
        const text = await res.text();
        console.log("Raw campaign response:", text);
        
        // Try to parse as a single array or object first
        let campaignList: any[] = [];
        try {
          const data = JSON.parse(text);
          campaignList = Array.isArray(data) ? data : [data];
        } catch (e) {
          // If parsing fails, it might be multiple JSON objects concatenated or line-delimited
          // This regex finds all {} blocks
          const matches = text.match(/\{[\s\S]*?\}/g);
          if (matches) {
            matches.forEach(m => {
              try { campaignList.push(JSON.parse(m)); } catch (err) { /* ignore partials */ }
            });
          }
        }

        // Flatten nested structure: if any item has a "data" array, use those items instead
        let flattenedList: any[] = [];
        campaignList.forEach(item => {
          if (item && Array.isArray(item.data)) {
            flattenedList.push(...item.data);
          } else {
            flattenedList.push(item);
          }
        });

        const normalized = flattenedList
          .map(c => {
            if (typeof c === "string") return { CampaignName: c.trim() };
            if (typeof c === "object" && c !== null) {
              const name = c.CampaignName || c.campaignName || c.name || c.role;
              if (name) return { CampaignName: String(name).trim() };
            }
            return null;
          })
          .filter((c): c is { CampaignName: string } => !!c && !!c.CampaignName);
          
        // De-duplicate
        const unique = normalized.filter((v, i, a) => a.findIndex(t => t.CampaignName === v.CampaignName) === i);
        setCampaigns(unique);
      } catch (error) {
        console.error("Error fetching campaigns:", error);
      } finally {
        setIsFetching(false);
      }
    }
    fetchCampaigns();
  }, []);

  const onSubmit = (data: IntroFormValues): void => {
    onNext(data);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mx-auto w-full max-w-2xl pt-8"
    >
      <div className="flex flex-col items-center mb-10">
        <div className="relative h-20 w-20 overflow-hidden rounded-2xl border border-blue-900/30 bg-white p-2.5 shadow-2xl shadow-blue-500/20 mb-4">
          <img
            src="https://zvsteels.com/assets/img/zv_logo.png"
            alt="ZV Steels"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="text-center">
          <h2 className="text-[0.65rem] uppercase tracking-[0.3em] text-blue-500 font-bold mb-1">
            Industrial Talent Intake
          </h2>
          <div className="h-1 w-12 bg-blue-500/50 mx-auto rounded-full" />
        </div>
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
            <div className="relative group">
              <select
                id="role"
                className="bg-[#161d2f]/50 border-slate-800 text-white focus:border-blue-500/50 focus:ring-blue-500/20 h-12 rounded-xl w-full px-4 appearance-none transition-all duration-200 disabled:opacity-50 text-sm"
                {...register("role")}
                defaultValue=""
                disabled={isFetching || isSubmitting}
              >
                <option value="" className="text-slate-400 bg-[#0a0f1c]">
                  {isFetching ? "Loading campaigns..." : "Select a role"}
                </option>
                {campaigns.map((c, i) => (
                  <option key={i} value={c.CampaignName} className="bg-[#0a0f1c] text-white">
                    {c.CampaignName}
                  </option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 group-focus-within:text-blue-500 transition-colors">
                {isFetching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </div>
            </div>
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
