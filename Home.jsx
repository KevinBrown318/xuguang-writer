import React,{useState} from 'react'
import {BookOpen, ChevronDown,ChevronRight,Ellipsis,PenLine,ArrowRight,RefreshCw,Clock3,Check,ChartNoAxesColumn,Sparkles, FileText, Target, ArrowUpRight, CalendarDays, Flame, Settings2, Library,Plus,Download,FolderInput, Snowflake,UsersRound,Clapperboard,Lightbulb,Focus,Feather,Pencil} from 'lucide-react'
import {fmt,today,active,count,wordTotal,stamp} from './model'
import {exercises,dailyExercise} from './Practice'
import {planSteps} from './Plan'
import './home.css'
const pct=(a,b)=>Math.min(100,Math.max(0,Math.round(a*100/(b||1))))
export function BookCover({p}){
 return <div className={'cover style-'+(p.cover||0)}><span>{p.title.slice(0,14)}</span></div>
}
export function LibraryPage({ctx}){
 const {data,p,selectBook,show}=ctx
 return <div className="library">
 <div className="between libline"><h2>全部作品 <small>{data.projects.length}</small></h2><div className="row"><button className="btn" onClick={()=>show('import')}><FolderInput size={16}/>导入</button><button className="btn primary" onClick={()=>show('new')}><Plus size={16}/>新建作品</button></div></div>
 <div className="librarygrid">{data.projects.map(x=><div key={x.id} className="panel libbook"><button className="previewbook" onClick={()=>selectBook(x.id)}><BookCover p={x}/></button><div className="book-info"><div className="between"><button onClick={()=>selectBook(x.id)} className="libtitle">{x.title}</button><button className="icon-btn" onClick={()=>show('book',x.id)} title="作品设置"><Ellipsis size={19}/></button></div>
 <div className="muted libgenre">{x.genre}{x.demo?' · 示例作品':''}{x.id===p.id?' · 当前作品':''}</div>
 <div>{fmt(wordTotal(x))} <span className="muted">/ {fmt(x.goal)} 字</span></div>
 <div className="meter"><i style={{width:pct(wordTotal(x),x.goal)+'%'}}/></div>
 <div className="between"><button className="link" onClick={()=>selectBook(x.id)}>进入作品 <ArrowRight size={14}/></button><button className="icon-btn" onClick={()=>show('export',x.id)} title="导出作品"><Download size={16}/></button></div>
 </div></div>)}</div></div>
}
function Graph({p,days}){
 const [hover,setHover]=useState(null)
 const dates=Array.from({length:days},(_,i)=>today(i+1-days))
 const vals=dates.map(d=>p.log?.[d]||0)
 const max=Math.max(...vals,10),unit=10**Math.floor(Math.log10(max/3)),step=Math.ceil(max/3/unit)*unit
 const points=vals.map((v,i)=>[i*600/(days-1),110-v*108/(step*3)])
 let line='M '+points[0].join(' ')
 for(let i=1;i<days;i++){const [x,y]=points[i],[x0,y0]=points[i-1],m=(x+x0)/2;line+=' C '+m+' '+y0+' '+m+' '+y+' '+x+' '+y}
 const tick=days===7?1:days===14?2:5
 return <div className="graph" onMouseLeave={()=>setHover(null)}>
 <div className="graphaxis">{[3,2,1,0].map(i=><span key={i}>{fmt(i*step)}</span>)}</div>
 <div className="graphpane" onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect(); setHover(Math.max(0,Math.min(days-1,Math.round((e.clientX-r.left)/r.width*(days-1)))))}}>
 <svg viewBox="0 0 600 110" preserveAspectRatio="none">
 <defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--accent)" stopOpacity=".37"/><stop offset="1" stopColor="var(--accent)" stopOpacity="0.015"/></linearGradient></defs>
 {[2,38,74,110].map(y=><path d={'M0 '+y+'H600'} key={y} stroke="var(--line)" strokeDasharray={y===110?'':'4,5'}/>)}
 <path d={line+' L600 110 H0Z'} fill="url(#shade)"/><path d={line} fill="none" stroke="var(--accent)" strokeWidth="2.6" vectorEffect="non-scaling-stroke"/>
 </svg>
 {points.map(([x,y],i)=><React.Fragment key={i}>{(days===7||i===days-1||i===hover)&&<i className={i===days-1||hover===i?'on':''} style={{left:x/6+'%',top:y/1.1+'%'}}/>}
 {((i%tick===0&&i<days-1-(tick*.65))||i===days-1)&&<small style={{left:x/6+'%'}}>{i===days-1?'今天':dates[i].slice(5).replace('-','/')}</small>}</React.Fragment>)}
 {hover!==null&&hover<points.length&&<span className="graphpop" style={{left:Math.max(12,Math.min(88,points[hover][0]/6))+'%',bottom:110-points[hover][1]/1.1+'%'}}>{dates[hover].slice(5).replace('-','/')} · {fmt(vals[hover])} 字</span>}
 </div></div>
}
export function Stats({ctx,mini=false}){
 const {p,go,show}=ctx,[days,setDays]=useState(7),[menu,setMenu]=useState(false)
 const vals=Array.from({length:days},(_,i)=>p.log?.[today(-i)]||0)
 let streak=0
 for(let i=vals[0]?0:1; p.log?.[today(-i)]>0;i++)streak++
 const total=vals.reduce((a,b)=>a+b,0)
 return <div className={'statsblock '+(mini?'':'fullstats')}>
 <div className="panel statscard">
 <div className="between"><button className="blocktitle" onClick={()=>mini?go('stats'):show('book',p.id)}><ChartNoAxesColumn size={20}/>写作足迹{!mini&&<Settings2 size={15}/>}</button>
 <div className="rangewrap" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setMenu(false)}}><button className="rangebtn" onClick={()=>setMenu(!menu)}>近 {days} 天 <ChevronDown size={14}/></button>
 {menu&&<div className="rangemenu">{[7,14,30].map(n=><button key={n} onClick={()=>{setDays(n);setMenu(false)}}>近 {n} 天 {n===days&&<Check size={14}/>}</button>)}</div>}</div></div>
 <div className="statsgrid">
 {[[vals[0],'今日写作','字'],[total,'近 '+days+' 天写作','字'],[streak,'连续写作','天']].map(([n,label,u])=><div key={label}><span>{label}</span><b>{fmt(n)} <small>{u}</small></b></div>)}
 </div>
 <Graph key={days} p={p} days={days}/>
 </div>
 {!mini&&<>
 <div className="panel goalcard"><div className="between"><h3 className="blocktitle"><Target size={19}/>写作目标</h3><button className="link" onClick={()=>show('book',p.id)}>调整目标 <Pencil size={14}/></button></div>
 {[[vals[0],p.daily,'今日新增'],[wordTotal(p),p.goal,'全书进度']].map(([a,b,label])=><div key={label} className="goalrow"><div className="between"><span>{label}　{fmt(a)} / {fmt(b)} 字</span><span>{pct(a,b)}%</span></div><div className="meter"><i style={{width:pct(a,b)+'%'}}/></div></div>)}
 <p className="muted">按作品统计正文新增的非空白字符，包含标点。删除内容不扣除新增量。{p.demo?'示例作品包含演示用的写作记录。':''}</p></div>
 <div className="panel goalcard"><h3 className="blocktitle"><CalendarDays size={19}/>写作日历</h3><div className="activity">{Array.from({length:70},(_,i)=>today(i-69)).map(d=><div key={d} title={d+' · '+fmt(p.log?.[d])+' 字'} style={{background:p.log?.[d]?'color-mix(in srgb,var(--accent) '+Math.min(100,20+80*p.log[d]/p.daily)+'%,var(--raised))':'var(--raised)'}}>{+d.slice(-2)===1?+d.slice(5,7)+'月':''}</div>)}</div><div className="between muted"><small>{today(-69)}</small><small>颜色越深，越接近每日目标</small><small>{today()}</small></div></div></>}
 </div>
}

function Daily({ctx}){
 const [offset,setOffset]=useState(0),d=dailyExercise(today())
 const task=exercises[(exercises.findIndex(e=>e.id===d.id)+offset)%exercises.length]
 const done=ctx.data.practice.history?.some(e=>e.date===today()&&e.exerciseId===task.id)
 return <div className="panel dailycard">
 <div className="between"><button className="blocktitle" onClick={()=>ctx.go('practice')}><Sparkles size={19}/>每日练习</button>
 <button className="link shuffle" onClick={()=>setOffset(o=>o+1)}><RefreshCw size={14}/>换一题</button></div>
 <div className="taskbody" key={task.id}>
 <div className="row"><span className="tag">{task.tag}</span><span className="row clocktxt"><Clock3 size={14}/>{task.minutes} 分钟</span></div>
 <h2>{task.title}</h2><p>{task.prompt}</p></div>
 <button className="practicego" onClick={()=>ctx.go('practice',task.id)}>{done?'再练一次':ctx.data.practice.drafts?.[task.id]?.text?'继续练习':'开始练习'} <ArrowRight size={16}/></button>
 </div>
}
function ToolTile({item,ctx}){
 const [path,Icon,label,sub,hue,rgb]=item
 return <button onClick={()=>ctx.go(path)} className="panel tooltile" style={{'--hue':hue,'--rgb':rgb}}>
 <span className="toolicon"><Icon size={27} strokeWidth={1.8}/></span>
 <span className="tooldesc"><strong>{label}</strong><span>{sub}</span></span>
 <ChevronRight className="tilearrow" size={17}/></button>
}
export default function Home({ctx}){
 const {p,go,show}=ctx,s=active(p)
 const shortcuts=[['plan',Snowflake,'雪花构思','第 '+p.plan.step+' / 10 步','#b39aff','171,136,255'],['characters',UsersRound,'人物档案',p.characters.length+' 位人物','#7ebabf','89,211,193'],['scenes',Clapperboard,'场景编排',p.scenes.length+' 个场景','#ffc184','255,171,100'],['notes',Lightbulb,'灵感手札',p.notes.length+' 条灵感','#82b4ff','119,168,255']]
 return <div className="dashboard">
 <section className={'hero style-'+(p.cover||0)}>
 <div className="herotop between"><button className="row switchbook" onClick={()=>show('switch')}><BookOpen size={17}/>当前作品 <ChevronDown size={14}/></button>
 <button className="hero-more" title="作品设置" onClick={()=>show('book',p.id)}><Ellipsis size={20}/></button></div>
 <div className="herohead"><h1 title={p.title}>{p.title}</h1>{p.demo&&<button className="demopill" onClick={()=>show('book',p.id)}>示例</button>}</div>
 <div className="herometa"><span>{p.genre}</span><i/><span>{fmt(wordTotal(p))} / {fmt(p.goal)} 字</span></div>
 <div className="row herofeet"><button className="btn primary" onClick={()=>go('editor')}><PenLine size={17}/>{s?.body?'继续写作':'开始写作'}</button>
 {s?<button className="row lastscene" onClick={()=>go('editor')}><span>{[s.chapter,s.title||'未命名场景'].filter(Boolean).join(' · ')}</span><ChevronRight size={15}/></button>:<button className="row lastscene" onClick={()=>go('plan')}>从雪花构思开始<ChevronRight size={15}/></button>}</div>
 </section>
 <div className="toolgrid">{shortcuts.map(item=><ToolTile key={item[0]} item={item} ctx={ctx}/>)}</div>
 <div className="dashlower"><Stats ctx={ctx} mini/><Daily ctx={ctx}/></div>
 <section className="panel recent">
 <div className="between"><h2 className="blocktitle"><Clock3 size={18}/>最近编辑</h2><button className="link" onClick={()=>go('scenes')}>全部场景<ChevronRight size={14}/></button></div>
 {p.scenes.length?[...p.scenes].sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,4).map(x=><button className="recentrow" key={x.id} onClick={()=>go('editor',x.id)}><FileText size={16}/><strong>{[x.chapter,x.title||'未命名场景'].filter(Boolean).join(' · ')}</strong><span className={'scene-status '+(x.status==='已完成'?'complete':'')}>{x.status}</span><span>{fmt(count(x.body))} 字</span><time>{stamp(x.updated)}</time><ChevronRight size={15}/></button>):<button className="btn" style={{marginTop:22}} onClick={()=>go('editor')}><Plus size={16}/>写下第一个场景</button>}
 </section></div>
}
