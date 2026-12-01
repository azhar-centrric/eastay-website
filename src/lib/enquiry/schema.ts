import { z } from "zod";

export const GENDER_OPTIONS = ["Male", "Female", "Prefer not to say"] as const;
export const STATUS_OPTIONS = ["Working Professional", "Student", "Other"] as const;
export const HOSTEL_OPTIONS = ["Kakkanad", "Vennala", "Both", "Not Sure"] as const;

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number")
    .refine((v) => /^\+?[0-9\s\-()]+$/.test(v), "Use digits only (you may include + and spaces)")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 10 && digits <= 15;
    }, "Enter a valid phone number (10 to 15 digits)"),
  gender: z.enum(GENDER_OPTIONS, { error: "Please select an option" }),
  status: z.enum(STATUS_OPTIONS, { error: "Please select your status" }),
  hostel: z.enum(HOSTEL_OPTIONS, { error: "Please select a preferred hostel" }),
  /** Hidden spam trap: people leave it empty, bots tend to fill it. */
  website: z.string().max(200).optional(),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;
