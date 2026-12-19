import React, {useState, useEffect, useRef} from "react"
import {
  ArrowLeft, ArrowRight, Bookmark, BookOpen, CalendarCheck, Check, ChevronDown, Clock3,
  Columns2, Eye, Feather, Flame, History, Lightbulb, MessageCircle, Pause, PenLine,
  Play, RotateCcw, Sparkles, Swords, Timer, Trash2, UserRound, Waypoints, Wind
} from "lucide-react"
import "./practice.css"

const icons = {对白:MessageCircle, 冲突:Swords, 视角:Eye, 描写:Wind, 人物:UserRound, 结构:Waypoints}
const exercise = (id,category,tag,title,minutes,target,prompt,guide,checks,sample,analysis) =>
  ({id,category,tag,title,minutes,target,prompt,guide,checks,sample,analysis})

export const exercises = [
  exercise("oranges","对白","潜台词","没说出口的告别",10,180,
    "两个人在站台分一袋橘子。其中一人知道这是最后一次见面。写一段对话，避开所有告别的字眼。",
    "先决定谁知情。让一个人只惦记路上吃什么，另一个人借分橘子的动作，偷偷处理一件更大的事。",
    ["两人知道的事有差别","一句家常话藏着第二层意思","删去心理解释，仍能读出离意"],
    "“还剩仨，你留着。”\n“我带着干什么？”\n“等我回来吃。”\n她把最后三个也塞进了他的背包。",
    "他把重逢当成理所当然。她没纠正他，手上却一个也没留。"),
  exercise("key","冲突","价值转折","门终于开了",12,240,
    "一个被困在屋里的人终于拿到钥匙。让这场戏从绝望转向希望，又在开门的一刻跌入更深的困境。",
    "先写下门外最想见到的人。再决定这个人带来了什么，让门内反倒成了安全的地方。转折前埋入一处细节。",
    ["开头能看出人物急需什么","希望来自一个具体的行动","结尾迫使人物改变下一步选择"],
    "钥匙从门缝滑进来，系着女儿的红头绳。他笑着把锁拧开。门外的人晃了晃手里另一根头绳。",
    "同一种物件两次出现。第一次许诺团聚，第二次成了要挟。"),
  exercise("window","视角","限知视角","一扇起雾的窗",8,150,
    "孩子在厨房隔着起雾的玻璃看见父母争执。让读者猜到一件孩子还不理解的事，全程跟随孩子。",
    "列出他看得见的三个东西，再划去成年人才能下的结论。给孩子一个眼下更在意的小问题。",
    ["视野和听觉受玻璃限制","用词符合孩子的经验","读者能比孩子多推断一步"],
    "妈妈在日历上画蓝圈，爸爸画红圈。他呵出一团雾，用手指圈住自己的生日。那天他们两个都没要。",
    "孩子只在意生日的颜色，读者可以从分配日期的动作推测他们谈的事。"),
  exercise("blackout","描写","感官细节","停电后的五秒",6,100,
    "深夜停电。主角在完全黑暗的房间里发现还有另一个人。只写接下来的五秒，禁用视觉描写。",
    "先让一种持续的声音消失，再写一个干扰判断的触觉或气味。最后用一个无法解释成错觉的细节收住。",
    ["每条线索都不依赖视觉","五秒内的动作来得及发生","最后的细节改变了对房间的判断"],
    "冰箱停了。她屏住呼吸。紧贴她后颈的那一口气，慢慢呼完了。",
    "停电把噪声抽走。她主动屏息，替读者排除了那是自己呼吸的可能。"),
  exercise("ticket","人物","两难抉择","最后一张船票",15,300,
    "渡口只剩一张船票。主角答应送弟弟离开，又答应把救命药亲手送过河。让两个承诺只能兑现一个。",
    "用行动封住最容易的折中办法。把决定落在一个无法撤回的小动作上，再写一句选择之后的余波。",
    ["两个承诺都有明确代价","没有旁人替主角作决定","结尾让读者看见失去的那一边"],
    "船员把票撕成两半，扶弟弟跨了过去。她把药瓶放回贴身的衣袋。对岸的电话又响了。",
    "船票被撕开，选择就生效了。电话让没能兑现的承诺重新出声。"),
  exercise("snow","结构","雪花扩写","一句话长成故事",12,180,
    "从“一个替人写信的人收到了自己的讣告”出发，先写一句完整的故事，再把它展开成五句梗概。",
    "第一行写主人公、目标和阻力。下面五句依次写处境、意外、错误行动、最坏后果、最终选择。允许剧透结局。",
    ["首句能独立概括故事","中间的恶化与人物行动有关","第五句写出了实际结局"],
    "为了证明自己还活着，代笔人带着讣告回乡，却发现全村人都靠他的抚恤金过冬。",
    "这句梗概给了人物一个难题。扩写时，让每一次试图自证的行动都提高全村人的代价。"),
  exercise("chair","对白","话语权","谁坐主位",8,150,
    "两个合伙人开会前争一把椅子。用六句对白让局势翻转，起初发号施令的人最后不得不开口请求。",
    "给弱势一方一条尚未透露的信息。删掉说话人标签，检查措辞本身能否区分谁在掌权。",
    ["六句以内完成交锋","每次接话都在改变局面","最后的请求和开头形成反差"],
    "“坐那边去。”\n“那得先把我的名字从担保书上划掉。”\n“……你看，咱们换换行吗？”",
    "命令句变成商量的口吻。那张担保书比任何关于权力的解释都更有用。"),
  exercise("lie","冲突","期待落差","善意的谎言",10,200,
    "主角编了一句谎话，想替朋友解围。让对方完全相信这句谎话，却因此采取了更糟糕的行动。",
    "写下主角料想的结果，再给听者一个主角不知道的需要。让听者按照自己的逻辑真诚地行动。",
    ["善意有具体对象","意外源自另一方的合理选择","主角必须重新想办法"],
    "“阿姨，他都找到工作了。”\n老太太长出一口气，立刻拨通了房东的电话。“那我今天就把他的房退掉。”",
    "听者深信不疑，才有了退房的行动。谎话在表面上成功，在真正的目的上失败。"),
  exercise("receipt","视角","不可靠叙述","小票上的时间",10,180,
    "用第一人称讲述一次迟到。叙述者坚持自己尽了全力，文中却要出现两处能推翻这番辩解的证据。",
    "让叙述者随口提到一个精确数字，再让另一个细节和这个数字发生冲突。别替读者拆穿它。",
    ["叙述者有维护形象的理由","至少两个细节可以互相核对","去掉结论，仍能读出可疑之处"],
    "八点接她，我记得清清楚楚。七点半我就冲出了家门。楼下的咖啡师可以作证，他还在我的杯套上画了整整一条龙。",
    "叙述者把咖啡师当证人，杯套却泄露了他对时间的真实态度。"),
  exercise("home","描写","借景传情","同一条回家路",12,220,
    "写两遍同一段回家路。第一遍主角刚收到录取通知，第二遍刚被退学。沿途景物不变，禁用情绪词。",
    "挑三件固定景物。第一遍和第二遍改变注意力落点、动词和句长，天气也保持相同。",
    ["两遍出现相同的地标","没有直接给情绪命名","用词或节奏有可辨的变化"],
    "桥栏一格一格飞过去，他抢在晚钟前跑到了家。\n\n桥栏有一百一十三格。他数了两遍。晚钟早就停了。",
    "同一座桥和同一阵钟声，动作速度改变了回家的意愿。"),
  exercise("uniform","人物","人物反差","原则的例外",10,200,
    "写一个以守规矩闻名的人第一次公然破例。别回忆他的过去，用别人对他的反应建立日常形象。",
    "让旁人提前按他的习惯做好准备。然后让他在众目睽睽下违反同一条规矩，用细节暗示动机。",
    ["旁人的反应建立了惯例","破例有可见的风险","动机能从现场细节读出"],
    "老周一到，乘客们就自觉把行李放上秤。他却蹲下来，替那个拎纸箱的小姑娘多戳了两个透气孔。",
    "大家动作一致，先交代了他一向怎样。两个透气孔才让意外有了理由。"),
  exercise("echo","结构","伏笔回收","无用之物",15,280,
    "让一件不起眼的旧物出现三次。第一次是生活细节，第二次造成麻烦，第三次改变故事的结局。",
    "先倒推结局需要旧物具备哪条特性。前两次写出同一特性，却让它在当时有别的用处。",
    ["三次出现都推动了眼前的事","关键特性早已出现","第三次让前文有了新含义"],
    "旧闹钟每天快七分钟。她总是第一个到校。后来她为了修表错过家长会。再后来，只有她知道录像里的七点整其实是几点。",
    "反复出现的是时间偏差。最后一次调用的线索，读者从开头就有机会注意到。"),
  exercise("voices","对白","人物声线","三人等一场雨",10,180,
    "婚礼摄影师、卖伞的摊主和刚刚逃婚的人挤在同一屋檐下。写九句对白，不能用姓名和职业称呼。",
    "每个人各定一个当下目标、一种说话节奏。避开自我介绍，让他们都在谈这场雨。",
    ["遮住姓名仍能认出三个人","有人答非所问，却合乎自己的目标","至少一句话改变了别人的打算"],
    "“再等两分钟，云后面有光。”\n“等也行，撑开了按一把算。”\n“有黑的吗？能把脸遮住的那种。”",
    "三人分别盯着光线、生意和藏身之处。每一句都在解决各自的问题。"),
  exercise("knock","冲突","渐进纠葛","第三次敲门",12,240,
    "主角想让屋里的人开门。写三次尝试，每次换一种策略，每次失败都让下一次尝试付出更高的代价。",
    "把三个动作分别写成动词，例如讨好、施压、坦白。每次失败后，明确一种再也不能使用的办法。",
    ["三次行动的策略不同","上一次的后果限制了下一次","最后一次冒了最大的风险"],
    "他先说送餐。里面的人说没点。再说查水表，对方开始打报警电话。最后他说了自己的真名。屋里一下安静了。",
    "骗局反复失败让匿名成为负担。报出真名只有放在最后才有分量。"),
  exercise("platform","视角","叙事距离","由远及近",8,160,
    "从整座车站写到一位乘客指尖的细小动作，再进入他的一句私密念头。用一段话完成，不换时间。",
    "让一种声音或颜色贯穿远景与近景。每句只缩小一点观察范围，让最后的念头从一个触感里自然浮现。",
    ["空间衔接自然","读者可以跟踪同一处细节","最后一句只有这名人物会想到"],
    "广场上满是雨伞。检票口的伞一把把收拢。她拇指底下那枚铜扣还是卡得厉害。早知道就该让爸再修一回。",
    "雨伞把广场、人群和拇指串了起来。铜扣卡住的手感带出了私人记忆。"),
  exercise("verbs","描写","动作节奏","一只快碎的杯子",6,100,
    "玻璃杯滑向桌沿。先用一个长句拉长这一秒，再用三个短句写完结局。尽量让动词承担紧张感。",
    "先按动作顺序列出四个动词。长句里压住最后的结果，把最响或最安静的一拍留给短句。",
    ["长句里的动作次序清楚","三个短句都带来新变化","结尾有一个可感知的结果"],
    "她看着白桌布上那圈水痕越拖越长，直到杯底只剩一弯月牙还搭在桌沿。手扑了空。杯子落下。地毯接住了它。",
    "长句让人等着坠落。短句迅速兑现动作，最后一拍换掉了读者预期的声响。"),
  exercise("rival","人物","对手动机","轮到对手辩护",12,230,
    "一位镇长坚决反对修桥，村民已为渡河吃尽苦头。让他给自己的孩子写一封信，为这个决定辩护。",
    "先承认修桥的最大好处。给镇长一个他愿意亲自承担的损失，再留下一个他不愿正视的盲点。",
    ["对手能讲出值得保护的东西","他本人也付出了代价","读者仍有理由质疑他的选择"],
    "我知道你每天得多走八里。可桥一通，第一辆开进村的会是矿车。你爷爷那条船，我昨天已经卖了。",
    "他承认伤害，又说出保护村子的需要。至于孩子愿不愿意多走八里，他没有问。"),
  exercise("ending","结构","结尾回响","再说一遍第一句",15,300,
    "让故事以“灯还亮着”开头，也以这句话结尾。第一次让读者感到安心，第二次让读者意识到危险。",
    "先确定灯是谁开的。故事中途改变读者对开灯者的认识，让同样的四个字在结尾承担相反的意义。",
    ["首尾句逐字相同","中间出现改变理解的事实","末句后没有再作解释"],
    "灯还亮着。她就知道父亲在家等她。……护工递来钥匙，说出门前亲手拉了电闸。她抬头。灯还亮着。",
    "电闸改变了亮灯的正常条件。结尾只需重复观察，疑问就已经出现。")
]

export function dailyExercise(date) {
  const day = Math.round((Date.parse(date+"T00:00:00Z") - Date.UTC(2026,11,19))/86400000) || 0
  return exercises[((day % exercises.length) + exercises.length) % exercises.length]
}

const fmt = n => String(n).padStart(2,"0")
const clockText = n => fmt(Math.floor(n/60))+":"+fmt(n%60)
const empty = {text:"",elapsed:0,reflection:"",checks:[]}
const lookup = id => exercises.find(e=>e.id===id)
const hasDraft = d => Boolean(d && (d.text || d.elapsed || d.original || d.reflection || d.checks?.length))
const numberText = n=>n.toLocaleString("zh-CN")
const dateText = date=>date.slice(0,4)+" 年 "+Number(date.slice(5,7))+" 月 "+Number(date.slice(8))+" 日"

function Streak({history,today,count}) {
  const dates = new Set(history.map(h=>h.date))
  const current = Date.parse(today+"T00:00:00Z")
  const past = i=>new Date(current-i*86400000).toISOString().slice(0,10)
  let streak=0
  for (let i=dates.has(today)?0:1;dates.has(past(i));i++) streak++
  return <aside className="pr-streak">
    <div className="between">
      <b className="row"><Flame size={17}/>连续练习 {streak} 天</b>
      <span>近 7 天</span>
    </div>
    <div className="pr-days">
      {[6,5,4,3,2,1,0].map(i=>{
        const date=past(i), done=dates.has(date)
        return <div className={(!i?"now ":"")+(done?"done":"")} key={date} title={date+(done?" 已完成":" 未练习")}>
          <span>{i?Number(date.slice(8)):"今"}</span>
          <span>{done?<Check size={15}/>:<i/>}</span>
        </div>
      })}
    </div>
    <p>共练习 <strong>{numberText(history.length)}</strong> 次　写下 <strong>{numberText(history.reduce((n,h)=>n+count(h.text),0))}</strong> 字</p>
  </aside>
}

function ExerciseCard({task,draft,records,ctx}) {
  const Icon=icons[task.category]
  return <button className="pr-card panel" onClick={()=>ctx.go("practice",task.id)}>
    <span className="between">
      <span className="pr-tag"><Icon size={16}/>{task.tag}</span>
      <span className="pr-meta"><Clock3 size={14}/>{task.minutes} 分钟</span>
    </span>
    <strong>{task.title}</strong>
    <span className="pr-description">{task.prompt}</span>
    <span className="between pr-card-foot">
      {hasDraft(draft)?<span className="pr-tag"><PenLine size={14}/>草稿 {ctx.count(draft.text||"")} 字</span>:
        records.length?<span className="pr-done"><Check size={15}/>已练 {records.length} 次</span>:<span>建议 {task.target} 字</span>}
      <ArrowRight size={17}/>
    </span>
  </button>
}

function Library({ctx,history,drafts}) {
  const [filter,setFilter]=useState("全部")
  const [tab,setTab]=useState(ctx.param==="history"?"history":"list")
  const today=ctx.today(), task=dailyExercise(today), saved=history.find(h=>h.exerciseId===task.id&&h.date===today)
  const working=exercises.filter(e=>hasDraft(drafts[e.id])).sort((a,b)=>drafts[b.id].updated-drafts[a.id].updated)
  const cards=tab==="drafts"?working:exercises.filter(e=>filter==="全部"||e.category===filter)
  const record=h=>ctx.go("practice","log-"+h.id)
  return <>
    <section className="pr-intro panel">
      <div className="pr-intro-main">
        <div className="pr-intro-tags">
          <b className="pr-tag">{saved?<Check size={17}/>:<Sparkles size={16}/>}{saved?"今日已完成":"今日一练"}</b>
          <span>{task.tag}</span>
          <span className="pr-meta"><Clock3 size={15}/>{task.minutes} 分钟</span>
        </div>
        <h2>{task.title}</h2>
        <p>{task.prompt}</p>
        <div className="pr-actions">
          <button className="btn primary" onClick={()=>ctx.go("practice",task.id)}>
            <PenLine size={16}/>{hasDraft(drafts[task.id])?"继续练习":saved?"再练一次":"开始练习"}
          </button>
          {saved&&<button className="btn" onClick={()=>record(saved)}>回顾今日练习</button>}
        </div>
      </div>
      <Streak today={today} history={history} count={ctx.count}/>
    </section>
    <nav className="pr-tabs" aria-label="练习分类">
      {[["list","练习题库",exercises.length],["drafts","草稿",working.length],["history","练习记录",history.length]].map(([id,label,n])=>
        <button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}<span>{n}</span></button>)}
    </nav>
    {tab==="list"&&<div className="pr-filters">
      {["全部",...Object.keys(icons)].map(group=><button key={group} aria-pressed={filter===group} onClick={()=>setFilter(group)}>{group}</button>)}
    </div>}
    {tab==="history"?history.length?
      <div className="panel pr-records">
        {history.map(h=><button onClick={()=>record(h)} key={h.id}>
          <span>
            <span className="pr-meta">{h.date}　{ctx.count(h.text)} 字{h.original?"　含初稿":""}</span>
            <strong>{lookup(h.exerciseId)?.title||"写作练习"}</strong>
            <span className="pr-preview">{h.text}</span>
          </span>
          <ArrowRight size={18}/>
        </button>)}
      </div>:<div className="pr-empty panel"><History size={24}/>完成练习后，可以在这里回看作品和复盘。</div>
      :cards.length?<div className="pr-grid">
        {cards.map(t=><ExerciseCard key={t.id} task={t} draft={drafts[t.id]} records={history.filter(h=>h.exerciseId===t.id)} ctx={ctx}/>)}
      </div>:<div className="pr-empty panel"><Feather size={24}/>还没有草稿。开始写后，离开练习也会保留进度。</div>}
  </>
}

function saveDraft(update,id,delta) {
  update(data=>{
    const state=data.practice||{}, drafts=state.drafts||{}
    return {practice:{...state,drafts:{...drafts,[id]:{...empty,...drafts[id],...delta,updated:Date.now()}}}}
  })
}

function removeDraft(update,id,record) {
  update(data=>{
    const state=data.practice||{}, drafts={...state.drafts}
    delete drafts[id]
    return {practice:{...state,drafts,...(record?{history:[record,...(state.history||[])]}:{})}}
  })
}

function Guide({task}) {
  return <section className="pr-tip panel">
    <h3><Lightbulb size={17}/>写作提示</h3>
    <p>{task.guide}</p>
    <details>
      <summary><BookOpen size={16}/>读一段示例<ChevronDown size={16}/></summary>
      <blockquote>{task.sample}</blockquote>
      <p>{task.analysis}</p>
    </details>
  </section>
}

function Review({task,entry,edit}) {
  const checks=entry.checks||[]
  return <section className="pr-tip panel">
    <h3><CalendarCheck size={17}/>{edit?"写完后自检":"复盘记录"}<small>{checks.length} / {task.checks.length}</small></h3>
    <div className="pr-checks">
      {task.checks.map((s,i)=>{
        const checked=checks.includes(i)
        return <label key={s}>
          <input type="checkbox" disabled={!edit} checked={checked} onChange={()=>
            edit({checks:checked?checks.filter(n=>n!==i):[...checks,i]})}/>
          <span>{s}</span>
        </label>
      })}
    </div>
    {edit?<textarea aria-label="复盘笔记" rows={3} value={entry.reflection} onChange={e=>edit({reflection:e.target.value})}
      placeholder="哪一句最有效？下次想换种什么写法？（选填）"/>:
      entry.reflection&&<p className="pr-reflection">{entry.reflection}</p>}
  </section>
}

function Prompt({task}) {
  const Icon=icons[task.category]
  return <div className="pr-prompt">
    <span className="pr-tag"><Icon size={16}/>{task.category} · {task.tag}</span>
    <h2>{task.title}</h2>
    <p>{task.prompt}</p>
  </div>
}

function Notebook({entry,task,ctx}) {
  const [saved,setSaved]=useState(null)
  const done=saved?.project===ctx.p.id&&saved?.text===entry.text&&saved?.reflection===entry.reflection
  function collect() {
    const parts=[entry.text.trim(),"练习题目\n"+task.prompt]
    if(entry.reflection?.trim()) parts.push("复盘笔记\n"+entry.reflection.trim())
    ctx.addNote("练习 · "+task.title,parts.join("\n\n"))
    setSaved({project:ctx.p.id,text:entry.text,reflection:entry.reflection})
    ctx.notify("已存入《"+ctx.p.title+"》的灵感手札")
  }
  return <button className="btn" title={"保存至《"+ctx.p.title+"》的灵感手札"}
    onClick={collect} disabled={done||!entry.text.trim()}>
    {done?<Check size={16}/>:<Bookmark size={16}/>}{done?"已存入手札":"存入手札"}
  </button>
}

function Writing({ctx,task,draft}) {
  const entry={...empty,...draft}, limit=task.minutes*60, {update}=ctx
  const [running,setRunning]=useState(false)
  const [seconds,setSeconds]=useState(entry.elapsed)
  const start=useRef(null), textarea=useRef(null)
  const chars=ctx.count(entry.text)
  const ready=seconds>=limit
  const time=()=>start.current===null?seconds:Math.min(limit,Math.max(0,Math.floor((Date.now()-start.current)/1000)))
  const edit=delta=>saveDraft(update,task.id,{elapsed:time(),...delta})

  useEffect(()=>{
    if(!running) return
    let synced=seconds
    const timer=setInterval(()=>{
      if(start.current===null) return
      const elapsed=time()
      setSeconds(elapsed)
      if(elapsed-synced>=10||elapsed>=limit){
        edit({elapsed})
        synced=elapsed
      }
      if(elapsed>=limit) {
        start.current=null
        setRunning(false)
        ctx.notify("计时结束，可以继续写，也可以开始复盘。")
      }
    },250)
    return ()=>{
      clearInterval(timer)
      if(start.current!==null&&time()!==synced) edit({})
    }
  },[running])

  function toggleTimer(){
    if(running){
      const elapsed=time()
      edit({elapsed})
      setSeconds(elapsed)
      start.current=null
      setRunning(false)
    }else{
      start.current=Date.now()-seconds*1000
      setRunning(true)
      textarea.current?.focus()
    }
  }
  function reset(){
    start.current=null
    setRunning(false)
    setSeconds(0)
    edit({elapsed:0})
  }
  function discard(){
    ctx.confirm("清空这份练习草稿？","初稿、当前文字、计时和自检记录都将清除。已完成的练习不受影响。",()=>{
      start.current=null
      removeDraft(update,task.id)
      ctx.go("practice")
    })
  }
  function finish(){
    if(!chars) return
    const record={...entry,id:ctx.uid(),exerciseId:task.id,created:Date.now(),date:ctx.today(),elapsed:time()}
    start.current=null
    removeDraft(update,task.id,record)
    ctx.go("practice","log-"+record.id)
    ctx.notify("已保存到练习记录")
  }
  function compare(){
    if(entry.original){
      ctx.confirm("结束对照改写？","将只保留当前修改稿，最初的版本会被移除。",()=>edit({original:""}))
    }else{
      edit({original:entry.text})
      textarea.current?.focus()
    }
  }
  return <>
    <div className="pr-tools">
      <button className="pr-back" onClick={()=>ctx.go("practice")}><ArrowLeft size={16}/>练习馆</button>
      <div className="pr-timer">
        <span className={ready?"pr-done":"pr-meta"}><Timer size={17}/>{ready?"时间到":clockText(limit-seconds)}</span>
        {!ready&&<button className="btn small" onClick={toggleTimer}>
          {running?<Pause size={14}/>:<Play size={14}/>}{running?"暂停":seconds?"继续计时":"开始计时"}
        </button>}
        <button className="icon-btn" disabled={!seconds&&!running} aria-label="重置计时" title="重置计时" onClick={reset}><RotateCcw size={16}/></button>
      </div>
    </div>
    <div className="pr-workspace">
      <section className="pr-sheet panel">
        <Prompt task={task}/>
        <div className="pr-progress">
          <div className="pr-meta"><strong>{numberText(chars)} 字</strong>建议 {task.target} 字</div>
          <div className="pr-actions">
            <button className="pr-compare" disabled={!chars&&!entry.original} onClick={compare}>
              <Columns2 size={15}/>{entry.original?"仅保留改稿":"对照改写"}
            </button>
            <button className="icon-btn" disabled={!hasDraft(draft)&&!running} title="清空草稿" aria-label="清空草稿" onClick={discard}><Trash2 size={15}/></button>
          </div>
          <span className="pr-meter" style={{width:Math.min(100,chars/task.target*100)+"%"}}/>
        </div>
        <div className={"pr-pages"+(entry.original?" pr-dual":"")}>
          {entry.original&&<div><h4>初稿</h4><p>{entry.original}</p></div>}
          <div>
            {entry.original&&<h4>修改稿</h4>}
            <textarea ref={textarea} aria-label="练习正文" rows="10" placeholder="从第一句开始写。计时可选，离开时会保留草稿。"
              value={entry.text} onChange={e=>edit({text:e.target.value})}/>
          </div>
        </div>
        <div className="pr-submit">
          <span>{hasDraft(draft)?"草稿自动保存":"字数不限"}</span>
          <div className="pr-actions">
            <Notebook entry={entry} task={task} ctx={ctx}/>
            <button className="btn primary" disabled={!chars} onClick={finish}><Check size={16}/>完成练习</button>
          </div>
        </div>
      </section>
      <aside><Guide task={task}/><Review task={task} entry={entry} edit={edit}/></aside>
    </div>
  </>
}

function Archive({ctx,task,entry,otherDraft}) {
  function remove(){
    ctx.confirm("删除这次练习？","归档的文字与复盘笔记将一起删除，已存入手札的内容会保留。",()=>{
      ctx.update(data=>({practice:{...data.practice,history:data.practice.history.filter(h=>h.id!==entry.id)}}))
      ctx.go("practice","history")
    })
  }
  function rewrite(){
    if(!hasDraft(otherDraft)) saveDraft(ctx.update,task.id,{text:entry.text,original:entry.text})
    ctx.go("practice",task.id)
  }
  return <>
    <div className="pr-tools">
      <button className="pr-back" onClick={()=>ctx.go("practice","history")}><ArrowLeft size={16}/>练习记录</button>
      <span className="pr-done"><Check size={16}/>练习已完成</span>
    </div>
    <div className="pr-workspace">
      <section className="pr-sheet panel">
        <Prompt task={task}/>
        <div className="pr-progress">
          <span>{dateText(entry.date)} · {numberText(ctx.count(entry.text))} 字{entry.elapsed?" · 计时 "+clockText(entry.elapsed):""}</span>
          <button title="删除记录" aria-label="删除记录" className="icon-btn" onClick={remove}><Trash2 size={15}/></button>
        </div>
        <div className={"pr-pages pr-reading"+(entry.original?" pr-dual":"")}>
          {entry.original&&<div><h4>初稿</h4><p>{entry.original}</p></div>}
          <div>{entry.original&&<h4>修改稿</h4>}<p>{entry.text}</p></div>
        </div>
        <div className="pr-submit">
          <Notebook entry={entry} task={task} ctx={ctx}/>
          <div className="pr-actions">
            {!hasDraft(otherDraft)&&<button className="btn" onClick={rewrite}><Columns2 size={16}/>以此改写</button>}
            <button className="btn primary" onClick={()=>ctx.go("practice",task.id)}><PenLine size={16}/>{hasDraft(otherDraft)?"继续草稿":"再练一次"}</button>
          </div>
        </div>
      </section>
      <aside><Review task={task} entry={entry}/><Guide task={task}/></aside>
    </div>
  </>
}

export default function Practice({ctx}) {
  const {drafts={},history=[]}=ctx.data.practice||{}
  const entry=history.find(h=>"log-"+h.id===ctx.param)
  const task=lookup(entry?entry.exerciseId:ctx.param)
  return <div className="pr-root">
    {task?entry?<Archive key={ctx.param} entry={entry} task={task} ctx={ctx} otherDraft={drafts[task.id]}/>:
      <Writing key={task.id} task={task} ctx={ctx} draft={drafts[task.id]}/>:
      <Library ctx={ctx} history={history} drafts={drafts}/>}
  </div>
}
