import { auth, currentUser } from "@clerk/nextjs/server";
import { accountsEnabled } from "@/lib/clerk";

export type Viewer = { userId: string; email: string | null; firstName: string | null };

const serverReady = () => accountsEnabled && Boolean(process.env.CLERK_SECRET_KEY);

/** The signed-in customer's ID, or null for a guest and while accounts are not connected. */
export async function getViewerId(): Promise<string | null> {
  if (!serverReady()) return null;
  return (await auth()).userId;
}

/** The signed-in customer, or null for a guest and while accounts are not connected. */
export async function getViewer(): Promise<Viewer | null> {
  if (!serverReady()) return null;
  const [{ userId }, user] = await Promise.all([auth(), currentUser()]);
  if (!userId) return null;
  return {
    userId,
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    firstName: user?.firstName ?? null,
  };
}
