export const uid=()=>crypto.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2)
export const count=s=>(s||'').replace(/\s/g,'').length
export const fmt=n=>Number(n||0).toLocaleString('zh-CN')
export const today=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),('0'+(d.getMonth()+1)).slice(-2),('0'+d.getDate()).slice(-2)].join('-')}
export const wordTotal=p=>p.scenes.reduce((n,s)=>n+count(s.body),0)
export const stamp=n=>n?new Date(n).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):''
export const newScene=(chapter='第一章',title='未命名场景')=>({id:uid(),title,chapter,summary:'',body:'',characters:[],status:'待写',updated:Date.now()})
export const newBook=(title='未命名作品',genre='长篇小说',goal=80000,daily=1000)=>({id:uid(),title,genre,goal,daily,plan:{step:1,done:[],fields:{}},characters:[],scenes:[],activeScene:'',notes:[],updated:Date.now(),log:{},versions:[]})
export const active=p=>p.scenes.find(s=>s.id===p.activeScene)||p.scenes[0]
export function seed(){
const p=newBook('雾港来信','悬疑小说',60000,600)
p.demo=true
p.plan={step:4,done:[1,2,3],fields:{
 logline:'收到亡父七年前寄出的信后，一名修表师必须在灯塔拆除前，找出沉船当夜拨快港口时钟的人。',
 paragraph:'修表师林遥回岛替废弃灯塔拆钟，却收到一封亡父的来信。\n她查出沉船当夜，港口的钟比电台快了七分钟。\n她为替父亲翻案偷出值班簿，发现改钟的人签着母亲的名字。\n拆塔的引线将要接通，她必须决定是否当众播放父亲藏下的录音。\n她播完最后一句，让岛上的人第一次听见那七分钟里所有人的选择。',
 synopsis:'雾港最后一班邮船把林遥和一封迟到七年的信一起送上岸。父亲在信封背面画了一枚擒纵轮，齿间缺了一角。那是他们小时候约定的暗号，意思是，别相信钟面。\n\n拆除队只给了她三天。要还父亲一个清白，林遥得先让一座不再报时的钟开口。'}}
p.characters=[
{id:'lin',name:'林遥',role:'主角',line:'修好一座钟，拆穿自己赖以生活的一个谎言。',motivation:'想确认父亲没有抛下自己。',goal:'拆塔前找出改钟的人。',conflict:'唯一能作证的母亲拒绝再谈那一夜。',arc:'从只想替父亲洗清污名，到承担说出全部真相的代价。',story:'林遥在内陆修表，最擅长从一把混乱的零件里找出多余的那一颗。她七年没回岛，这次打算只住两夜。',appearance:'常戴一只放大镜，袖口有机油的味道。',dilemma:'公开值班簿就会牵连母亲，沉默则意味着接受全岛对父亲的指责。',relations:[{id:'an',text:'母亲，七年来只通电话。'},{id:'yu',text:'一起长大的朋友，也是最后见过父亲的人。'}]},
{id:'yu',name:'余舟',role:'配角',line:'一个送不出信的人，终于把选择权交给收信人。',motivation:'想得到原谅。',goal:'把积压的最后一封信送到。',conflict:'当年是他擅自扣下了信。',arc:'从替别人做决定到学会放手。',story:'他接手了岛上的邮局，明天是最后一个营业日。',secret:'七年前他亲手从邮包里抽走了那封信。',relations:[{id:'lin',text:'一直没能向她道歉。'}]},
{id:'an',name:'陈岸',role:'对立角色',line:'守住丈夫留给她的秘密，直到女儿亲手拆开钟。',motivation:'让女儿过上安稳的日子。',goal:'让拆塔工程如期完成。',conflict:'女儿坚持查清每一分钟。',arc:'终于允许女儿自己判断父亲的选择。',story:'港口退休调度员。她记得所有船的呼号，却说自己早就忘了那天的天气。',relations:[{id:'lin',text:'她尽力保护的女儿。'}]}]
const make=(n,chapter,title,summary,value,start,end,beat,characters,more={})=>({...newScene(chapter,title),id:'s'+n,summary,value,start,end,beat,characters,povId:characters[0],updated:Date.now()-[0,5300,2810,1650,6,7100,7200,7300,7400][n]*60000,...more})
p.scenes=[
make(1,'第一章','末班邮船','林遥回岛拆钟，余舟把一封迟到七年的信塞进她手里。','安宁','+','-','激励事件',['lin','yu'],{status:'已完成',desire:'在天黑前上岛，悄悄完成交接。',conflict:'余舟堵住舷梯，要她签收一封挂号信。',expectation:'只需签一份拆塔交接单。',outcome:'信是死去的父亲写的。',turn:'她认出背面的齿轮暗号。',body:`邮船在进港前熄了一次火。船舱里忽然安静下来，林遥听见一百多块表同时在走。

那是她离开雾港以后才有的毛病。随便走进一间屋子，她总能挑出最不准的那只钟。要是屋子里没有钟，她就会想起父亲铺子里那面挂满旧表的墙。

有人在甲板上叫她的小名。

“遥遥，接一下。”

她抬头，一卷缆绳从白雾里落下来。喊她的人蹲在岸边的石墩上，穿一件大了两号的绿雨衣。是余舟。他把绳子在铁桩上挽了两圈，一脚踩住松开的绳头。

“你怎么知道我今天回来？”

“下午只有这一班。”他伸手去接她的工具箱，“而且我这儿还有你一件东西。”

她以为是拆塔的交接单。在船上她已经把签字的位置想好了，就签在父亲当年签过的那条横线上。

余舟递过来的却是一封信。

信封上粘着一枚海鸥邮票，蓝色的翅膀被圆戳拦腰截断。收信人的地址还是她十七岁那年租的房子，门牌号涂改了两次，最后那个三写得特别用力，笔尖把纸都戳破了。

她翻到背面。

一枚小小的擒纵轮，少了一颗齿。

小时候父亲带她去跳蚤市场，遇见换过机芯的表，就在她手心里画这么一个圈。意思是，别相信钟面。`}),
make(2,'第一章','空白的七年','余舟承认信从未出岛。两个人暂时结盟。','信任','-','+','进展纠葛',['yu','lin'],{status:'已完成',desire:'让林遥相信信的来历。',conflict:'邮戳时间和投递记录对不上。',expectation:'她会当面撕掉信。',outcome:'她请他明早带路。',turn:'余舟把邮局的钥匙交给了她。',body:`“要签收吗？”林遥问。

余舟早就准备好了一套说辞。山上的邮路塌过，县里的分拣站搬过两次家，旧信夹在隔板里，直到撤柜才被清出来。这些事碰巧都是真的。

“签这儿。”他说。

林遥把单子搁在工具箱上，写了一个林字，停下来。笔尖洇出一团墨，顺着纸纤维慢慢长出细小的脚。

“你们局里那只戳，什么时候换的？”

“上个月。”

“那就不对了。以前的港字缺一点，我爸拿锉刀补过，补坏了，整个三点水连成了一片。”

他没想到她连这也记得。头顶一盏码头灯亮起来，水面上浮起许多条细长的光。

“这封信没上过船。”他说，“一直在我那儿。”

林遥合上笔帽。他等着她把信撕掉，或是抬手给自己一巴掌。等了好一会儿，只有风卷起了签收单的一角。

“还有别的吗？”

余舟从腰间解下一串钥匙，挑出最小的那把。钥匙上缠了几圈发黑的胶布，是为了不让它从铁皮柜的锁眼里滑出来。

她把钥匙收进衣袋。

“明早六点，带我去看看。”`}),
make(3,'第二章','逆行的分针','钟楼里两套报时记录相差七分钟。','确信','+','-','进展纠葛',['lin','yu'],{status:'已完成',desire:'证明父亲准时开了灯。',conflict:'两套独立的记录指向不同时间。',expectation:'找到一份无可辩驳的证明。',outcome:'纸带上多出整整七分钟。',turn:'停钟的时刻和沉船的时刻竟然不同。',body:`钟房的窗户被盐封死了。余舟拿肩膀顶了两下，掉下来的白屑落在头发上，让他一瞬间显得很老。

林遥用螺丝刀柄敲了敲窗框。

“别动，听。”

风从缝里钻进来，掠过一排铜管。声音很轻，很长，快要消失的时候，墙里传来咔哒一声。

她把耳朵贴过去。

老式报时器每走一分钟，便在纸带上打一个孔。父亲嫌它费纸，自己改了齿比，让它只在起雾的时候转。现在机器上蒙着厚厚一层灰，只有送纸的滚轴露出一道亮边。

“上次有人上来是什么时候？”

“昨天。拆除队来量过窗子。”

林遥拉开铜盖。纸卷上最后一个孔正对着刻度，二十三点十七分。她找出余舟从邮局带来的电报抄件，在灯下摊平。

二十三点十分。雾港电台收到求救信号。此后全岛断电。

她数了一遍，又倒着数了一遍。七个孔，每一个都干净利落，间隔相等。

机器在停电以后又走了七分钟。

余舟把手电移到墙角。两根接电的铜线从瓷座下面垂下来，断口被人仔细地包上了蓝布。`}),
make(4,'第二章','灯塔下的来客','林遥试探母亲，却在她手里看见失踪的值班簿。','亲密','+','-','进展纠葛',['lin','an'],{status:'写作中',desire:'从母亲嘴里听到断电的准确时间。',conflict:'母亲执意让她搭下一班船离岛。',expectation:'母亲会像往常一样帮她校准答案。',outcome:'母亲拿走了唯一的纸带。',turn:'值班簿从母亲的菜篮里掉出来。',exchanges:[{id:'a1',action:'林遥故意报错了时间。',reaction:'陈岸把墙上的钟拨快了七分钟。'}],body:`母亲来时，潮水刚刚漫过灯塔下的第三级台阶。

林遥从楼梯的缝隙里看见一只竹篮，篮沿挂着两条银亮的带鱼。再往上，是母亲那件洗得发白的蓝衬衫。

“今天倒是起得早。”母亲说。

“钟快了，睡不着。”

母亲没接这句话。她把竹篮放在窗台上，掏出两只还热着的茶叶蛋，照旧把磕破的那只留给自己。

墙上的钟指向六点一刻。林遥盯着母亲的手，慢慢剥开蛋壳。

“妈，出事那天，也是这个潮位吧？”`}),
make(5,'第三章','被撕掉的一页','林遥在值班簿上看见母亲的签名。','真相','-','+','进展纠葛',['lin','an'],{conflict:'那一页已被撕走，只剩复写的压痕。',turn:'铅笔拓出了一个熟悉的名字。'}),
make(6,'第三章','最后的潮窗','海水将淹没通往灯塔的小路，林遥只能选择带走录音或留下销毁它。','安全','+','-','危机',['lin','yu'],{desire:'同时保住证据和母亲的名誉。',conflict:'余舟只来得及送走一件东西。',turn:'她把录音交给余舟，自己涉水往回走。'}),
make(7,'第四章','第七分钟','在爆破倒计时里，林遥把录音接进了全港广播。','坦诚','-','+','高潮',['lin','an'],{turn:'她没有在父亲洗脱嫌疑时按下停止键。',conflict:'录音最后一句会让父亲的形象彻底改变。'}),
make(8,'第四章','退潮以后','母女二人坐在邮船上，对准各自的表。','亲密','-','+','结局',['lin','an'],{turn:'母亲第一次让女儿替她校表。'})]
p.activeScene='s4'
p.notes=[
{id:'n1',title:'缺齿的擒纵轮',body:'信封背面的记号。结尾可以让林遥把缺齿的轮子做成一枚项链，送给陈岸。',kind:'伏笔',sceneId:'s1',targetId:'s8',updated:Date.now()-1200000},
{id:'n2',title:'潮水是一只慢钟',body:'潮水每次爬上石阶，都会把前一天留下的粉笔线擦掉。用它串起四章的时间变化。',kind:'意象',updated:Date.now()-80300000},
{id:'n3',title:'余舟说话的习惯',body:'被追问时总是先重复对方的最后两个字。说真话时反倒干脆。',kind:'人物',updated:Date.now()-99000000}]
let left=wordTotal(p)
;[.38,.77,.51,.65,.32,.93,.68].forEach((v,i,a)=>{const w=i===6?left:Math.round(v*wordTotal(p)/4.24);p.log[today(i-6)]=w; left-=w})
return {version:1,projects:[p],current:p.id,practice:{},theme:'dark',prefs:{size:18,leading:2,font:'serif'},name:'',revision:0}
}
export function splitText(book,text){
const rows=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n')
let heading='',buf=[]
function flush(){const body=buf.join('\n').trim()
if(body||heading){const m=heading.match(/^(第[零〇一二两三四五六七八九十百千万亿\d]+[章节回卷部]|chapter\s*\d+)\s*[：:.、·—-]*\s*(.*)$/i)
book.scenes.push({...newScene(m?.[1]|| (heading?'':'正文'),m?.[2]||(!m&&heading)||'正文'),body,status:body?'写作中':'待写'})}
buf=[]}
for(const row of rows){if(/^(?:第[零〇一二两三四五六七八九十百千万亿\d]+[章节回卷部]|chapter\s*\d+|#{1,4}\s+).{0,65}$/i.test(row.trim())){flush();heading=row.trim().replace(/^#+\s*/,'')}else buf.push(row)}
flush();book.activeScene=book.scenes[0]?.id||''
return book}
export function download(filename,content,type='text/plain'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([type==='application/json'?'':'\uFEFF',content],{type:type+';charset=utf-8'}))
 a.download=filename.replace(/[<>:"/\\|?*]/g,'_')
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export function manuscript(p,md=false){
 return (md?'# ':'')+p.title+'\n\n'+p.scenes.map(s=>(md?'## ':'')+[s.chapter,s.title].filter(Boolean).join(' ')+'\n\n'+s.body).join('\n\n')
}
