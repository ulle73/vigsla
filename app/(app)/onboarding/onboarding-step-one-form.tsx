"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type OnboardingStepOneInput,
  onboardingStepOneSchema,
} from "@/lib/onboarding/schema";

import { createWeddingAction } from "./actions";

export function OnboardingStepOneForm() {
  const [isPending, startTransition] = useTransition();
  const form = useForm<OnboardingStepOneInput>({
    resolver: zodResolver(onboardingStepOneSchema),
    defaultValues: {
      partnerOneName: "",
      partnerTwoName: "",
      weddingDate: undefined,
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    const formData = new FormData();
    formData.set("partnerOneName", values.partnerOneName);
    formData.set("partnerTwoName", values.partnerTwoName);

    if (values.weddingDate) {
      formData.set("weddingDate", values.weddingDate);
    }

    startTransition(() => {
      void createWeddingAction(formData);
    });
  });

  return (
    <form className="mt-8 grid gap-5" onSubmit={onSubmit}>
      <Label htmlFor="partnerOneName">
        Namn 1
        <Input
          id="partnerOneName"
          required
          {...form.register("partnerOneName")}
        />
        {form.formState.errors.partnerOneName ? (
          <span className="text-sm text-[var(--accent)]">
            {form.formState.errors.partnerOneName.message}
          </span>
        ) : null}
      </Label>
      <Label htmlFor="partnerTwoName">
        Namn 2
        <Input
          id="partnerTwoName"
          required
          {...form.register("partnerTwoName")}
        />
        {form.formState.errors.partnerTwoName ? (
          <span className="text-sm text-[var(--accent)]">
            {form.formState.errors.partnerTwoName.message}
          </span>
        ) : null}
      </Label>
      <Label htmlFor="weddingDate">
        Datum
        <Input id="weddingDate" type="date" {...form.register("weddingDate")} />
        {form.formState.errors.weddingDate ? (
          <span className="text-sm text-[var(--accent)]">
            {form.formState.errors.weddingDate.message}
          </span>
        ) : null}
      </Label>
      <Button disabled={isPending} type="submit">
        {isPending ? "Skapar..." : "Skapa bröllop"}
      </Button>
    </form>
  );
}
