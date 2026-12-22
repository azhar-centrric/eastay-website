import { hostels } from "@/config/hostels";
import { REGISTRATION_DEFAULTS } from "@/config/registration";
import { calculateAge, getRoomOptionsForHostel, type RegistrationFormValues } from "./schema";

export type RegistrationSubmitResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "failed"; message: string };

export function isRegistrationConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_REGISTRATION_ENDPOINT);
}

function buildRegistrationFormData(values: RegistrationFormValues): FormData {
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

  fd.append("photo", values.photo);
  fd.append("idProofFile", values.idProofFile);
  if (values.officeIdFile) fd.append("officeIdFile", values.officeIdFile);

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
      body: buildRegistrationFormData(values),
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
