/**
 * Residency agreement constants, terms, and defaults used by the /register form.
 * Update DEFAULT_RENT_DUE_DAY or DEFAULT_SECURITY_DEPOSIT here when finalizing policy.
 */

export const REGISTRATION_DEFAULTS = {
  rentDueDay: "5th of every month",
  securityDepositNote: "Confirmed at check-in",
  minimumStayMonths: 3,
  noticePeriodMonths: 1,
} as const;

export const TERMS_AND_CONDITIONS = [
  "The resident must stay for a minimum period of three (3) months from the date of joining.",
  "Rent must be paid in advance on or before the due date every month. Late payment may attract a late fee.",
  "The resident must give the management at least one (1) month's written notice before vacating the room. If the stay ends before 3 months or without notice, the advance / deposit may be adjusted towards the shortfall.",
  "The security deposit will be refunded at the time of vacating, after adjusting any pending dues, damages or lost items (keys, access card, locker key).",
  "Any damage to hostel property, furniture or fittings will be charged to the resident(s) responsible.",
  "Eastay is a 100% alcohol- and smoke-free premises. Smoking, alcohol, drugs, gambling and any illegal activity are strictly prohibited inside the building and compound.",
  "Visitors are not allowed inside rooms. Visitors may meet residents in the lobby during visiting hours with the management's permission. Overnight guests are not allowed.",
  "Quiet hours must be maintained from 10:00 PM to 6:00 AM.",
  "Food is not allowed inside the rooms; please use the dining area and kitchen. Cooking is allowed only in the kitchen.",
  "Residents must keep their bed space, rooms and common areas clean. Rooms, washrooms and common areas are cleaned once a week, and bed linen (bedsheet and pillow cover) is changed once a week.",
  "Each resident must keep personal belongings and valuables in the locker provided. The management is not responsible for loss of personal belongings, cash or valuables.",
  "Vehicles are parked at the owner's risk in the space allotted by the management.",
  "Use of heaters, induction stoves or other high-power appliances inside rooms is not allowed.",
  "A copy of a valid ID proof and a recent photograph is mandatory. Resident details may be shared with the police or authorities for verification when required by law.",
  "Room or bed changes are allowed only with the management's permission.",
  "The management may inspect rooms for maintenance, safety or cleanliness, with prior notice to the residents wherever possible.",
  "Violation of any rule, misbehaviour, or non-payment of rent may result in termination of stay without refund of the advance.",
] as const;

export const RESIDENT_RESPONSIBILITIES = [
  "Maintain discipline and cleanliness, and respect other residents and hostel staff.",
  "Use electricity and water responsibly; switch off lights, fans and AC when leaving the room.",
  "Follow the house rules displayed in the hostel.",
  "Inform the management immediately about any maintenance issue, damage or safety concern.",
  "Return the room key, access card and locker key in good condition when vacating.",
] as const;

export const DECLARATION_TEXT =
  "I hereby declare that the information given above is true and correct. I have read and understood the terms, conditions and house rules of Eastay Hostels, and I agree to follow them during my stay. I understand that the management may end my stay if I break these rules.";
