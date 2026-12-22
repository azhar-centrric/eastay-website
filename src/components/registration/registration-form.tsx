"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  MessageCircle,
  Send,
  TriangleAlert,
} from "lucide-react";
import { formatRupees, hostels } from "@/config/hostels";
import {
  DECLARATION_TEXT,
  REGISTRATION_DEFAULTS,
  RESIDENT_RESPONSIBILITIES,
  TERMS_AND_CONDITIONS,
} from "@/config/registration";
import { generalWhatsAppMessage } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import {
  BLOOD_GROUPS,
  calculateAge,
  getRoomOptionsForHostel,
  ID_PROOF_TYPES,
  OCCUPATIONS,
  PAYMENT_MODES,
  registrationSchema,
  STEP_FIELDS,
  VEHICLE_TYPES,
  type RegistrationFormValues,
} from "@/lib/registration/schema";
import { isRegistrationConfigured, submitRegistration } from "@/lib/registration/submit";
import { FileUploadField } from "./file-upload-field";
import { SignaturePad } from "./signature-pad";

const DRAFT_KEY = "eastay-registration-draft";

const STEPS = [
  { title: "Personal & ID", short: "Personal" },
  { title: "Work / Study", short: "Work / Study" },
  { title: "Emergency & Vehicle", short: "Emergency" },
  { title: "Stay & Payment", short: "Stay & Pay" },
  { title: "Agreement & Sign", short: "Agreement" },
] as const;

const fieldClass =
  "w-full rounded-2xl border border-line bg-mint/60 px-4 py-3 text-[15px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-eastay focus:bg-white aria-[invalid=true]:border-red-700";
const labelClass = "mb-1.5 block text-xs font-bold text-ink";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-red-700">
      <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

function Field({
  id,
  label,
  required,
  optional,
  error,
  children,
  className,
}: {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {required && <span aria-hidden className="ml-0.5 text-eastay">*</span>}
        {optional && <span className="ml-1.5 font-normal text-muted">(optional)</span>}
      </label>
      {children}
      <FieldError message={error} />
    </div>
  );
}

export function RegistrationForm() {
  const [step, setStep] = useState(0);
  const [invalidMessage, setInvalidMessage] = useState("");
  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [submitState, setSubmitState] = useState<
    { status: "idle" } | { status: "success"; name: string } | { status: "error"; reason: "not_configured" | "failed"; message: string }
  >({ status: "idle" });
  const inFlight = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  const todayIso = useMemo(() => new Date().toISOString().split("T")[0], []);

  const {
    register,
    control,
    watch,
    setValue,
    trigger,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    defaultValues: {
      hostelId: "hostel-1",
      dateOfJoining: todayIso,
      fullName: "",
      guardianName: "",
      dateOfBirth: "",
      bloodGroup: undefined,
      nationality: "Indian",
      mobile: "",
      whatsapp: "",
      email: "",
      idProofType: "Aadhaar",
      idNumber: "",
      permanentAddress: "",
      city: "",
      state: "Kerala",
      pinCode: "",
      occupation: "Working professional",
      occupationOther: "",
      companyOrInstitution: "",
      designationOrCourse: "",
      employeeOrStudentId: "",
      officeOrCollegeAddress: "",
      emergencyName: "",
      emergencyRelationship: "",
      emergencyPhone: "",
      emergencyAltPhone: "",
      localGuardianName: "",
      localGuardianPhone: "",
      vehicleType: "None",
      vehicleRegNo: "",
      roomOption: "ac-6",
      advancePaid: "",
      paymentMode: "Pay at check-in",
      paymentRefNo: "",
      acceptedTerms: false,
      signatureDataUrl: "",
      place: "",
      declarationDate: todayIso,
    },
  });

  const hostelId = watch("hostelId");
  const dateOfBirth = watch("dateOfBirth");
  const mobile = watch("mobile");
  const occupation = watch("occupation");
  const vehicleType = watch("vehicleType");
  const roomOption = watch("roomOption");
  const paymentMode = watch("paymentMode");
  const fullName = watch("fullName");

  const age = useMemo(() => calculateAge(dateOfBirth), [dateOfBirth]);
  const roomOptions = useMemo(() => getRoomOptionsForHostel(hostelId), [hostelId]);
  const selectedRoom = useMemo(
    () => roomOptions.find((r) => r.value === roomOption) ?? roomOptions[0],
    [roomOptions, roomOption],
  );

  // Sync WhatsApp when "Same as mobile" is checked.
  useEffect(() => {
    if (sameAsMobile) {
      setValue("whatsapp", mobile, { shouldValidate: true });
    }
  }, [sameAsMobile, mobile, setValue]);

  // Reset roomOption if switching from Vennala (Non-AC) to Kakkanad (AC only).
  useEffect(() => {
    if (!roomOptions.some((r) => r.value === roomOption)) {
      setValue("roomOption", roomOptions[0].value, { shouldValidate: true });
    }
  }, [roomOptions, roomOption, setValue]);

  // Keep the typed answers when the page is refreshed (this tab only; cleared once submitted).
  // Uploaded files cannot be stored by the browser, so the photo, ID and signature must be added again.
  const draftReady = useRef(false);
  const draftPaused = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft = JSON.parse(raw) as { step?: number; values?: Partial<RegistrationFormValues> };
        if (draft.values) reset({ ...getValues(), ...draft.values, declarationDate: todayIso });
        if (typeof draft.step === "number" && draft.step >= 0 && draft.step < STEPS.length) setStep(draft.step);
      }
    } catch {
      // ignore a damaged draft
    }
    draftReady.current = true;
  }, [reset, getValues, todayIso]);

  const saveDraft = (currentStep: number) => {
    if (!draftReady.current || draftPaused.current) return;
    try {
      const { photo, idProofFile, officeIdFile, signatureDataUrl, ...rest } = getValues();
      void signatureDataUrl;
      void photo;
      void idProofFile;
      void officeIdFile;
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ step: currentStep, values: rest }));
    } catch {
      // storage full or blocked: carry on without saving
    }
  };

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const sub = watch(() => {
      clearTimeout(timer);
      timer = setTimeout(() => saveDraft(stepRef.current), 400);
    });
    return () => {
      clearTimeout(timer);
      sub.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch]);

  const stepRef = useRef(0);
  useEffect(() => {
    stepRef.current = step;
    saveDraft(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const scrollToTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const nextStep = async () => {
    const valid = await trigger(STEP_FIELDS[step]);
    if (!valid) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    scrollToTop();
  };

  const prevStep = () => {
    setStep((s) => Math.max(s - 1, 0));
    scrollToTop();
  };

  const onInvalid = (errs: object) => {
    // Take the person to the first step that has a problem, instead of failing silently.
    const badStep = STEP_FIELDS.findIndex((fields) => fields.some((f) => f in errs));
    const names = Object.keys(errs).join(", ");
    console.warn("[Eastay] Registration form has invalid fields:", names);
    if (badStep >= 0) {
      setStep(badStep);
      setInvalidMessage(`Please check the highlighted fields in step ${badStep + 1} (${STEPS[badStep].title}) and submit again.`);
      scrollToTop();
    } else {
      setInvalidMessage(`Please check these fields: ${names}.`);
    }
  };

  const onSubmit = handleSubmit(async (data) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setInvalidMessage("");
    setSubmitState({ status: "idle" });
    try {
      const res = await submitRegistration(data);
      if (res.ok) {
        draftPaused.current = true;
        try {
          sessionStorage.removeItem(DRAFT_KEY);
        } catch {
          // ignore
        }
        setSubmitState({ status: "success", name: data.fullName });
        reset();
      } else {
        setSubmitState({ status: "error", reason: res.reason, message: res.message });
      }
    } finally {
      inFlight.current = false;
    }
  }, onInvalid);

  if (submitState.status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-[720px] rounded-[32px] border border-line bg-white p-7 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.28)] sm:p-10"
      >
        <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-eastay-tint text-eastay">
          <CircleCheck className="size-6" aria-hidden />
        </div>
        <h2 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.02em]">Registration submitted</h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
          Thank you, <strong className="text-ink">{submitState.name}</strong>. Your registration details and agreement
          have been submitted for review by the Eastay team.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={buildWhatsAppUrl("Hi Eastay, I just submitted my resident registration form.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-wa px-6 py-3.5 text-[15px] font-extrabold text-white transition-colors hover:bg-wa-d"
          >
            <MessageCircle className="size-[18px]" aria-hidden />
            Message us on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              draftPaused.current = false;
              setStep(0);
              setSubmitState({ status: "idle" });
            }}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-line bg-white px-6 py-3.5 text-[15px] font-bold transition-colors hover:bg-mint"
          >
            Register another resident
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={topRef} className="mx-auto max-w-[820px] scroll-mt-24">
      {/* Step progress bar */}
      <nav aria-label="Registration progress" className="mb-6">
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map((s, idx) => {
            const done = idx < step;
            const current = idx === step;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  disabled={idx > step}
                  onClick={() => idx < step && setStep(idx)}
                  className={cn(
                    "flex w-full flex-col items-start rounded-2xl border px-3 py-2.5 text-left transition-colors",
                    current && "border-eastay bg-white shadow-xs",
                    done && "cursor-pointer border-line bg-eastay-tint/60 hover:border-eastay",
                    idx > step && "cursor-default border-line/70 bg-white/60 opacity-60",
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted">
                    <span
                      className={cn(
                        "inline-flex size-5 items-center justify-center rounded-full text-[11px]",
                        current && "bg-eastay text-white",
                        done && "bg-deep text-white",
                        idx > step && "bg-mint text-muted",
                      )}
                    >
                      {done ? <Check className="size-3" aria-hidden /> : idx + 1}
                    </span>
                    <span className="hidden sm:inline">{s.short}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-[32px] border border-line bg-white p-6 shadow-[0_30px_70px_-30px_rgba(5,46,33,0.28)] sm:p-9"
      >
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-line pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-eastay">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
              {STEPS[step].title}
            </h2>
          </div>
        </div>

        {/* STEP 1: PERSONAL & ID */}
        {step === 0 && (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className={labelClass}>
                  Hostel <span aria-hidden className="text-eastay">*</span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {hostels.map((h, idx) => (
                    <label key={h.id} className="cursor-pointer">
                      <input type="radio" value={h.id} className="peer sr-only" {...register("hostelId")} />
                      <span className="flex items-center justify-between rounded-2xl border border-line bg-mint/40 px-4 py-3 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-eastay">
                        <span>{idx === 0 ? `EH1 – ${h.area}, ${h.name}` : `EH2 – ${h.name}`}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field id="dateOfJoining" label="Date of joining" required error={errors.dateOfJoining?.message}>
                <input
                  id="dateOfJoining"
                  type="date"
                  aria-invalid={!!errors.dateOfJoining}
                  className={fieldClass}
                  {...register("dateOfJoining")}
                />
              </Field>

              <Controller
                control={control}
                name="photo"
                render={({ field }) => (
                  <FileUploadField
                    label="Passport-size photograph"
                    hint="JPG, PNG or WebP · max 5 MB"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    file={field.value}
                    error={errors.photo?.message}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="fullName" label="Full name" required error={errors.fullName?.message}>
                <input id="fullName" autoComplete="name" placeholder="As on your ID proof" aria-invalid={!!errors.fullName} className={fieldClass} {...register("fullName")} />
              </Field>

              <Field id="guardianName" label="Father's / Guardian's name" required error={errors.guardianName?.message}>
                <input id="guardianName" placeholder="Full name" aria-invalid={!!errors.guardianName} className={fieldClass} {...register("guardianName")} />
              </Field>

              <Field id="dateOfBirth" label="Date of birth" required error={errors.dateOfBirth?.message}>
                <div className="flex items-center gap-3">
                  <input
                    id="dateOfBirth"
                    type="date"
                    max={todayIso}
                    aria-invalid={!!errors.dateOfBirth}
                    className={fieldClass}
                    {...register("dateOfBirth")}
                  />
                  {age !== null && age >= 0 && (
                    <span className="shrink-0 rounded-full bg-mint px-3.5 py-2 text-xs font-extrabold text-deep">
                      {age} yrs
                    </span>
                  )}
                </div>
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field id="bloodGroup" label="Blood group" required error={errors.bloodGroup?.message}>
                  <select id="bloodGroup" aria-invalid={!!errors.bloodGroup} className={fieldClass} {...register("bloodGroup")}>
                    <option value="">Select</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </Field>

                <Field id="nationality" label="Nationality" required error={errors.nationality?.message}>
                  <input id="nationality" aria-invalid={!!errors.nationality} className={fieldClass} {...register("nationality")} />
                </Field>
              </div>

              <Field id="mobile" label="Mobile no." required error={errors.mobile?.message}>
                <input id="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.mobile} className={fieldClass} {...register("mobile")} />
              </Field>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label htmlFor="whatsapp" className="text-xs font-bold text-ink">
                    WhatsApp no. <span aria-hidden className="text-eastay">*</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-muted">
                    <input
                      type="checkbox"
                      checked={sameAsMobile}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSameAsMobile(checked);
                        if (checked) setValue("whatsapp", mobile, { shouldValidate: true });
                      }}
                      className="size-3.5 accent-eastay"
                    />
                    Same as mobile
                  </label>
                </div>
                <input
                  id="whatsapp"
                  type="tel"
                  inputMode="tel"
                  readOnly={sameAsMobile}
                  placeholder="+91 98765 43210"
                  aria-invalid={!!errors.whatsapp}
                  className={cn(fieldClass, sameAsMobile && "opacity-75")}
                  {...register("whatsapp")}
                />
                <FieldError message={errors.whatsapp?.message} />
              </div>

              <Field id="email" label="Email" required error={errors.email?.message} className="sm:col-span-2">
                <input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} className={fieldClass} {...register("email")} />
              </Field>
            </div>

            <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
              <fieldset className="sm:col-span-2">
                <legend className={labelClass}>
                  ID proof type <span aria-hidden className="text-eastay">*</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {ID_PROOF_TYPES.map((t) => (
                    <label key={t} className="cursor-pointer">
                      <input type="radio" value={t} className="peer sr-only" {...register("idProofType")} />
                      <span className="block rounded-full border border-line bg-white px-4 py-2 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white">
                        {t}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <Field id="idNumber" label="ID number" required error={errors.idNumber?.message}>
                <input id="idNumber" placeholder="Enter your ID number" aria-invalid={!!errors.idNumber} className={fieldClass} {...register("idNumber")} />
              </Field>

              <Controller
                control={control}
                name="idProofFile"
                render={({ field }) => (
                  <FileUploadField
                    label="ID proof copy"
                    hint="JPG, PNG, WebP or PDF · max 5 MB"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    required
                    file={field.value}
                    error={errors.idProofFile?.message}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-3">
              <Field id="permanentAddress" label="Permanent address" required error={errors.permanentAddress?.message} className="sm:col-span-3">
                <textarea id="permanentAddress" rows={2} placeholder="House name / street / locality" aria-invalid={!!errors.permanentAddress} className={cn(fieldClass, "resize-y")} {...register("permanentAddress")} />
              </Field>

              <Field id="city" label="City" required error={errors.city?.message}>
                <input id="city" autoComplete="address-level2" placeholder="City / Town" aria-invalid={!!errors.city} className={fieldClass} {...register("city")} />
              </Field>

              <Field id="state" label="State" required error={errors.state?.message}>
                <input id="state" autoComplete="address-level1" placeholder="State" aria-invalid={!!errors.state} className={fieldClass} {...register("state")} />
              </Field>

              <Field id="pinCode" label="PIN code" required error={errors.pinCode?.message}>
                <input id="pinCode" inputMode="numeric" maxLength={6} placeholder="682030" aria-invalid={!!errors.pinCode} className={fieldClass} {...register("pinCode")} />
              </Field>
            </div>
          </div>
        )}

        {/* STEP 2: WORK / STUDY DETAILS */}
        {step === 1 && (
          <div className="grid gap-5 sm:grid-cols-2">
            <fieldset className="sm:col-span-2">
              <legend className={labelClass}>
                Occupation <span aria-hidden className="text-eastay">*</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {OCCUPATIONS.map((occ) => (
                  <label key={occ} className="cursor-pointer">
                    <input type="radio" value={occ} className="peer sr-only" {...register("occupation")} />
                    <span className="block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white">
                      {occ}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {occupation === "Other" && (
              <Field id="occupationOther" label="Specify occupation" required error={errors.occupationOther?.message} className="sm:col-span-2">
                <input id="occupationOther" placeholder="e.g. Freelancer, Intern, Job seeker" aria-invalid={!!errors.occupationOther} className={fieldClass} {...register("occupationOther")} />
              </Field>
            )}

            <Field id="companyOrInstitution" label="Company / Institution" required error={errors.companyOrInstitution?.message}>
              <input id="companyOrInstitution" placeholder="Organization or college name" aria-invalid={!!errors.companyOrInstitution} className={fieldClass} {...register("companyOrInstitution")} />
            </Field>

            <Field id="designationOrCourse" label="Designation / Course" required error={errors.designationOrCourse?.message}>
              <input id="designationOrCourse" placeholder="e.g. Software Engineer or B.Tech CS" aria-invalid={!!errors.designationOrCourse} className={fieldClass} {...register("designationOrCourse")} />
            </Field>

            <Field id="employeeOrStudentId" label="Employee / Student ID" optional error={errors.employeeOrStudentId?.message}>
              <input id="employeeOrStudentId" placeholder="ID number (if issued)" className={fieldClass} {...register("employeeOrStudentId")} />
            </Field>

            <Controller
              control={control}
              name="officeIdFile"
              render={({ field }) => (
                <FileUploadField
                  label="Office / College ID copy (optional)"
                  hint="JPG, PNG, WebP or PDF · max 5 MB"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  file={field.value}
                  error={errors.officeIdFile?.message}
                  onChange={field.onChange}
                />
              )}
            />

            <Field id="officeOrCollegeAddress" label="Office / College address" required error={errors.officeOrCollegeAddress?.message} className="sm:col-span-2">
              <textarea id="officeOrCollegeAddress" rows={2} placeholder="Campus / office location & city" aria-invalid={!!errors.officeOrCollegeAddress} className={cn(fieldClass, "resize-y")} {...register("officeOrCollegeAddress")} />
            </Field>
          </div>
        )}

        {/* STEP 3: EMERGENCY CONTACT & VEHICLE */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="emergencyName" label="Emergency contact name" required error={errors.emergencyName?.message}>
                <input id="emergencyName" placeholder="Parent or close relative" aria-invalid={!!errors.emergencyName} className={fieldClass} {...register("emergencyName")} />
              </Field>

              <Field id="emergencyRelationship" label="Relationship" required error={errors.emergencyRelationship?.message}>
                <input id="emergencyRelationship" placeholder="e.g. Father, Mother, Brother" aria-invalid={!!errors.emergencyRelationship} className={fieldClass} {...register("emergencyRelationship")} />
              </Field>

              <Field id="emergencyPhone" label="Contact no." required error={errors.emergencyPhone?.message}>
                <input id="emergencyPhone" type="tel" inputMode="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.emergencyPhone} className={fieldClass} {...register("emergencyPhone")} />
              </Field>

              <Field id="emergencyAltPhone" label="Alternate no." optional error={errors.emergencyAltPhone?.message}>
                <input id="emergencyAltPhone" type="tel" inputMode="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.emergencyAltPhone} className={fieldClass} {...register("emergencyAltPhone")} />
              </Field>
            </div>

            <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
              <Field id="localGuardianName" label="Local guardian" optional error={errors.localGuardianName?.message}>
                <input id="localGuardianName" placeholder="If any in Ernakulam" className={fieldClass} {...register("localGuardianName")} />
              </Field>

              <Field id="localGuardianPhone" label="Local guardian contact no." optional error={errors.localGuardianPhone?.message}>
                <input id="localGuardianPhone" type="tel" inputMode="tel" placeholder="+91 98765 43210" aria-invalid={!!errors.localGuardianPhone} className={fieldClass} {...register("localGuardianPhone")} />
              </Field>
            </div>

            <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
              <fieldset>
                <legend className={labelClass}>Vehicle</legend>
                <div className="flex flex-wrap gap-2">
                  {VEHICLE_TYPES.map((v) => (
                    <label key={v} className="cursor-pointer">
                      <input type="radio" value={v} className="peer sr-only" {...register("vehicleType")} />
                      <span className="block rounded-full border border-line bg-white px-5 py-2.5 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white">
                        {v}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {vehicleType !== "None" && (
                <Field id="vehicleRegNo" label="Registration no." required error={errors.vehicleRegNo?.message}>
                  <input id="vehicleRegNo" placeholder="e.g. KL 07 AB 1234" aria-invalid={!!errors.vehicleRegNo} className={fieldClass} {...register("vehicleRegNo")} />
                </Field>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: STAY & PAYMENT DETAILS */}
        {step === 3 && (
          <div className="space-y-6">
            <fieldset>
              <legend className={labelClass}>
                Room type <span aria-hidden className="text-eastay">*</span>
              </legend>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {roomOptions.map((opt) => (
                  <label key={opt.value} className="cursor-pointer">
                    <input type="radio" value={opt.value} className="peer sr-only" {...register("roomOption")} />
                    <span className="flex items-center justify-between rounded-2xl border border-line bg-mint/40 px-4 py-3.5 text-sm font-bold transition-colors peer-checked:border-deep peer-checked:bg-deep peer-checked:text-white">
                      <span>{opt.label}</span>
                      <span>{formatRupees(opt.pricePerMonth)}/mo</span>
                    </span>
                  </label>
                ))}
              </div>
              <FieldError message={errors.roomOption?.message} />
            </fieldset>

            {/* Prefilled agreement terms */}
            <div className="grid gap-3 rounded-2xl border border-line bg-mint/50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-muted">Monthly rent</p>
                <p className="font-extrabold text-ink">{formatRupees(selectedRoom.pricePerMonth)} / month</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted">Rent due date</p>
                <p className="font-extrabold text-ink">On or before {REGISTRATION_DEFAULTS.rentDueDay}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted">Minimum stay</p>
                <p className="font-extrabold text-ink">{REGISTRATION_DEFAULTS.minimumStayMonths} months from joining</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted">Notice to vacate</p>
                <p className="font-extrabold text-ink">{REGISTRATION_DEFAULTS.noticePeriodMonths} month in advance</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs font-semibold text-muted">Security deposit</p>
                <p className="font-bold text-ink">{REGISTRATION_DEFAULTS.securityDepositNote}</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="advancePaid" label="Advance paid (₹)" optional error={errors.advancePaid?.message}>
                <input id="advancePaid" inputMode="decimal" placeholder="0" aria-invalid={!!errors.advancePaid} className={fieldClass} {...register("advancePaid")} />
              </Field>

              <Field id="paymentMode" label="Payment mode" required error={errors.paymentMode?.message}>
                <select id="paymentMode" className={fieldClass} {...register("paymentMode")}>
                  {PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </Field>

              {(paymentMode === "UPI" || paymentMode === "Bank transfer") && (
                <Field id="paymentRefNo" label="Transaction / Ref. no." required error={errors.paymentRefNo?.message} className="sm:col-span-2">
                  <input id="paymentRefNo" placeholder="Enter UPI / bank reference number" aria-invalid={!!errors.paymentRefNo} className={fieldClass} {...register("paymentRefNo")} />
                </Field>
              )}
            </div>
          </div>
        )}

        {/* STEP 5: TERMS, RESPONSIBILITIES & SIGNATURE */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="max-h-72 space-y-5 overflow-y-auto rounded-2xl border border-line bg-paper p-5 text-sm leading-relaxed text-ink">
              <div>
                <h3 className="font-display text-base font-extrabold text-deep">5. Terms &amp; Conditions</h3>
                <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-[13px] text-muted">
                  {TERMS_AND_CONDITIONS.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-line pt-4">
                <h3 className="font-display text-base font-extrabold text-deep">6. Resident Responsibilities</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] text-muted">
                  {RESIDENT_RESPONSIBILITIES.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-mint/40 p-4">
              <p className="text-xs leading-relaxed text-muted">{DECLARATION_TEXT}</p>
              <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm font-bold text-ink">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 shrink-0 accent-eastay"
                  {...register("acceptedTerms")}
                />
                <span>I have read and agree to the Terms &amp; Conditions, Resident Responsibilities, and Declaration.</span>
              </label>
              <FieldError message={errors.acceptedTerms?.message} />
            </div>

            <Controller
              control={control}
              name="signatureDataUrl"
              render={({ field }) => (
                <SignaturePad
                  value={field.value}
                  error={errors.signatureDataUrl?.message}
                  onChange={field.onChange}
                />
              )}
            />

            <div className="grid gap-5 sm:grid-cols-3">
              <Field id="confirmName" label="Resident name" error={undefined}>
                <input id="confirmName" readOnly value={fullName || "—"} className={cn(fieldClass, "opacity-75")} />
              </Field>
              <Field id="place" label="Place" required error={errors.place?.message}>
                <input id="place" placeholder="e.g. Kochi" aria-invalid={!!errors.place} className={fieldClass} {...register("place")} />
              </Field>
              <Field id="declarationDate" label="Date" required error={errors.declarationDate?.message}>
                <input id="declarationDate" type="date" readOnly className={cn(fieldClass, "opacity-75")} {...register("declarationDate")} />
              </Field>
            </div>
          </div>
        )}

        {invalidMessage && (
          <div role="alert" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900">
            {invalidMessage}
          </div>
        )}

        {submitState.status === "error" && (
          <div role="alert" className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">
            <p className="font-bold">
              {submitState.reason === "not_configured"
                ? "Admin dashboard backend is not connected yet."
                : "Submission failed."}
            </p>
            <p className="mt-1">{submitState.message}</p>
            <a
              href={buildWhatsAppUrl(generalWhatsAppMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-wa px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-wa-d"
            >
              <MessageCircle className="size-3.5" aria-hidden />
              Message us on WhatsApp
            </a>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
          {step > 0 ? (
            <button
              type="button"
              onClick={prevStep}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-mint"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </button>
          ) : (
            <span />
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 rounded-full bg-deep px-7 py-3.5 text-sm font-extrabold text-white transition-colors hover:bg-forest"
            >
              Continue
              <ArrowRight className="size-4" aria-hidden />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full bg-eastay px-7 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_30px_rgba(5,128,90,0.28)] transition-colors hover:bg-eastay-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" aria-hidden />
                  Submitting&hellip;
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden />
                  Submit registration
                </>
              )}
            </button>
          )}
        </div>
      </form>

      {process.env.NODE_ENV !== "production" && !isRegistrationConfigured() && (
        <div className="mt-4 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            <strong className="font-semibold">Developer notice:</strong> no registration backend is connected yet
            (<code>NEXT_PUBLIC_REGISTRATION_ENDPOINT</code> is empty). All form validations and file uploads work, and
            will connect to your admin dashboard once configured.
          </p>
        </div>
      )}
    </div>
  );
}
