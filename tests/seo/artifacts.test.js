import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../../apps/web/dist/'+path,import.meta.url),'utf8');
test('homepage supplies crawlable HTML, canonical, sharing tags and honest structured data',async()=>{
 const html=await read('index.html');
 assert.match(html,/<h1>Design Forge — Architectural Visualization Studio<\/h1>/);
 assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
 assert.match(html,/rel="canonical" href="https:\/\/designforge3d.com\/"/);
 for(const tag of ['og:title','og:description','og:url','og:image','twitter:image'])assert.ok(html.includes(tag));
 const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.equal(data['@graph'].filter(node=>node['@type']==='Service').length,3);
 assert.equal(data['@graph'][0].email,'designforge25@gmail.com');
 assert.ok(!JSON.stringify(data).includes('555'));
 assert.ok(!JSON.stringify(data).includes('aggregateRating'));
 assert.ok((await read('social-preview.jpg')).length>0);
});
test('sitemap contains only the canonical public page and robots permits public resources',async()=>{
 const sitemap=await read('sitemap.xml');
 assert.equal((sitemap.match(/<loc>/g)||[]).length,1);
 assert.match(sitemap,/<loc>https:\/\/designforge3d.com\/<\/loc>/);
 const robots=await read('robots.txt');assert.match(robots,/Disallow: \/admin/);assert.match(robots,/Sitemap: https:\/\/designforge3d.com\/sitemap.xml/);
 assert.ok(!robots.includes('Disallow: /assets'));
});
test('admin and error shells exclude public metadata and indexing before JavaScript',async()=>{
 for(const path of ['admin.html','404.html']){
 const html=await read(path);
 assert.match(html,/<meta name="robots" content="noindex, nofollow"/);
 assert.ok(!html.includes('rel="canonical"'));assert.ok(!html.includes('application/ld+json'));
 assert.ok(!html.includes('<h1>Design Forge'));assert.ok(!html.includes('property="og:'));
 assert.match(html,/<div id="root"><\/div>/);
 }
});
