"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/common/password-input";
import { toast } from "@/components/ui/toast";
import { signIn } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http/api-error";
import { SignInDto, signInSchema } from "@/lib/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ICONS } from "@/lib/icons";
import { underlineFieldLabelClassName, underlineInputClassName } from "@/lib/form-styles";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";

// Quien entra a ver la demo no debería tener que teclear nada. Son las credenciales del seed, que
// son públicas de todas formas: salen en el README y en la salida de `pnpm db:seed`.
const DEMO_CREDENTIALS = { email: "demo@taskflow.dev", password: "Password123" };

export function SignInForm({ next }: { next: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  // Los dos botones comparten el `isSubmitting` del formulario, así que hace falta saber cuál se
  // pulsó para girar la rueda en ese y no en el otro.
  const [demoPending, setDemoPending] = useState(false);

  const form = useForm<SignInDto>({
    resolver: zodResolver(signInSchema(t)),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: SignInDto) {
    try {
      await signIn(data);
      router.replace(next);
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        description: error instanceof ApiError ? error.message : t("signInForm.genericError"),
        priority: "high",
      });
    }
  }

  async function signInAsDemo() {
    form.setValue("email", DEMO_CREDENTIALS.email);
    form.setValue("password", DEMO_CREDENTIALS.password);
    setDemoPending(true);
    // Pasa por handleSubmit para reutilizar la validación, el isSubmitting y el toast de error.
    await form.handleSubmit(onSubmit)();
    setDemoPending(false);
  }

  return (
    <div className="flex w-md flex-col">
      <h1 className="text-3xl font-semibold text-balance">{t("signInForm.title")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("signInForm.description")}</p>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-10">
        <FieldGroup>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email" className={underlineFieldLabelClassName}>
                  {t("signInForm.emailLabel")}
                </FieldLabel>
                <Input
                  {...field}
                  aria-invalid={fieldState.invalid}
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder={t("signInForm.emailPlaceholder")}
                  required
                  autoFocus
                  className={underlineInputClassName}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password" className={underlineFieldLabelClassName}>
                  {t("signInForm.passwordLabel")}
                </FieldLabel>
                <PasswordInput
                  {...field}
                  aria-invalid={fieldState.invalid}
                  id="password"
                  autoComplete="current-password"
                  required
                  className={underlineInputClassName}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Field className="mt-4">
            <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && !demoPending && (
                <ICONS.loading className="animate-spin" aria-hidden="true" />
              )}
              {t("signInForm.submitButton")}
            </Button>
            <FieldDescription className="text-center">
              {t("signInForm.signUpPrompt")} <Link href="/auth/sign-up">{t("signInForm.signUpLink")}</Link>
            </FieldDescription>
          </Field>
          {/* La demo no es un tercer botón de la pila: es la otra forma de entrar, y quien viene a
              ver el proyecto entra por aquí. El separador es lo que la saca del formulario. */}
          <FieldSeparator>{t("signInForm.orSeparator")}</FieldSeparator>
          <Field>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={signInAsDemo}
              disabled={form.formState.isSubmitting}
            >
              {demoPending && <ICONS.loading className="animate-spin" aria-hidden="true" />}
              {t("signInForm.demoButton")}
            </Button>
            <FieldDescription className="text-center">{t("signInForm.demoHint")}</FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
