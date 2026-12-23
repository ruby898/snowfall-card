import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs';
const inline=file=>read(file,'utf8');
const data=file=>read(file).toString('base64');
write("index.html",inline('card.html')
  .replace('/*LICENSE*/',()=> '/*'+inline('OFL.txt')+'*/')
  .replace('@FONT@',data('great-vibes.woff2'))
  .replace('@POSTER@',existsSync('poster.webp')?data('poster.webp'):'')
  .replace('//APP',()=>['geometry','scene','intro','renderer','music','card'].map(n=>inline(n+'.js')).join('\n')));
