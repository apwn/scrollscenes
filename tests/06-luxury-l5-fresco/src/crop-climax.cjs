// Phone crop of the climax. Both halves get the same crop, so the pair stays locked. Run once: node src/crop-climax.cjs
const sharp = require('sharp'); const path = require('path');
const box = { left: 570, top: 0, width: 600, height: 676 };
(async () => { for (const k of ['sketch', 'color'])
  await sharp(path.join(__dirname, `../assets/magnific/panel-4-${k}-1200.webp`)).extract(box)
    .webp({ quality: 82, effort: 6 }).toFile(path.join(__dirname, `art/panel-4-${k}-phone.webp`)); })();
