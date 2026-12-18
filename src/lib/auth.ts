import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { prisma } from "./prisma";
import { generateRandomToken, hashToken } from "./security";

export const SESSION_COOKIE_NAME = "expirealert_session";
export const WORKSPACE_COOKIE_NAME = "expirealert_workspace";
const SESSION_TTL_DAYS = 14;

export interface AuthContext {
  user: {
    id: string;
    email: string;
    role: string;
    fullName: string;
    preferredLanguage: string;
    theme: string;
  };
  sessionId: string;
  activeWorkspace: {
    id: string;
    name: string;
    type: string;
    memberRole: string;
  };
  workspaces: Array<{
    id: string;
    name: string;
    type: string;
    memberRole: string;
  }>;
}

export async function createUserSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null }
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = generateRandomToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      userAgent: meta?.userAgent ?? null,
      ipAddress: meta?.ipAddress ?? null,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function getAuthContext(req?: NextRequest): Promise<AuthContext | null> {
  const cookieStore = req ? req.cookies : await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          profile: true,
          workspaceMembers: {
            include: { workspace: true },
            orderBy: { joinedAt: "asc" },
          },
        },
      },
    },
  });

  if (!session || session.revokedAt || session.expiresAt < new Date() || !session.user.isActive) {
    return null;
  }

  let memberships = session.user.workspaceMembers;
  if (memberships.length === 0) {
    const personalWs = await prisma.workspace.create({
      data: {
        name: "Personal Vault",
        type: "PERSONAL",
        ownerId: session.user.id,
        members: {
          create: { userId: session.user.id, role: "OWNER" },
        },
      },
    });
    memberships = [
      {
        id: "init",
        workspaceId: personalWs.id,
        userId: session.user.id,
        role: "OWNER",
        joinedAt: new Date(),
        workspace: personalWs,
      },
    ];
  }

  const workspaces = memberships.map((m) => ({
    id: m.workspace.id,
    name: m.workspace.name,
    type: m.workspace.type,
    memberRole: m.role,
  }));

  const requestedWorkspaceId =
    req?.headers.get("x-workspace-id") || cookieStore.get(WORKSPACE_COOKIE_NAME)?.value;
  const activeWorkspace =
    workspaces.find((w) => w.id === requestedWorkspaceId) || workspaces[0];

  return {
    user: {
      id: session.user.id,
      email: session.user.email,
      role: session.user.role,
      fullName: session.user.profile?.fullName || session.user.email.split("@")[0],
      preferredLanguage: session.user.profile?.preferredLanguage || "en",
      theme: session.user.profile?.theme || "system",
    },
    sessionId: session.id,
    activeWorkspace,
    workspaces,
  };
}

export function canManageWorkspace(memberRole: string): boolean {
  return memberRole === "OWNER" || memberRole === "ADMIN";
}

export function getRequestMeta(req: NextRequest) {
  return {
    ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
    userAgent: req.headers.get("user-agent") || "unknown",
  };
}
