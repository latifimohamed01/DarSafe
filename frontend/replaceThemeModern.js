const fs = require('fs');
const path = require('path');

const walkSync = function(dir, filelist) {
  let files = fs.readdirSync(dir);
  filelist = filelist || [];
  files.forEach(function(file) {
    if (fs.statSync(dir + '/' + file).isDirectory()) {
      filelist = walkSync(dir + '/' + file, filelist);
    }
    else {
      if (file.endsWith('.jsx') || file.endsWith('.js')) {
        filelist.push(dir + '/' + file);
      }
    }
  });
  return filelist;
};

const files = walkSync(path.join(__dirname, 'src'));

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // 1. Color replacement (kine-orange -> soft-purple, neo-cyan/kine-orange shadows)
    content = content.replace(/kine-orange/g, 'soft-purple');
    content = content.replace(/yellow-400/g, 'light-blue');

    // 2. Rounding reductions
    content = content.replace(/rounded-\[2rem\]/g, 'rounded-3xl');
    content = content.replace(/rounded-full/g, 'rounded-2xl');

    // 3. Shadow color adjustments (RGB for soft purple is 149, 140, 232)
    content = content.replace(/255,\s*107,\s*0/g, '149,140,232');
    content = content.replace(/#FF6B00/g, '#958CE8');
    content = content.replace(/#00F2FF/g, '#958CE8'); // Catch any leftover neo-cyan shadows
    content = content.replace(/0,\s*242,\s*255/g, '149,140,232'); 

    // Soften shadows generally to neumorphic/glass format instead of intense cyber glows
    content = content.replace(/shadow-\[0_0_20px_/g, 'shadow-[0_4px_20px_');
    content = content.replace(/shadow-\[0_0_15px_/g, 'shadow-[0_4px_15px_');

    // Convert fixed absolute blacks to navy/white supportive backgrounds
    // bg-black/40 -> backdrop-blur-md bg-neo-panel
    content = content.replace(/bg-black\/40/g, 'bg-neo-panel');

    if (original !== content) {
        fs.writeFileSync(file, content);
        console.log(`Updated layout in ${file}`);
    }
});

console.log('Finished minimal redesign.');
