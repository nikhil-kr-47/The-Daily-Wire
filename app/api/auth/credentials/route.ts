import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getSession, createSession } from "@/lib/auth";

// Lets the logged-in admin change their username and/or password.
// Requires the current password to be re-entered — a valid session cookie
// alone isn't enough to change credentials.
export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const { currentPassword, newUsername, newPassword, confirmPassword } = await req.json();

  if (!currentPassword) {
    return NextResponse.json(
      { error: "Enter your current password to confirm changes." },
      { status: 400 }
    );
  }

  // Single-admin app — there's exactly one row. Look it up directly rather
  // than by session.username, in case the username was already changed in
  // another tab since this session cookie was issued.
  const admin = await db.admin.findFirst();
  if (!admin) {
    return NextResponse.json({ error: "Admin account not found." }, { status: 500 });
  }

  const validPassword = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!validPassword) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
  }

  const trimmedUsername =
    typeof newUsername === "string" && newUsername.trim() ? newUsername.trim() : admin.username;

  if (trimmedUsername.length < 3) {
    return NextResponse.json(
      { error: "Username must be at least 3 characters." },
      { status: 400 }
    );
  }

  const data: { username: string; passwordHash?: string } = { username: trimmedUsername };

  if (newPassword) {
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }
    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmation don't match." },
        { status: 400 }
      );
    }
    data.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  let updated;
  try {
    updated = await db.admin.update({ where: { id: admin.id }, data });
  } catch (err: any) {
    // Only reachable if this ever becomes a multi-admin table.
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    }
    throw err;
  }

  // Re-issue the session cookie so a username change doesn't bounce the
  // admin out — the JWT payload carries the username.
  await createSession(updated.username);

  return NextResponse.json({ ok: true, username: updated.username });
}
