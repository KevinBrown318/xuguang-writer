import React,{useState,useRef,useEffect,useLayoutEffect} from 'react'
import {AlignLeft,ArrowUpRight,ChevronDown,ChevronLeft,ChevronRight,Check,CheckCheck,PenLine,Clock3,History,Lightbulb,Maximize2,Minimize2,Plus,Type,PanelRight,Settings2,X,RotateCcw,Save,NotebookPen,BookOpen,FileText,List,Timer,Pause,Play,Clapperboard} from 'lucide-react'
import {newScene,uid,fmt,count,today,active,stamp} from './model'
import Review from './Review'
import Lab from './Lab'
import './editor.css'
function RefPanel({ctx,s}){
 const {p,go}=ctx
 const [memo,set]=useState('')
 const links=p.notes.filter(n=>n.sceneId===s.id||n.targetId===s.id)
 const people=p.characters.filter(c=>s.characters?.includes(c.id)||s.povId===c.id)
 return <div className="ed-ref">
 <div className="between"><h3>场景卡</h3><button className="link" onClick={()=>go('scenes',s.id)}>编排 <ArrowUpRight size={14}/></button></div>
 {s.value&&<div className="ed-value">{s.value}　{s.start||'?'}　→　{s.end||'?'}</div>}
 <p>{s.summary||'这场戏里，谁想得到什么？什么会改变他的计划？'}</p>
 {[['欲望',s.desire],['阻力',s.conflict],['预期',s.expectation],['结果',s.outcome],['转折',s.turn]].map(([k,v])=>v&&<div className="ed-label" key={k}><b>{k}</b>{v}</div>)}
 {people.length>0&&<><h4>出场人物</h4>{people.map(c=><details key={c.id}><summary>{c.name||'未命名人物'}{s.povId===c.id?' · 视角':''}</summary><p>{c.goal||c.line||c.motivation||c.role}</p><button className="link" onClick={()=>go('characters',c.id)}>查看档案 <ArrowUpRight size={13}/></button></details>)}</>}
 {links.length>0&&<><h4>关联手札</h4>{links.map(n=><button className="ed-memo" onClick={()=>go('notes',n.id)} key={n.id}>{n.targetId===s.id?'回收 · ':''}{n.title||'无标题'}</button>)}</>}
 <h4>随手记</h4>
 <form onSubmit={e=>{e.preventDefault();if(!memo.trim())return;ctx.patch({notes:[{id:uid(),title:memo.trim().split('\n')[0].slice(0,18),body:memo,kind:'灵感',sceneId:s.id,updated:Date.now()},...p.notes]});set('');ctx.notify('已保存到灵感手札')}}>
 <textarea rows="3" placeholder="记下刚闪过的念头……" value={memo} onChange={e=>set(e.target.value)}/>
 <button className="btn small" disabled={!memo.trim()}>存入手札</button></form>
 </div>
}
function versionsWith(p,s){
 const last=p.versions.find(v=>v.sceneId===s.id)
 if(!s.body?.trim()||last?.body===s.body)return p.versions
 return [{id:uid(),sceneId:s.id,title:s.title,body:s.body,created:Date.now()},...p.versions.filter(v=>v.sceneId===s.id).slice(0,19),...p.versions.filter(v=>v.sceneId!==s.id)]
}
function Versions({ctx,s}){
 const {confirm,p,patch,notify}=ctx
 const list=p.versions.filter(v=>v.sceneId===s.id)
 function save(){
 const versions=versionsWith(p,s)
 if(versions===p.versions)return notify('当前正文与上次留存一致')
 patch({versions});notify('已留存正文版本')
 }
 function restore(v){
 confirm('恢复这版正文？','恢复前会留存当前正文。每场保留最近 20 个非空版本。',()=>{
 const versions=versionsWith(p,s)
 patch({versions,scenes:p.scenes.map(b=>b.id===s.id?{...s,body:v.body,updated:Date.now()}:b)})
 notify('已恢复正文')
 })
 }
 return <div className="ed-versions"><button className="btn small" disabled={!s.body.trim()} onClick={save}><Save size={14}/>留存当前版本</button>
 <p>每次进入编辑器后，首次改动会留存原文。每场保留最近 20 个非空版本。</p>
 {list.map(v=><details key={v.id}><summary>{stamp(v.created)} · {fmt(count(v.body))} 字</summary><div className="ed-frag">{v.body}</div><button className="link" onClick={()=>restore(v)}><RotateCcw size={14}/>恢复此版本</button></details>)}</div>
}
function FocusClock({notify}){
 const [seconds,set]=useState(1500),[end,start]=useState(0)
 useEffect(()=>{if(!end)return;function tick(){const remain=Math.max(0,Math.ceil((end-Date.now())/1000));set(remain);if(!remain){start(0);notify('完成一次专注写作，休息一下吧。')}}tick();const t=setInterval(tick,500);return()=>clearInterval(t)},[end])
 return <div className="row ed-clock"><button className="row" title={end?'暂停计时':'开始专注计时'} onClick={()=>start(end?0:Date.now()+(seconds||1500)*1000)}>{end?<Pause size={14}/>:<Play size={14}/>}{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</button>
 <button className="icon-btn" title="重置为 25 分钟" onClick={()=>{set(1500);start(0)}}><RotateCcw size={14}/></button></div>
}
export default function Editor({ctx}){
 const {p,patch,go,data,focus,setFocus,update,notify}=ctx
 const s=active(p),idx=p.scenes.indexOf(s)
 const [panel,setPanel]=useState(window.innerWidth>=1050?'资料':''),[type,setType]=useState(false),[list,setList]=useState(false)
 const [range,setRange]=useState(0),[composition,composing]=useState(null)
 const area=useRef(),last=useRef(null),ime=useRef(false)
 const {prefs}=data
 const wide=window.innerWidth>=900
 function add(){
 const n=newScene(s?.chapter||'第一章','')
 patch({activeScene:n.id,scenes:[...p.scenes,n]});setList(false);setRange(0)
 }
 function choose(id){patch({activeScene:id});setList(false);setRange(0)}
 function adopt(body,draft){
 const delta=Math.max(0,count(body)-count(s.body))
 const versions=versionsWith(p,s)
 patch({versions,log:{...p.log,[today()]:(p.log[today()]||0)+delta},scenes:p.scenes.map(n=>n.id===s.id?{...s,lab:undefined,body,status:'写作中',updated:Date.now()}:n)})
 last.current=null
 requestAnimationFrame(()=>locate(draft.source?draft.start:body.length-draft.text.length,draft.text.length))
 notify('试写稿已采用')
 }
 function edit(change){
 const changed={...change,updated:Date.now()}
 const other={}
 if('body' in change){
 if(last.current!==s.id){last.current=s.id;other.versions=versionsWith(p,s)}
 const delta=count(change.body)-count(s.body)
 if(delta>0)other.log={...p.log,[today()]:(p.log[today()]||0)+delta}
 if(!s.status||s.status==='待写')changed.status='写作中'
 }
 patch({...other,scenes:p.scenes.map(b=>b.id===s.id?{...b,...changed}:b)})
 }
 function locate(index,length){
 if(!wide)setPanel('')
 const a=area.current
 if(!a)return
 a.focus();a.setSelectionRange(index,index+length)
 const measure=document.createElement('div'),style=getComputedStyle(a)
 Object.assign(measure.style,{position:'absolute',left:'-5000px',visibility:'hidden',font:style.font,fontSize:style.fontSize,fontFamily:style.fontFamily,lineHeight:style.lineHeight,letterSpacing:style.letterSpacing,whiteSpace:'pre-wrap',overflowWrap:'break-word',width:a.clientWidth+'px'})
 measure.textContent=a.value.slice(0,index)+'▌';document.body.append(measure)
 a.scrollTop=measure.offsetHeight-a.clientHeight*.4;measure.remove()
 }
 useLayoutEffect(()=>{if(ctx.selection)locate(ctx.selection.index,ctx.selection.length)},[])
 useEffect(()=>{last.current=null;ime.current=false;composing(null)},[s?.id])
 function style(ch){update({prefs:{...prefs,...ch}})}
 const toolbar=(name,Icon,action,chosen)=><button type="button" className={'icon-btn '+(chosen?'active':'')} onClick={action} title={name} aria-label={name}><Icon size={18}/></button>
 if(!s)return <div className="panel ed-empty"><NotebookPen size={36}/><h2>从第一个场景开始</h2><p>可以直接动笔，也可以先安排人物想要什么、将遇到什么阻力。</p><div className="row"><button className="btn primary" onClick={add}><Plus size={16}/>新建场景</button><button className="btn" onClick={()=>go('scenes')}>场景编排</button></div></div>
 const day=p.log?.[today()]||0
 return <div className={'editorpanel panel '+(panel&&!focus?'has-panel':'')}>
 <div className="ed-main">
 <div className="ed-toolbar between">
 {!focus?<div className="row ed-actions">
 <button className="row ed-directory" onClick={()=>{setList(!list);setType(false)}}><List size={18}/>目录<ChevronDown size={14}/></button>
 {toolbar('追加场景',Plus,add)}
 </div>:<FocusClock notify={notify}/>}
 <div className="row ed-actions">
 {!focus&&<select aria-label="写作状态" value={s.status} onChange={e=>edit({status:e.target.value})}>{['待写','写作中','已完成'].map(t=><option key={t}>{t}</option>)}</select>}
 {toolbar('排版设置',Type,()=>{setType(!type);setList(false)},type)}
 {!focus&&toolbar('资料、试写、修订与版本',PanelRight,()=>setPanel(panel?'':'资料'),!!panel)}
 {toolbar(focus?'退出专注':'专注写作',focus?Minimize2:Maximize2,()=>{setType(false);setList(false);setFocus(!focus)})}
 </div>
 {(list||type)&&<button aria-label="关闭菜单" className="ed-outside" onClick={()=>{setType(false);setList(false)}}/>}
 {list&&<div className="ed-menu ed-list"><div className="between"><strong>场景目录</strong><button className="link" onClick={()=>go('scenes')}>调整顺序<ArrowUpRight size={14}/></button></div>
 {p.scenes.map((n,i)=><button key={n.id} className={s.id===n.id?'current':''} onClick={()=>choose(n.id)}><span>{n.chapter} · {n.title||'未命名场景'}</span><small>{fmt(count(n.body))} 字</small></button>)}
 <button className="btn" onClick={add}><Plus size={16}/>追加场景</button></div>}
 {type&&<div className="ed-menu ed-type">
 <div className="between">字体 <div className="row">{[['serif','宋体'],['sans','黑体']].map(([v,label])=><button key={v} className={'btn small '+(prefs.font===v?'primary':'')} onClick={()=>style({font:v})}>{label}</button>)}</div></div>
 <div className="between">字号<div className="row"><button className="btn small" disabled={prefs.size<=14} onClick={()=>style({size:prefs.size-1})}>－</button>{prefs.size}<button className="btn small" disabled={prefs.size>=32} onClick={()=>style({size:prefs.size+1})}>＋</button></div></div>
 <div className="between">行距<div className="row">{[1.6,2,2.4].map(v=><button key={v} className={'btn small '+(prefs.leading===v?'primary':'')} onClick={()=>style({leading:v})}>{v}</button>)}</div></div></div>}
 </div>
 <div className="ed-sheet">
 <div className="ed-titles row"><input aria-label="章节" value={s.chapter} onChange={e=>edit({chapter:e.target.value})} placeholder="章节" style={{width:Math.max(3.8,Math.min(9,(s.chapter||'').length+1))+'em'}}/><span>/</span><input aria-label="场景标题" placeholder="场景标题" value={s.title} onChange={e=>edit({title:e.target.value})}/></div>
 <textarea key={s.id} ref={area} aria-label="正文" value={composition??s.body} onCompositionStart={e=>{ime.current=true;composing(e.currentTarget.value)}} onCompositionEnd={e=>{ime.current=false;composing(null);edit({body:e.currentTarget.value})}} onChange={e=>ime.current?composing(e.target.value):edit({body:e.target.value})} onSelect={e=>setRange(count(e.target.value.slice(e.target.selectionStart,e.target.selectionEnd)))} style={{fontSize:prefs.size,lineHeight:prefs.leading,fontFamily:prefs.font==='serif'?'var(--reading)':'var(--sans)'}} placeholder="从一个动作、一句话或一个声音开始……" spellCheck={false}
 onKeyDown={e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();document.execCommand('insertText',false,'　　')}}}/>
 </div>
 <div className="ed-bottom between"><div className="row"><span>{range?'选中 '+fmt(range):'本场 '+fmt(count(s.body))} 字</span>
 <span className="ed-today">今日 {fmt(day)} / {fmt(p.daily)} 字</span>
 <span className="row ed-status" title={ctx.failure||'自动保存在本地'}>{ctx.failure?'未保存':ctx.saving?'保存中':<><CheckCheck size={15}/>已保存</>}</span></div>
 {!focus&&<div className="row ed-next"><button className="icon-btn" title="上一场" disabled={idx===0} onClick={()=>choose(p.scenes[idx-1]?.id)}><ChevronLeft size={17}/></button>{idx+1} / {p.scenes.length}<button className="icon-btn" title="下一场" disabled={idx===p.scenes.length-1} onClick={()=>choose(p.scenes[idx+1]?.id)}><ChevronRight size={17}/></button></div>}
 </div>
 </div>
 {panel&&!focus&&<aside className="ed-aside">
 <div className="between ed-tabs">{['资料','试写','修订','版本'].map(t=><button key={t} className={t===panel?'selected':''} onClick={()=>setPanel(t)}>{t}</button>)}
 <button className="icon-btn" title="关闭辅助栏" onClick={()=>setPanel('')}><X size={16}/></button></div>
 <div className="ed-pane" key={s.id+panel}>{panel==='资料'?<RefPanel ctx={ctx} s={s}/>:panel==='试写'?<Lab ctx={ctx} s={s} area={area} apply={adopt}/>:panel==='修订'?<Review body={s.body} locate={locate}/>:<Versions ctx={ctx} s={s}/>}</div>
 </aside>}
 </div>
}
