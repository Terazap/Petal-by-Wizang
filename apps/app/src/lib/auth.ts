import { auth, currentUser } from "@clerk/nextjs/server";

export function isClerkConfigured(): boolean {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  const sk = process.env.CLERK_SECRET_KEY ?? "";
  return (
    pk.startsWith("pk_") &&
    !pk.includes("...") &&
    sk.startsWith("sk_") &&
    !sk.includes("...")
  );
}

export async function getOptionalSession(): Promise<{
  clerkUserId: string;
  email: string;
  fullName: string | null;
} | null> {
  if (!isClerkConfigured()) return null;
  const { userId } = await auth();
  if (!userId) return null;
  const user = await currentUser();
  const primaryEmail =
    user?.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ??
    user?.emailAddresses[0]?.emailAddress ??
    `${userId}@users.petal`;

  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || null;
  return {
    clerkUserId: userId,
    email: primaryEmail,
    fullName: name,
  };
}

export function isFounderAdmin(clerkUserId: string, email: string): boolean {
  const idList = (process.env.ADMIN_CLERK_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const emailList = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (idList.length === 0 && emailList.length === 0) {
    return false;
  }

  return idList.includes(clerkUserId) || emailList.includes(email.toLowerCase());
}
