"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/common/password-input";
import { StepProgress } from "@/components/common/step-progress";
import { toast } from "@/components/ui/toast";
import { signUp } from "@/lib/api/auth.api";
import { ApiError } from "@/lib/http/api-error";
import { SignUpDto, signUpSchema } from "@/lib/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { ICONS } from "@/lib/icons";
import { underlineFieldLabelClassName, underlineInputClassName } from "@/lib/form-styles";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { normalizeLocale } from "@/lib/locale";

// Los campos del paso 1. Son los que hay que validar para dejar avanzar, y los unicos que el
// esquema puede comprobar sin que el paso 2 este relleno.
const ACCOUNT_FIELDS = ["email", "password", "confirmPassword"] as const;

export function SignUpForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  // Seis campos en una pantalla crecian por encima de la ventana, y mas con los errores abiertos.
  // Partirlos en dos no quita trabajo, pero ningun paso llega a scrollear.
  const [step, setStep] = useState<1 | 2>(1);
  const form = useForm<SignUpDto>({
    resolver: zodResolver(signUpSchema(t)),
    mode: "onTouched",
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      timezone: "",
      locale: "en",
    },
  });

  async function onSubmit(data: SignUpDto) {
    try {
      await signUp({
        ...data,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        locale: normalizeLocale(navigator.language),
      });
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.add({
        type: "error",
        description: error instanceof ApiError ? error.message : t("signUpForm.genericError"),
        priority: "high",
      });
    }
  }

  // `handleSubmit` enfoca solo el primer campo con error, pero `trigger` no: avanzar de paso no
  // pasa por el submit, asi que aqui hay que enfocarlo a mano o el paso 2 se queda a un boton que
  // no hace nada visible.
  function focusFirstAccountError() {
    const invalid = ACCOUNT_FIELDS.find((name) => form.formState.errors[name]);
    if (invalid) form.setFocus(invalid);
  }

  async function goToProfileStep() {
    if (!(await form.trigger(ACCOUNT_FIELDS))) {
      focusFirstAccountError();
      return;
    }
    // Que las dos contraseñas coincidan es un `.refine` del objeto entero, y zod solo lo ejecuta
    // cuando el resto de campos ya parsea: con el paso 2 vacío nunca llega a correr. Se comprueba
    // aquí a mano —con el mensaje del propio esquema— para no dejar avanzar con dos distintas y
    // que el error acabe apareciendo en un paso que ya no se ve.
    if (form.getValues("password") !== form.getValues("confirmPassword")) {
      form.setError("confirmPassword", { message: t("signUpSchema.passwordsMismatch") });
      form.setFocus("confirmPassword");
      return;
    }
    setStep(2);
  }

  const nameErrors = [form.formState.errors.firstName, form.formState.errors.lastName];
  const nameInvalid = nameErrors.some(Boolean);

  return (
    <div className="flex w-md flex-col">
      <StepProgress step={step} total={2} className="mb-6" />
      {step === 1 ? (
        <>
          <h1 className="text-3xl font-semibold text-balance">{t("signUpForm.accountStepTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("signUpForm.accountStepDescription")}</p>
          {/* Enter en el paso 1 avanza en vez de registrar: el submit de verdad solo existe en el
              paso 2, que es el que tiene el formulario completo. */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void goToProfileStep();
            }}
            noValidate
            className="mt-10"
          >
            <FieldGroup>
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email" className={underlineFieldLabelClassName}>
                      {t("signUpForm.emailLabel")}
                    </FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder={t("signUpForm.emailPlaceholder")}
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
                      {t("signUpForm.passwordLabel")}
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        if (form.getFieldState("confirmPassword").isTouched) {
                          form.trigger("confirmPassword");
                        }
                      }}
                      aria-invalid={fieldState.invalid}
                      id="password"
                      autoComplete="new-password"
                      required
                      className={underlineInputClassName}
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>{t("signUpForm.passwordHint")}</FieldDescription>
                    )}
                  </Field>
                )}
              />
              <Controller
                name="confirmPassword"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="confirmPassword" className={underlineFieldLabelClassName}>
                      {t("signUpForm.confirmPasswordLabel")}
                    </FieldLabel>
                    <PasswordInput
                      {...field}
                      aria-invalid={fieldState.invalid}
                      id="confirmPassword"
                      autoComplete="new-password"
                      required
                      className={underlineInputClassName}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Field className="mt-4">
                <Button type="submit" size="lg" className="w-full">
                  {t("signUpForm.continueButton")}
                </Button>
                <FieldDescription className="text-center">
                  {t("signUpForm.signInPrompt")} <Link href="/auth/sign-in">{t("signUpForm.signInLink")}</Link>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-semibold text-balance">{t("signUpForm.profileStepTitle")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("signUpForm.profileStepDescription")}</p>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="mt-10">
            <FieldGroup>
              {/* Un nombre, dos campos: el mismo trato que le da el perfil. Las etiquetas se
                  pliegan en los placeholders para no gastar dos filas en el mismo dato. */}
              <Field data-invalid={nameInvalid}>
                <FieldLabel htmlFor="firstName" className={underlineFieldLabelClassName}>
                  {t("signUpForm.nameLabel")}
                </FieldLabel>
                <div className="flex gap-4">
                  <Controller
                    name="firstName"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Input
                        {...field}
                        aria-invalid={fieldState.invalid}
                        id="firstName"
                        type="text"
                        autoComplete="given-name"
                        aria-label={t("signUpForm.firstNameLabel")}
                        placeholder={t("signUpForm.firstNameLabel")}
                        required
                        autoFocus
                        className={`${underlineInputClassName} min-w-0 flex-1`}
                      />
                    )}
                  />
                  <Controller
                    name="lastName"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Input
                        {...field}
                        aria-invalid={fieldState.invalid}
                        id="lastName"
                        type="text"
                        autoComplete="family-name"
                        aria-label={t("signUpForm.lastNameLabel")}
                        placeholder={t("signUpForm.lastNameLabel")}
                        required
                        className={`${underlineInputClassName} min-w-0 flex-1`}
                      />
                    )}
                  />
                </div>
                {nameInvalid && <FieldError errors={nameErrors} />}
              </Field>
              <Controller
                name="username"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="username" className={underlineFieldLabelClassName}>
                      {t("signUpForm.usernameLabel")}
                    </FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      id="username"
                      type="text"
                      autoComplete="username"
                      placeholder={t("signUpForm.usernamePlaceholder")}
                      required
                      className={underlineInputClassName}
                    />
                    {fieldState.invalid ? (
                      <FieldError errors={[fieldState.error]} />
                    ) : (
                      <FieldDescription>{t("signUpForm.usernameHelp")}</FieldDescription>
                    )}
                  </Field>
                )}
              />
              <Field className="mt-4 gap-2">
                <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting && <ICONS.loading className="animate-spin" aria-hidden="true" />}
                  {t("signUpForm.submitButton")}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => setStep(1)}
                  disabled={form.formState.isSubmitting}
                >
                  {t("signUpForm.backButton")}
                </Button>
                {/* Justo debajo del botón que lleva al onboarding: dice a dónde lleva. */}
                <FieldDescription className="text-center">{t("signUpForm.nextStepHint")}</FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </>
      )}
    </div>
  );
}
