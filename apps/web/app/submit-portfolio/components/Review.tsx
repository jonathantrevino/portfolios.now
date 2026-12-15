"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { ChevronDown, CircleAlert, Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import {
  getReview,
  getRoles,
  submitDetails,
  type DetailsInput,
  type ReviewData,
  type RoleOption,
} from "../actions";
import { StepHeader } from "./StepHeader";
import { capitalizeWords } from "@/lib/format";

type Loaded = { review: ReviewData; roles: RoleOption[] };

export function StepReview({
  scanId,
  onNext,
}: {
  scanId: string;
  onNext: () => void;
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadError, setLoadError] = useState<string>();
  const [view, setView] = useState<"desktop" | "mobile">("desktop");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DetailsInput>({
    defaultValues: { name: "", roleSlug: "", company: "" },
  });

  // Load the submission and the role list together.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [review, roles] = await Promise.all([
        getReview(scanId),
        getRoles(),
      ]);
      if (cancelled) return;
      if (!review.ok) return setLoadError(review.error);
      if (!roles.ok) return setLoadError(roles.error);

      setLoaded({ review: review.data, roles: roles.data });
      reset({
        name: review.data.name ?? "",
        roleSlug: review.data.role_slug ?? "",
        company: review.data.company ?? "",
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [scanId, reset]);

  // Roles grouped by category, for <optgroup>s in the dropdown.
  const groups = useMemo(() => {
    const map = new Map<string, RoleOption[]>();
    for (const role of loaded?.roles ?? []) {
      const list = map.get(role.category_label) ?? [];
      list.push(role);
      map.set(role.category_label, list);
    }
    return [...map.entries()];
  }, [loaded]);

  const onSubmit: SubmitHandler<DetailsInput> = async (values) => {
    const result = await submitDetails(scanId, {
      name: values.name.trim(),
      roleSlug: values.roleSlug,
      company: values.company.trim(),
    });
    if (!result.ok) {
      setError("root.server", { message: result.error });
      return;
    }
    onNext();
  };

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error"
      >
        <CircleAlert size={18} className="mt-px shrink-0" aria-hidden="true" />
        <p>{loadError}</p>
      </div>
    );
  }

  if (!loaded) {
    return <p className="text-muted">Loading your details…</p>;
  }

  // Live preview of the card while they type.
  const name = watch("name").trim();
  const company = watch("company").trim();
  const roleLabel = loaded.roles.find(
    (r) => r.slug === watch("roleSlug"),
  )?.label;
  const roleLine = roleLabel
    ? company
      ? `${roleLabel} at ${company}`
      : roleLabel
    : "Choose a role";
  const site = new URL(loaded.review.url).hostname;

  console.log(loaded.review);

  return (
    <div className="space-y-8">
      <StepHeader
        title="Check your details"
        description={`These are the screenshots we took of ${site}. Add your details, then submit your portfolio.`}
      />

      {errors.root?.server && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-error-soft px-4 py-3 text-sm font-medium text-error"
        >
          <CircleAlert
            size={18}
            className="mt-px shrink-0"
            aria-hidden="true"
          />
          <p>{errors.root.server.message}</p>
        </div>
      )}

      <div className="flex flex-col-reverse gap-12 md:flex-row md:items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex-1 space-y-7 md:max-w-xl"
        >
          <Input
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name", {
              validate: (v) => v.trim().length > 0 || "Enter your name.",
              maxLength: {
                value: 100,
                message: "Keep it under 100 characters.",
              },
              onBlur: (e) => setValue("name", capitalizeWords(e.target.value)),
            })}
          />

          <div className="flex flex-col gap-2">
            <label htmlFor="role" className="text-sm font-semibold text-ink">
              Role
            </label>
            <div className="relative">
              <select
                id="role"
                aria-invalid={errors.roleSlug ? true : undefined}
                aria-describedby={errors.roleSlug ? "role-error" : undefined}
                className={[
                  "min-h-11 w-full appearance-none rounded-xl bg-white pr-11 pl-4 text-[15px] text-ink",
                  "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                  errors.roleSlug
                    ? "border border-error"
                    : "border border-line",
                ].join(" ")}
                {...register("roleSlug", { required: "Choose your role." })}
              >
                <option value="" disabled>
                  Choose your role
                </option>
                {groups.map(([category, roles]) => (
                  <optgroup key={category + roles} label={category}>
                    {roles.map((role) => (
                      <option key={role.slug} value={role.slug}>
                        {role.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                size={18}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-icon"
              />
            </div>
            {errors.roleSlug && (
              <p id="role-error" className="text-sm font-medium text-error">
                {errors.roleSlug.message}
              </p>
            )}
          </div>

          <Input
            label="Current company (optional)"
            placeholder="Where you work now"
            hint="Shown on your card as your current company."
            error={errors.company?.message}
            {...register("company", {
              maxLength: {
                value: 100,
                message: "Keep it under 100 characters.",
              },
              onBlur: (e) =>
                setValue("company", capitalizeWords(e.target.value)),
            })}
          />

          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Submitting…" : "Submit portfolio"}
          </Button>
        </form>

        {/* Preview */}
        <aside
          aria-label="Preview"
          className="w-full space-y-3.5 md:sticky md:top-6 md:w-85 md:shrink-0"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold tracking-wide text-subtle uppercase">
              Preview
            </span>
            <div role="group" aria-label="Screenshot" className="flex gap-1">
              <Button
                variant="soft"
                size="sm"
                aria-pressed={view === "desktop"}
                aria-label="Desktop screenshot"
                onClick={() => setView("desktop")}
              >
                <Monitor size={16} />
              </Button>
              <Button
                variant="soft"
                size="sm"
                aria-pressed={view === "mobile"}
                aria-label="Mobile screenshot"
                onClick={() => setView("mobile")}
              >
                <Smartphone size={16} />
              </Button>
            </div>
          </div>

          <div
            className={[
              "flex aspect-4/3 justify-center overflow-hidden rounded-2xl bg-fill",
              view === "mobile" ? "px-0 py-[7%]" : "px-[11%] py-[13%]",
            ].join(" ")}
          >
            {/* Presigned URLs change every load, so a plain <img> is simpler than next/image here. */}
            <img
              src={
                view === "mobile"
                  ? loaded.review.mobile_screenshot_key
                  : loaded.review.desktop_screenshot_key
              }
              alt={`${view === "mobile" ? "Mobile" : "Desktop"} screenshot of ${site}`}
              className={[
                "h-full bg-white object-cover object-top shadow-[0_10px_28px_rgba(20,20,20,0.10)]",
                view === "mobile"
                  ? "aspect-9/19 rounded-[14px]"
                  : "w-full rounded-lg",
              ].join(" ")}
            />
          </div>

          <div className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold text-ink">
              {name || "Your name"}
            </span>
            <span className="text-sm text-muted">{roleLine}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
