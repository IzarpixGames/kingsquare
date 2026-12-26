// Copia per il server il motore scritto in public/index.html: le regole stanno in un posto solo.
import fs from 'fs';
const h=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
fs.writeFileSync(new URL('../server/motore.gen.js',import.meta.url),h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]+'\nexport {newGame,play,legal,key};\n');
