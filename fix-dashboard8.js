const fs = require('fs');
const content = fs.readFileSync('src/app/(app)/dashboard/page.tsx', 'utf8');

const oldStr = `                );
              })}

            </div>
          )}
        </div>
      </div>
    );`;

const newStr = `                );
              })

            </div>
          }
        </div>
      </div>
    );`;

if (content.includes(oldStr)) {
  const newContent = content.replace(oldStr, newStr);
  fs.writeFileSync('src/app/(app)/dashboard/page.tsx', newContent, 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Old string not found');
}