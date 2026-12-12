import { requireSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { User, Mail, Building2, Shield } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await requireSession();
  const user = await prisma.user.findUnique({ where: { id: session.id } });

  const [posted, teams, submissions] = await Promise.all([
    user?.role === "STUDENT" ? 0 : prisma.challenge.count({ where: { posterId: session.id } }),
    prisma.teamMember.count({ where: { userId: session.id } }),
    prisma.submission.count({ where: { team: { members: { some: { userId: session.id } } } } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Profile</h1>

      <Card className="mb-6">
        <CardContent className="p-6 flex items-center gap-5">
          <div className="h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-2xl font-bold">
            {session.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{session.name}</h2>
            <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {session.email}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="default">{session.role}</Badge>
              {session.orgName && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> {session.orgName}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-5 text-center">
          <p className="text-2xl font-bold text-slate-900">{posted}</p>
          <p className="text-xs text-slate-500">Challenges </p>
        </CardContent></Card>
        <Card><CardContent className="p-5 text-center">
          <p className="text-2xl font-bold text-slate-900">{teams}</p>
          <p className="text-xs text-slate-500">Teams joined</p>
        </CardContent></Card>
        <Card><CardContent className="p-5 text-center">
          <p className="text-2xl font-bold text-slate-900">{submissions}</p>
          <p className="text-xs text-slate-500">Submissions</p>
        </CardContent></Card>
      </div>

      <Card className="mt-6">
        <CardHeader><h2 className="font-semibold text-slate-900">Account</h2></CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-2"><Shield className="h-4 w-4" /> Role</span>
            <span className="font-medium text-slate-900 capitalize">{session.role.toLowerCase()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 flex items-center gap-2"><User className="h-4 w-4" /> Member since</span>
            <span className="font-medium text-slate-900">
              {user ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "—"}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}