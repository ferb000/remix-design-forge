import {readFile,writeFile} from 'node:fs/promises';
const entry=new URL('../dist/index.html',import.meta.url);
const html=await readFile(entry,'utf8');
// Admin/404 shells keep application scripts but never inherit public SEO content.
function shell(title) {
  return html.replace(/<title>[^<]*<\/title>/, '<title>'+title+'</title>')
    .replace(/<meta (?:property="og:[^"]+"|name="(?:twitter:[^"]+|description)")[^>]*>/g,'')
    .replace(/<link rel="canonical"[^>]*>/,'')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'')
    .replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="noindex, nofollow" />')
    .replace(/<div id="root">[\s\S]*?<\/main>\s*<\/div>/,'<div id="root"></div>');
}
await writeFile(new URL('../dist/admin.html',import.meta.url),shell('Design Forge | Admin'));
await writeFile(new URL('../dist/404.html',import.meta.url),shell('Page not found | Design Forge'));
