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

    // 1. Color replacement
    content = content.replace(/neo-cyan/g, 'kine-orange');
    content = content.replace(/neo-mint/g, 'yellow-400');
    
    // 2. Terminology replacement
    content = content.replace(/SMART<span className="text-kine-orange">CITY<\/span>/g, 'URBAN<span className="text-kine-orange">ODYSSEY</span>');

    // 3. Roundings (rounded-lg, rounded-xl, rounded-2xl, rounded-3xl -> rounded-full or rounded-[2rem] for big blocks)
    // Buttons and badges typically use smaller padding or w-10.
    // For safety, generic replace to rounded-full for sm/md/lg/xl, and 3xl -> [2rem]
    content = content.replace(/rounded-md/g, 'rounded-full');
    content = content.replace(/rounded-lg/g, 'rounded-full');
    content = content.replace(/rounded-xl/g, 'rounded-full');
    content = content.replace(/rounded-2xl/g, 'rounded-[2rem]');
    content = content.replace(/rounded-3xl/g, 'rounded-[2rem]');
    
    // Fix shadow colors if hardcoded
    content = content.replace(/#00F2FF/g, '#FF6B00');
    content = content.replace(/#00FFAB/g, '#FACC15');
    content = content.replace(/0,\s*242,\s*255/g, '255,107,0'); // rgb for shadow hover
    
    if (original !== content) {
        fs.writeFileSync(file, content);
        console.log(`Updated theme classes in ${file}`);
    }
});

console.log('Finished refactoring aesthetics.');
