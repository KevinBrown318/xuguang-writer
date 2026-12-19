const esbuild=require('esbuild'),fs=require('node:fs')
const read=path=>fs.readFileSync(path)
const asset=path=>'url("data:image/png;base64,'+read(path).toString('base64')+'")'
const fontpath='node_modules/@fontsource/noto-serif-sc/'
const fonts=read(fontpath+'700.css').toString().replace(/url\((.+?\.woff2)\) format\('woff2'\), url\(.+?\) format\('woff'\)/g,(_,file)=>'url(data:font/woff2;base64,'+read(fontpath+file).toString('base64')+') format("woff2")')
const notices=['react','react-dom','scheduler','lucide-react','@fontsource/noto-serif-sc'].map(d=>d+'\n'+read('node_modules/'+d+'/'+fs.readdirSync('node_modules/'+d).find(f=>/^LICENSE/i.test(f)))).join('\n')
const out=esbuild.buildSync({entryPoints:['Main.jsx'],write:false,outdir:'bundle',bundle:true,legalComments:'inline',minify:true,charset:'utf8',target:'chrome108',define:{'process.env.NODE_ENV':'"production"'}}).outputFiles
const get=ext=>out.find(o=>o.path.endsWith(ext)).text
const html='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>叙光 · 小说创作与写作练习</title><meta name="theme-color" content="#171720"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22%3E%3Crect width=%2240%22 height=%2240%22 rx=%2210%22 fill=%22%23251d38%22/%3E%3Cpath fill=%22%23beaaff%22 d=%22M3 14L18 17L36 6L25 33L15 23Z%22/%3E%3C/svg%3E"><style>'+fonts+get('.css').replaceAll('var(--harbor)','none').replaceAll('var(--quill)','none')+'.avatar,.hero:before,.cover:before,.coverlist button:before{background-image:'+asset('harbor.png')+'}.dailycard:before{background-image:'+asset('quill.png')+'}'+'</style></head><body><div id="root"></div><script>'+get('.js').replace(/<\/script/gi,'<\\/script')+'</script><!--\n'+notices.replaceAll('--','- -')+'--></body></html>'
fs.writeFileSync('test.html',html)
if(process.argv.includes('release')){fs.mkdirSync('./dist',{recursive:true});fs.writeFileSync('./dist/叙光.html',html)}
console.log('Built',html.length)
