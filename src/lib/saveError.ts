interface SaveError {
  code?: string;
  message?: string;
}

/** What to tell the person when the database refuses or can't be reached. */
export function saveErrorMessage(error: unknown): string {
  const { code = "", message = "" } = (error ?? {}) as SaveError;
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "Couldn't reach WealthPulse, so nothing was changed. Check your connection and try again.";
  }
  if (code === "PGRST301" || code === "PGRST303" || /jwt/i.test(message)) {
    return "You've been signed out, so nothing was changed. Sign in again and retry.";
  }
  if (code === "P0001") return message; // written for people, in the database rules
  if (code === "42501") return "This entry isn't yours to change, so nothing was changed.";
  if (code.startsWith("22") || code.startsWith("23")) {
    return "One of the values can't be saved, so nothing was changed. Check the amounts and dates.";
  }
  return "Something went wrong on our side, so nothing was changed. Your entry is fine. Try again later.";
}

/** The same, worded for rows that an import had to leave out. */
export function importFailReason(error: unknown): string {
  const fromDatabase = !(error instanceof Error) || "code" in error;
  if (!fromDatabase) return error.message;
  return saveErrorMessage(error).replace("nothing was changed", "those rows weren't added").replace("Your entry is fine", "Your file is fine");
}
