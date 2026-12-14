const fs = require('fs');
const content = fs.readFileSync('src/app/(app)/dashboard/page.tsx', 'utf8');

const oldStr = 'const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));';
const newStr = 'const daysLeft = Math.ceil((new Date(challenge.deadline).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));';

if (content.includes(oldStr)) {
  const newContent = content.replace(oldStr, newStr);
  const mapStart = 'memberships.map(({ team }) => {';
  const mapReplacement = '(() => {\n                  const now = new Date();\n                  return memberships.map(({ team }) => {';
  const newContent = newContent.replace(mapStart, mapReplacement);
  fs.writeFileSync('src/app/(app)/dashboard/page.tsx', newContent, 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Old string not found');
}