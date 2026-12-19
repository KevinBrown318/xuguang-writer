const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await browser.newPage({viewport:{width:1440,height:935}})
page.on('pageerror',e=>console.error('ERROR',e))
page.on('console',m=>m.type()==='error'&&console.log('CONSOLE',m.text()))
await page.goto(pathToFileURL(path.resolve('test.html')).href)
await page.waitForSelector('.dashboard',{timeout:5000})
const snap=async(name,w=1440,h=935)=>{
await page.setViewportSize({width:w,height:h})
await page.evaluate(()=>document.fonts.ready)
await page.waitForTimeout(200)
await page.screenshot({path:name+'.png'})
}
await snap('desktop')
await snap('laptop',1280,768)
await snap('mobile',390,844)
await page.setViewportSize({width:1440,height:935})
for(const [i,k] of ['home','library','plan','people','scenes','editor','notes','practice','stats'].entries()){
 if(!i)continue
 await page.locator('.navitem').nth(i).click({timeout:2400})
 await snap(k)
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
