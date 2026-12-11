// Regenerate the shared enhancement bundle after changing either source stylesheet.
import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const sources=['cinematic.css','mobile-pitstop.css'];
const output="page-enhancements.20261211.css";
writeFileSync(new URL(output,root),sources.map(p=>readFileSync(new URL(p,root),'utf8').trimEnd()).join('\n\n')+'\n');
