import { hostels } from "@/config/hostels";
import { REGISTRATION_DEFAULTS } from "@/config/registration";
import { calculateAge, getRoomOptionsForHostel, type RegistrationFormValues } from "./schema";

export type RegistrationSubmitResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed"; message: string };

export function isRegistrationConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_REGISTRATION_ENDPOINT);
}


const MAX_IMAGE_SIDE = 2000;
const SHRINK_ABOVE_BYTES = 800 * 1024;

/**
 * Phone photos are often 4 to 8 MB, which is slow to upload on mobile data.
 * Big images are scaled down (longest side 2000 px) and saved as JPEG. PDFs and small files are left alone.
 * If anything goes wrong the original file is sent unchanged.
 */
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size <= SHRINK_ABOVE_BYTES) return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

async function buildRegistrationFormData(values: RegistrationFormValues): Promise<FormData> {
  const fd = new FormData();
  const hostel = hostels.find((h) => h.id === values.hostelId);
  const room = getRoomOptionsForHostel(values.hostelId).find((r) => r.value === values.roomOption);
  const age = calculateAge(values.dateOfBirth);

  const fields: Record<string, string> = {
    hostelId: values.hostelId,
    hostelName: hostel?.name ?? values.hostelId,
    dateOfJoining: values.dateOfJoining,
    fullName: values.fullName,
    guardianName: values.guardianName,
    dateOfBirth: values.dateOfBirth,
    age: age !== null ? String(age) : "",
    bloodGroup: values.bloodGroup,
    nationality: values.nationality,
    mobile: values.mobile,
    whatsapp: values.whatsapp,
    email: values.email,
    idProofType: values.idProofType,
    idNumber: values.idNumber,
    permanentAddress: values.permanentAddress,
    city: values.city,
    state: values.state,
    pinCode: values.pinCode,
    occupation: values.occupation === "Other" ? values.occupationOther : values.occupation,
    companyOrInstitution: values.companyOrInstitution,
    designationOrCourse: values.designationOrCourse,
    employeeOrStudentId: values.employeeOrStudentId,
    officeOrCollegeAddress: values.officeOrCollegeAddress,
    emergencyName: values.emergencyName,
    emergencyRelationship: values.emergencyRelationship,
    emergencyPhone: values.emergencyPhone,
    emergencyAltPhone: values.emergencyAltPhone,
    localGuardianName: values.localGuardianName,
    localGuardianPhone: values.localGuardianPhone,
    vehicleType: values.vehicleType,
    vehicleRegNo: values.vehicleRegNo,
    roomType: room?.label ?? values.roomOption,
    monthlyRent: room ? String(room.pricePerMonth) : "",
    rentDueDay: REGISTRATION_DEFAULTS.rentDueDay,
    advancePaid: values.advancePaid || "0",
    paymentMode: values.paymentMode,
    paymentRefNo: values.paymentRefNo,
    acceptedTerms: String(values.acceptedTerms),
    signatureDataUrl: values.signatureDataUrl,
    place: values.place,
    declarationDate: values.declarationDate,
    submittedAt: new Date().toISOString(),
  };

  for (const [k, v] of Object.entries(fields)) {
    fd.append(k, v);
  }

  const [photo, idProofFile, officeIdFile] = await Promise.all([
    shrinkImage(values.photo),
    shrinkImage(values.idProofFile),
    values.officeIdFile ? shrinkImage(values.officeIdFile) : Promise.resolve(undefined),
  ]);
  fd.append("photo", photo);
  fd.append("idProofFile", idProofFile);
  if (officeIdFile) fd.append("officeIdFile", officeIdFile);

  return fd;
}

/**
 * Submits a resident registration (including uploaded files and signature) to
 * NEXT_PUBLIC_REGISTRATION_ENDPOINT for admin approval.
 */
export async function submitRegistration(values: RegistrationFormValues): Promise<RegistrationSubmitResult> {
  const endpoint = process.env.NEXT_PUBLIC_REGISTRATION_ENDPOINT;

  if (!endpoint) {
    console.warn("[Eastay] Registration NOT sent: NEXT_PUBLIC_REGISTRATION_ENDPOINT is not configured.");
    return {
      ok: false,
      reason: "not_configured",
      message: "Registration backend is not connected yet. Your details were validated, but nothing was submitted.",
    };
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      body: await buildRegistrationFormData(values),
      signal: AbortSignal.timeout(90_000),
    });
    if (!res.ok) {
      throw new Error(`Registration endpoint responded with ${res.status}`);
    }
    return { ok: true };
  } catch (error) {
    console.error("[Eastay] Registration submission failed", error);
    return {
      ok: false,
      reason: "failed",
      message: "We couldn't submit your registration right now. Please try again or contact the hostel team.",
    };
  }
}
