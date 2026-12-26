// gera o CHANGELOG.md a partir de patch.js
const fs=require('fs'),P=new Function(fs.readFileSync(__dirname+'/patch.js','utf8')+';return PATCH')();
fs.writeFileSync(__dirname+'/../CHANGELOG.md','# Atualizações\n'+P.map(p=>`\n## ${p.v} (${p.d})\n${p.n.map(x=>'- '+x).join('\n')}\n`).join(''));
