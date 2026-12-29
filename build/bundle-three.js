/* three.js فقط به شکل ماژول ES منتشر می‌شود، ولی بازی یک فایل HTML بدون سرور است.
   این اسکریپت دو فایل build آن را به یک اسکریپت سادهٔ سراسری (THREE) تبدیل می‌کند.
   اجرا:  node build/bundle-three.js <پوشهٔ بستهٔ three از npm>  */
const fs = require('fs'), path = require('path'), dir = process.argv[2], rd = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const names = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [a, b = a] = x.split(/\s+as\s+/); return [a, b]; });
const obj = s => '{' + names(s).map(([a, b]) => a === b ? a : `${b}:${a}`).join(',') + '}';
const slim = s => s.replace(/^[ \t]*\/\*\*[\s\S]*?\*\/[ \t]*\n/gm, '').replace(/^[ \t]*\/\/.*\n/gm, '').replace(/^[ \t]+/gm, '').replace(/\n{2,}/g, '\n');
const cut = s => { const out = []; s = s.replace(/^export \{([\s\S]*?)\}( from '[^']+')?;?[ \t]*$/gm, (_, l, from) => { if (!from) out.push(l); return ''; }); return [s, out.join(',')]; };
let [core, ce] = cut(rd('build/three.core.js')), [mod, me] = cut(rd('build/three.module.js')), im = '';
mod = mod.replace(/^import \{([\s\S]*?)\} from '\.\/three\.core\.js';?/gm, (_, l) => { im += names(l).map(([a, b]) => a === b ? a : `${a}:${b}`).join(',') + ','; return ''; });
if (/^(import|export)\b/m.test(core + mod)) throw new Error('import/export باقی مانده');
const ver = JSON.parse(rd('package.json')).version, lic = rd('LICENSE').trim();
const js = `/*! three.js ${ver}\n${lic}\n*/\nconst THREE=(()=>{'use strict';\nconst CORE=(()=>{${slim(core)}\nreturn ${obj(ce)};})();\nconst {${im}}=CORE;\n${slim(mod)}\nreturn {...CORE,...${obj(me)}};})();\n`.replace(/<\/script/gi, '<\\/script');
fs.writeFileSync(path.join(__dirname, '../js/three.js'), js); console.log(ver, js.length);
