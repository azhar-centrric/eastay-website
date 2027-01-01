import { z } from "zod";
import { roomTypeLabel, type HostelId, type RoomType } from "@/config/hostels";

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const DOC_MIME_TYPES = [...IMAGE_MIME_TYPES, "application/pdf"] as const;

export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const ID_PROOF_TYPES = ["Aadhaar", "Passport", "Driving licence", "Voter ID"] as const;
export const OCCUPATIONS = ["Working professional", "Student", "Other"] as const;
export const VEHICLE_TYPES = ["None", "Bike", "Car"] as const;

export type RoomOptionValue = `${RoomType}-${3 | 4 | 6}`;

/**
 * Room choices on the registration form. Prices are not shown or collected here:
 * the management confirms the rent when the registration is approved.
 * To add or remove a choice, edit this list (and the portal's HOSTEL_ROOM_OPTIONS to match).
 */
const REGISTRATION_SHARING: Record<HostelId, Record<RoomType, (3 | 4 | 6)[]>> = {
  "hostel-1": { ac: [4, 6], "non-ac": [] },
  "hostel-2": { ac: [3, 4, 6], "non-ac": [3, 4, 6] },
};

export function getRoomOptionsForHostel(hostelId: HostelId): {
  value: RoomOptionValue;
  label: string;
  type: RoomType;
  sharing: 3 | 4 | 6;
}[] {
  const groups = REGISTRATION_SHARING[hostelId] ?? REGISTRATION_SHARING["hostel-1"];
  return (["ac", "non-ac"] as const).flatMap((type) =>
    groups[type].map((sharing) => ({
      value: `${type}-${sharing}` as RoomOptionValue,
      label: `${sharing} Sharing (${roomTypeLabel[type]})`,
      type,
      sharing,
    })),
  );
}

export function calculateAge(dobString: string): number | null {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

const phoneSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Please enter ${label}`)
    .refine((v) => /^\+?[0-9\s\-()]+$/.test(v), "Use digits only (you may include + and spaces)")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 10 && digits <= 15;
    }, "Enter a valid phone number (10 to 15 digits)");

const optionalPhoneSchema = z
  .string()
  .trim()
  .refine((v) => !v || /^\+?[0-9\s\-()]+$/.test(v), "Use digits only (you may include + and spaces)")
  .refine((v) => {
    if (!v) return true;
    const digits = v.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 15;
  }, "Enter a valid phone number (10 to 15 digits)");

const requiredFile = (allowedTypes: readonly string[], label: string, hint: string) =>
  z.custom<File>((val) => typeof File !== "undefined" && val instanceof File, {
    message: `Please upload ${label}`,
  })
    .refine((file) => file.size <= MAX_FILE_SIZE_BYTES, "File size must be 5 MB or less")
    .refine((file) => allowedTypes.includes(file.type), hint);

export const registrationSchema = z
  .object({
    // Step 1: Hostel & Resident Details
    hostelId: z.enum(["hostel-1", "hostel-2"]),
    dateOfJoining: z.string().min(1, "Please select your date of joining"),
    photo: requiredFile(IMAGE_MIME_TYPES, "a passport-size photograph", "Upload a JPG, PNG, or WebP image"),
    fullName: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
    guardianName: z.string().trim().min(2, "Please enter father's / guardian's name").max(100, "Name is too long"),
    dateOfBirth: z
      .string()
      .min(1, "Please enter your date of birth")
      .refine((v) => {
        const age = calculateAge(v);
        return age !== null && age >= 16 && age <= 100;
      }, "Resident must be between 16 and 100 years old"),
    bloodGroup: z.enum(BLOOD_GROUPS, { error: "Please select your blood group" }),
    nationality: z.string().trim().min(2, "Please enter your nationality").max(60),
    mobile: phoneSchema("your mobile number"),
    whatsapp: phoneSchema("your WhatsApp number"),
    email: z.string().trim().email("Please enter a valid email address"),
    idProofType: z.enum(ID_PROOF_TYPES, { error: "Please select an ID proof type" }),
    idNumber: z.string().trim().min(4, "Please enter your ID number").max(30, "ID number is too long"),
    idProofFile: requiredFile(DOC_MIME_TYPES, "a copy of your ID proof", "Upload a JPG, PNG, WebP, or PDF file"),
    permanentAddress: z.string().trim().min(5, "Please enter your permanent address").max(300),
    city: z.string().trim().min(2, "Please enter your city").max(80),
    state: z.string().trim().min(2, "Please enter your state").max(80),
    pinCode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),

    // Step 2: Work / Study Details
    occupation: z.enum(OCCUPATIONS, { error: "Please select your occupation" }),
    occupationOther: z.string().trim().max(80),
    companyOrInstitution: z.string().trim().min(2, "Please enter your company or institution name").max(120),
    designationOrCourse: z.string().trim().min(2, "Please enter your designation or course").max(120),
    employeeOrStudentId: z.string().trim().max(60),
    officeOrCollegeAddress: z.string().trim().max(300),
    officeIdFile: requiredFile(DOC_MIME_TYPES, "a copy of your office / college ID", "Upload a JPG, PNG, WebP, or PDF file"),

    // Step 3: Emergency Contact & Vehicle
    emergencyName: z.string().trim().min(2, "Please enter an emergency contact name").max(100),
    emergencyRelationship: z.string().trim().min(2, "Please enter the relationship").max(60),
    emergencyPhone: phoneSchema("an emergency contact number"),
    emergencyAltPhone: optionalPhoneSchema,
    localGuardianName: z.string().trim().max(100),
    localGuardianPhone: optionalPhoneSchema,
    vehicleType: z.enum(VEHICLE_TYPES),
    vehicleRegNo: z.string().trim().max(30),

    // Step 4: Stay & Payment Details
    roomOption: z.enum(["ac-3", "ac-4", "ac-6", "non-ac-3", "non-ac-4", "non-ac-6"]),

    // Step 5: Terms & Declaration
    acceptedTerms: z.boolean().refine((v) => v === true, "You must accept the terms, conditions and house rules"),
    signatureDataUrl: z
      .string()
      .min(1, "Please draw or upload your signature")
      .refine((v) => v.startsWith("data:image/"), "Invalid signature image"),
  })
  .superRefine((data, ctx) => {
    if (data.idProofType === "Aadhaar") {
      const digits = data.idNumber.replace(/\s+/g, "");
      if (!/^\d{12}$/.test(digits)) {
        ctx.addIssue({ code: "custom", path: ["idNumber"], message: "Aadhaar number must be 12 digits" });
      }
    }
    if (data.occupation === "Other" && data.occupationOther.length < 2) {
      ctx.addIssue({ code: "custom", path: ["occupationOther"], message: "Please specify your occupation" });
    }
    if (data.localGuardianName && !data.localGuardianPhone) {
      ctx.addIssue({ code: "custom", path: ["localGuardianPhone"], message: "Please enter local guardian contact number" });
    }
    if (data.vehicleType !== "None" && data.vehicleRegNo.length < 4) {
      ctx.addIssue({ code: "custom", path: ["vehicleRegNo"], message: "Please enter your vehicle registration number" });
    }
    const validRooms = getRoomOptionsForHostel(data.hostelId).map((r) => r.value);
    if (!validRooms.includes(data.roomOption)) {
      ctx.addIssue({ code: "custom", path: ["roomOption"], message: "Please select an available room type for this hostel" });
    }
  });

export type RegistrationFormValues = z.infer<typeof registrationSchema>;

export const STEP_FIELDS: (keyof RegistrationFormValues)[][] = [
  [
    "hostelId",
    "dateOfJoining",
    "photo",
    "fullName",
    "guardianName",
    "dateOfBirth",
    "bloodGroup",
    "nationality",
    "mobile",
    "whatsapp",
    "email",
    "idProofType",
    "idNumber",
    "idProofFile",
    "permanentAddress",
    "city",
    "state",
    "pinCode",
  ],
  ["occupation", "occupationOther", "companyOrInstitution", "designationOrCourse", "employeeOrStudentId", "officeOrCollegeAddress", "officeIdFile"],
  ["emergencyName", "emergencyRelationship", "emergencyPhone", "emergencyAltPhone", "localGuardianName", "localGuardianPhone", "vehicleType", "vehicleRegNo"],
  ["roomOption"],
  ["acceptedTerms", "signatureDataUrl"],
];
