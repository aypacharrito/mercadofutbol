// The publishable key is written into the pages when they are built, so the browser and the server agree on it.
export const accountsEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
