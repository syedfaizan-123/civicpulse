const fs = require('fs');
const content = fs.readFileSync('src/app/(app)/dashboard/page.tsx', 'utf8');

const oldStr = `          ) : (
            <div className="space-y-4">

              {memberships.map(({ team }) => {

                const sub = team.submissions[0];

                const challenge = team.challenge;

                const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

                const statusInfo = challenge.status === "OPEN" ? { label: "Open", variant: "success" as const } :

                                 challenge.status === "IN_PROGRESS" ? { label: "In Progress", variant: "warning" as const } :

                                 { label: "Completed", variant: "info" as const };`;

const newStr = `          ) : (
            <div className="space-y-4">

              {(() => {
                  const now = new Date();
                  return memberships.map(({ team }) => {
                    const sub = team.submissions[0];

                    const challenge = team.challenge;

                    const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

                    const statusInfo = challenge.status === "OPEN" ? { label: "Open", variant: "success" as const } :

                                     challenge.status === "IN_PROGRESS" ? { label: "In Progress", variant: "warning" as const } :

                                     { label: "Completed", variant: "info" as const };`;

if (content.includes(oldStr)) {
  const newContent = content.replace(oldStr, newStr);
  fs.writeFileSync('src/app/(app)/dashboard/page.tsx', newContent, 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Old string not found');
}