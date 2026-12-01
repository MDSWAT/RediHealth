"use client";

/** The online doctor module is available around the clock. */
export const DUTY_HOURS = "24/7";

export interface OnCallStatus {
  isOnDuty: boolean;
}

const ALWAYS_ON_DUTY: OnCallStatus = { isOnDuty: true };

/** The on-call doctor is available 24/7, every day. */
export function useOnCallStatus(): OnCallStatus {
  return ALWAYS_ON_DUTY;
}
