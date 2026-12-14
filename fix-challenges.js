const fs = require('fs');
const content = fs.readFileSync('src/app/(app)/challenges/page.tsx', 'utf8');

const oldStr = `              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}`;

const newStr = `              })}
            </div>
          }
        </div>
      </section>
    </div>
  );
}`;

if (content.includes(oldStr)) {
  const newContent = content.replace(oldStr, newStr);
  fs.writeFileSync('src/app/(app)/challenges/page.tsx', newContent, 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Old string not found');
}