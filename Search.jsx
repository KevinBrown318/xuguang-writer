import React, {useEffect, useMemo, useRef, useState} from 'react'
import {ArrowUpRight, BookPlus, ChevronLeft, ChevronRight, Clapperboard, CornerDownLeft, Download, Feather, Lightbulb, NotebookPen, Search as Magnifier, Snowflake, Timer, Upload, Users, X} from 'lucide-react'
import {exercises} from './Practice'
import {planSteps} from './Plan'
import './search.css'

const icons={正文:Feather,场景:Clapperboard,人物:Users,构思:Snowflake,手札:Lightbulb,练习:Timer,命令:ArrowUpRight}
const pageSize=30
function findMatches(ctx,word) {
  const {go,p,show}=ctx
  const actions=[
    [Feather,'正文写作',()=>go('editor')],
    [NotebookPen,'新建手札',()=>go('notes','new')],
    [BookPlus,'新建作品',()=>show('new')],
    [Snowflake,'雪花构思',()=>go('plan')],
    [Users,'人物档案',()=>go('characters')],
    [Clapperboard,'场景编排',()=>go('scenes')],
    [Timer,'每日练习',()=>go('practice')],
    [Download,'导出作品',()=>show('export',p.id)],
    [Upload,'导入作品',()=>show('import')]
  ].map(([icon,title,run])=>({icon,title,run,kind:'命令'}))
  if(!word) return actions
  const titles=[],details=[],pages=[]
  const pattern=new RegExp(word.replace(/[.*+?^$()|[\]\\]/g,'\\$&'),'i')
  const bodyPattern=new RegExp(pattern.source,'ig')
  function add(kind,title,fields,run,icon) {
    if(pattern.test(title)) titles.push({kind,title,run,icon})
    else {
      const text=fields.find(s=>typeof s==='string'&&pattern.test(s))
      if(text) details.push({kind,title,text,index:text.search(pattern),run,icon})
    }
  }
  for(const s of p.scenes){
    const title=[s.chapter,s.title||'未命名场景'].filter(Boolean).join(' · ')
    add('场景',title,[s.summary,s.beat,s.value,s.desire,s.conflict,s.expectation,s.outcome,s.turn,...(s.exchanges||[]).flatMap(e=>[e.action,e.reaction])],()=>go('scenes',s.id))
    const text=s.body||''
    for(const m of text.matchAll(bodyPattern)) pages.push({kind:'正文',title,text,index:m.index,sceneId:s.id})
  }
  for(const c of p.characters) {
    add('人物',c.name||'未命名人物',[c.role,c.line,c.motivation,c.goal,c.conflict,c.arc,c.story,c.pov,c.appearance,c.voice,c.history,c.secret,c.dilemma,...(c.relations||[]).map(r=>r.text)],()=>go('characters',c.id))
  }
  const keys={1:'logline',2:'paragraph',4:'synopsis',6:'outline'}
  planSteps.forEach((title,i)=>add('构思',title,[p.plan.fields?.[keys[i+1]]],()=>go('plan',String(i+1))))
  for(const n of p.notes) add('手札',n.title||'未命名手札',[n.body,n.kind],()=>go('notes',n.id))
  for(const e of exercises) add('练习',e.title,[e.category,e.tag,e.prompt,e.guide,...e.checks],()=>go('practice',e.id))
  const commands=actions.filter(a=>pattern.test(a.title))
  return [...titles,...commands,...pages,...details]
}

function Highlight({text,word,index}) {
  if(!word) return text
  const start=index??text.toLowerCase().indexOf(word.toLowerCase())
  if(start<0) return text
  const end=start+word.length
  const first=Math.max(0,start-10)
  return <>{first>0?'…':''}{text.slice(first,start)}<mark>{text.slice(start,end)}</mark>{text.slice(end,end+50)}{text.length>end+50?'…':''}</>
}
export default function Search({ctx}) {
  const [input,setInput]=useState('')
  const [scope,setScope]=useState('全部')
  const [cursor,setCursor]=useState(0)
  const field=useRef(null)
  const selected=useRef(null)
  const word=input.trim()
  const all=useMemo(()=>findMatches(ctx,word),[ctx.p,word])
  const matches=useMemo(()=>scope==='全部'?all:all.filter(m=>m.kind===scope),[all,scope])
  const choices=useMemo(()=>new Set(all.map(m=>m.kind)),[all])
  const pos=Math.max(0,Math.min(cursor,matches.length-1))
  const first=pos-pos%pageSize
  const pages=Math.ceil(matches.length/pageSize)
  const open=m=>m.kind==='正文'?ctx.go('editor',m.sceneId,{index:m.index,length:word.length}):m.run()
  const pick=i=>{setCursor(i);field.current?.focus({preventScroll:true})}
  const update=text=>{setInput(text);setScope('全部');pick(0)}
  useEffect(()=>{selected.current?.scrollIntoView({block:'nearest'})},[pos,scope,word])
  function key(e){
    if(e.nativeEvent.isComposing||e.keyCode===229||!matches.length) return
    const n=matches.length
    const dest={ArrowDown:(pos+1)%n,ArrowUp:(pos+n-1)%n,PageDown:Math.min(n-1,pos+pageSize),PageUp:Math.max(0,pos-pageSize)}
    if(e.key==='Enter') { e.preventDefault();open(matches[pos]) }
    else if(Object.hasOwn(dest,e.key)){e.preventDefault();pick(dest[e.key])}
  }
  return <div className="qs-search">
    <div className="qs-input"><Magnifier size={17}/>
      <input autoFocus ref={field} value={input} aria-label="搜索作品和练习" placeholder="搜索正文、场景、人物、构思、手札或练习" onChange={e=>update(e.target.value)} onKeyDown={key} autoComplete="off"
        role="combobox" aria-controls="qs-results" aria-expanded="true" aria-autocomplete="list" aria-activedescendant={matches.length?'qs-opt-'+pos:undefined}/>
      {input && <button className="icon-btn" aria-label="清除搜索" onClick={()=>update('')}><X size={15}/></button>}
    </div>
    {word&&choices.size>1?<div className="qs-kinds">{['全部',...Object.keys(icons).filter(k=>choices.has(k))].map(k=>
      <button key={k} aria-pressed={scope===k} onClick={()=>{setScope(k);pick(0)}}>{k}</button>)}</div>:
      <div className="qs-caption">{word?'搜索结果':'快捷操作'}</div>}
    <div id="qs-results" role="listbox" aria-label="搜索结果" className="qs-list">
      {matches.slice(first,first+pageSize).map((m,i)=>{
        const row=i+first,active=row===pos,Icon=m.icon||icons[m.kind]
        return <button key={row} id={'qs-opt-'+row} role="option" aria-selected={active} ref={active?selected:null} tabIndex={-1} onClick={()=>open(m)} className="qs-option">
          <Icon size={17}/><span className="qs-label">
            <span><Highlight text={m.title} word={word}/></span>
            {m.text&&<span className="qs-line"><Highlight text={m.text} index={m.index} word={word}/></span>}
          </span>
          {word&&<span className="qs-tag">{m.kind}</span>}<CornerDownLeft size={14}/>
        </button>
      })}
    </div>
    {!matches.length && <p className="qs-empty">没有找到匹配的内容。试试更短的关键词。</p>}
    <div className="qs-footer">
      <div className="qs-help"><kbd>↑</kbd><kbd>↓</kbd> 选择　<kbd>Enter</kbd> 前往</div>
      {word && <span className="qs-count" aria-live="polite">{matches.length} 条结果</span>}
      {pages>1 && <div className="qs-paging">
        <button className="icon-btn" aria-label="上一页" disabled={first===0} onClick={()=>pick(first-pageSize)}><ChevronLeft size={14}/></button>
        {first/pageSize+1} / {pages}
        <button className="icon-btn" aria-label="下一页" disabled={first+pageSize>=matches.length} onClick={()=>pick(first+pageSize)}><ChevronRight size={14}/></button>
      </div>}
    </div>
  </div>
}
