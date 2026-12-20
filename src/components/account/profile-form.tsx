"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { updateProfileAction } from "@/actions/progress";
import { languageOptions } from "@/config/site";
import { profileSchema } from "@/lib/validation";

type ProfileValues = z.infer<typeof profileSchema>;

export function ProfileForm({
  initial,
}: {
  initial: {
    name: string;
    username: string;
    bio: string;
    languagePreference: ProfileValues["languagePreference"];
  };
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial,
  });

  async function onSubmit(values: ProfileValues) {
    const result = await updateProfileAction(values);
    if (!result.ok) {
      toast.error(result.message);
      return;
    }
    toast.success(result.message ?? "Profile updated.");
    reset({ ...values, username: values.username.toLowerCase() });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="profile-name" className="label">
            Name
          </label>
          <input
            id="profile-name"
            className="input"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? <p className="field-error">{errors.name.message}</p> : null}
        </div>
        <div>
          <label htmlFor="profile-username" className="label">
            Username
          </label>
          <div className="flex items-center">
            <span className="grid h-9 place-items-center rounded-l-lg border border-r-0 border-line bg-[#0b0b0b] px-2.5 text-xs text-muted">
              /u/
            </span>
            <input
              id="profile-username"
              className="input !rounded-l-none"
              autoComplete="username"
              placeholder="your_handle"
              aria-invalid={Boolean(errors.username)}
              {...register("username")}
            />
          </div>
          {errors.username ? (
            <p className="field-error">{errors.username.message}</p>
          ) : (
            <p className="hint mt-1">Letters, numbers, underscores. Public profile URL.</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="profile-bio" className="label">
          Bio <span className="font-normal text-muted">optional</span>
        </label>
        <textarea
          id="profile-bio"
          className="input min-h-[88px]"
          maxLength={280}
          placeholder="What are you building or learning?"
          aria-invalid={Boolean(errors.bio)}
          {...register("bio")}
        />
        {errors.bio ? <p className="field-error">{errors.bio.message}</p> : null}
      </div>

      <div>
        <label htmlFor="profile-language" className="label">
          Language preference
        </label>
        <select id="profile-language" className="input" {...register("languagePreference")}>
          {languageOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="hint mt-1">
          Controls which resource languages appear in your default view.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save profile"}
        </button>
        {isDirty ? (
          <button type="button" className="btn btn-ghost" onClick={() => reset(initial)}>
            Reset
          </button>
        ) : null}
      </div>
    </form>
  );
}
