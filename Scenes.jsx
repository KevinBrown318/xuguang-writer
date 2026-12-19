import React,{useState,useEffect,useRef} from 'react'
import {createPortal} from 'react-dom'
import {
  Plus, ListOrdered, ChartNoAxesCombined, PencilLine, ArrowRight, ChevronLeft,
  ChevronRight, ChevronUp, ChevronDown, Trash2, GripVertical, X, Check, Search,
  Activity, Lightbulb, ArrowUpRight, Eye, ListFilter, Clapperboard
} from 'lucide-react'
import './scenes.css'

const stages = {
  '激励事件':'什么打破了日常，迫使主角重新考虑自己的生活？',
  '进展纠葛':'旧办法为什么不管用了？下一次行动要押上什么？',
  '危机':'让主角只能保住两件珍贵事物中的一件，会怎么选？',
  '高潮':'主角怎样把选择变成行动，造成不可逆的改变？',
  '结局':'写一个日常细节，让读者看见这次改变留下的痕迹。'
}
const states = ['待写','写作中','已完成']
const tabs = ['场景卡','冲突与转折','行动节拍']
const signs = [['+','正向'],['0','中性'],['-','负向']]
const colors = {'+':'var(--green)','-':'var(--red)','0':'var(--gold)'}
const signName = s => signs.find(([key])=>key===s)?.[1] || '待标注'
const nn = n => String(n).padStart(2,'0')
const line = t => (t||'').trim()
const name = s => line(s.title) || '未命名场景'
const values = s => Boolean(s.start && s.end && line(s.value))
const flags = [
  {title:'价值未标全',when:s=>!values(s),tab:1,help:'选一个人物真正关心的东西。开场和收场时，他离它各有多远？'},
  {title:'首尾同向',when:s=>values(s)&&s.start===s.end,tab:1,help:'如果处境依旧，试试换一个角度。人物虽然保住了工作，是否失去了同事的信任？'},
  {title:'冲突待补',when:s=>!line(s.desire)||!line(s.conflict),tab:1,help:'人物现在想得到什么？让另一个人带着相反的目的走进现场。'},
  {title:'鸿沟待查',when:s=>!line(s.expectation)||!line(s.outcome)||line(s.expectation)===line(s.outcome),tab:1,help:'写下人物的预期和实际结果。如果一切如愿，能否让成功附带一个意料之外的代价？'},
  {title:'转折待补',when:s=>!line(s.turn),tab:1,help:'写出迫使人物换一种做法的那句话、那个动作或发现。'}
]

function Charge({v}) {
  return <span className="sc-charge" style={{color:colors[v]||'var(--sub)'}} title={signName(v)} aria-label={signName(v)}>{v==='-'?'−':v||'?'}</span>
}

function Trajectory({scenes,open,count}) {
  const [lengthMode,setLengthMode]=useState(false)
  const [over,setOver]=useState('')
  const points=scenes.map(s=>count(s.body||''))
  const top=points.reduce((a,b)=>Math.max(a,b),1)
  const y={'+':16,'0':49,'-':82}
  const hit=scenes.findIndex(s=>s.id===over)
  const s=scenes[hit]
  const filled=scenes.filter(values).length
  return <div className="sc-plot panel">
    <div className="between sc-plot-title">
      <h3 className="row"><Activity size={18}/>{lengthMode?'篇幅节奏':'场景价值变化'}</h3>
      <div className="sc-switch">{['价值','字数'].map((t,i)=><button key={t} aria-pressed={lengthMode===!!i} onClick={()=>setLengthMode(!!i)}>{t}</button>)}</div>
    </div>
    <div className="sc-chart">
      <div className="sc-axis">{(lengthMode?[top.toLocaleString(),Math.round(top/2).toLocaleString(),0]:['正向','中性','负向']).map((v,i)=><span key={i}>{v}</span>)}</div>
      <div className="sc-viewport">
        <div className="sc-series" style={{minWidth:scenes.length*46}}>
          {scenes.map((v,i)=>{
            const tone=colors[v.end]||'var(--sub)'
            const a=y[v.start],b=y[v.end]
            return <button key={v.id} onClick={()=>open(v.id,lengthMode?0:1)}
              onFocus={()=>setOver(v.id)} onBlur={()=>setOver('')} onMouseEnter={()=>setOver(v.id)} onMouseLeave={()=>setOver('')}
              aria-label={name(v)+'，'+(lengthMode?points[i]+' 字':(v.value||'价值')+'，'+signName(v.start)+' 至 '+signName(v.end))}>
              {lengthMode ? <div className="sc-bar" style={{height:Math.max(2,66*points[i]/top)+'px'}}/> :
                <svg aria-hidden="true" width="100%" height="98">
                  {a!=null&&b!=null && <line x1="18%" x2="82%" y1={a} y2={b} stroke={tone} strokeWidth="2.4" strokeLinecap="round"/>}
                  {a!=null && <circle cx="18%" cy={a} r="4" fill="var(--panel)" stroke={colors[v.start]} strokeWidth="2"/>}
                  {b!=null && <circle cx="82%" cy={b} r="4.8" fill={tone}/>}
                  {a==null&&b==null && <text x="50%" y="54" textAnchor="middle" fill="var(--sub)">?</text>}
                </svg>}
              <span>{nn(i+1)}</span>
            </button>
          })}
        </div>
      </div>
    </div>
    <div className="sc-caption">
      {s ? <><b>{nn(hit+1)}　{name(s)}</b>　{lengthMode?points[hit].toLocaleString()+' 字':(s.value||'未设价值')+'　'+signName(s.start)+' → '+signName(s.end)}</> :
      lengthMode?'共 '+points.reduce((a,b)=>a+b,0).toLocaleString()+' 字。点击柱形查看对应场景。':
      <><span>○ 开场　● 收场</span>　已标注 {filled} / {scenes.length} 场。点击图中场次，编辑价值变化。</>}
    </div>
  </div>
}

function Diagnosis({scenes,open,create}) {
  const groups=flags.map(f=>({...f,hits:scenes.filter(f.when)}))
  const [chosen,choose]=useState(Math.max(0,groups.findIndex(g=>g.hits.length)))
  const {hits,help,tab}=groups[chosen]
  const numbers=new Map(scenes.map((s,i)=>[s.id,nn(i+1)]))
  return <div className="sc-report">
    <section className="panel">
      <h3>逐场检查</h3>
      <p className="sc-hint">根据场景卡上的标注，找出值得回看的片段。留白和克制也可以是有意的选择。</p>
      <div className="sc-pills">{groups.map((g,i)=><button key={g.title} aria-pressed={chosen===i} onClick={()=>choose(i)}>{g.title} <b>{g.hits.length}</b></button>)}</div>
      <div className="sc-tip"><Lightbulb size={17}/>{help}</div>
      <div className="sc-hits">{hits.map(s=><button key={s.id} onClick={()=>open(s.id,tab)}>
        <span>{numbers.get(s.id)}</span><strong>{name(s)}</strong><ChevronRight size={16}/>
      </button>)}
      {!hits.length&&<p className="row sc-hint"><Check size={16}/>当前没有符合这个条件的场景。</p>}</div>
    </section>
    <section className="panel">
      <h3>故事结构</h3>
      <p className="sc-hint">从失衡到新的平衡，检查人物的关键选择。</p>
      {Object.entries(stages).map(([label,hint])=><div key={label} className="sc-stage">
        <div className="between"><strong>{label}</strong><button className="icon-btn" title={'添加'+label} aria-label={'添加'+label} onClick={()=>create(label)}><Plus size={16}/></button></div>
        <p>{hint}</p>
        <div className="sc-tags">{scenes.filter(s=>s.beat===label).map(s=><button key={s.id} onClick={()=>open(s.id)}>{numbers.get(s.id)}　{name(s)}</button>)}</div>
      </div>)}
    </section>
    <details className="sc-theory">
      <summary>关于麦基的场景设计</summary>
      <p>沿用罗伯特·麦基《故事》中的场景分析思路。先确定人物当下想要什么，再看哪一次行动招来了意外回应。这个落差会迫使人物换一种做法，甚至付出更高代价。最后回头检查，人物在某项重要价值上的处境是否改变。</p>
      <a href="https://mckeestory.com/do-your-scenes-turn/" target="_blank" rel="noopener noreferrer">场景中的价值转折 <ArrowUpRight size={13}/></a>
      <a href="https://mckeestory.com/how-do-i-create-a-gap-between-character-expectation-and-result/" target="_blank" rel="noopener noreferrer">期望与结果的鸿沟 <ArrowUpRight size={13}/></a>
    </details>
  </div>
}

function Design({s,change,uid,tab,confirm}) {
  const input=(k,label,placeholder,rows=2)=><label className="sc-field">{label}
    <textarea rows={rows} value={s[k]||''} placeholder={placeholder} onChange={e=>change({[k]:e.target.value})}/></label>
  const risk=flags.find(f=>f.when(s))
  const pairs=s.exchanges||[]
  const modify=(id,data)=>change({exchanges:pairs.map(pair=>pair.id===id?{...pair,...data}:pair)})
  const removePair=pair=>{
    const remove=()=>change({exchanges:pairs.filter(v=>v.id!==pair.id)})
    if(line(pair.action)||line(pair.reaction))confirm('移除这个节拍？','这个节拍中的行动与反应将一起移除。',remove)
    else remove()
  }
  if(tab===2) return <>
    <p className="sc-hint">把场景拆成一对对行动与反应。每当人物改变策略，就另起一个节拍。</p>
    <div className="sc-tip"><Lightbulb size={17}/><div>试着用动词捕捉潜台词。<br/>她递上钥匙，试探他愿不愿意留下。他把钥匙放回桌上，推开了她的邀请。</div></div>
    {pairs.map((pair,i)=><section className="sc-pair" key={pair.id}>
      <div className="between"><strong>节拍 {nn(i+1)}</strong>
        <button className="icon-btn" aria-label="移除节拍" title="移除节拍" onClick={()=>removePair(pair)}><X size={16}/></button>
      </div>
      <div className="sc-cols">{[['action','行动','谁先出手？想要什么？'],['reaction','反应','对方如何接招？']].map(([key,label,ph])=><label className="sc-field" key={key}>{label}
        <textarea rows={3} value={pair[key]||''} onChange={e=>modify(pair.id,{[key]:e.target.value})} placeholder={ph}/></label>)}</div>
    </section>)}
    <button className="btn" onClick={()=>change({exchanges:[...pairs,{id:uid(),action:'',reaction:''}]})}><Plus size={16}/>添加节拍</button>
    {input('turn','转折点','哪个反应打破了原先的局面？')}
  </>
  return <>
    <div className="sc-field">核心价值
      <input aria-label="核心价值" placeholder="比如信任、安全、自由" value={s.value||''} onChange={e=>change({value:e.target.value})}/>
      <p className="sc-hint">从同一个人物的立场，比较这项价值在开场和收场时的状态。</p>
      {['start','end'].map((k,i)=><div className="sc-side" key={k}><span>{i?'收场':'开场'}</span>
        {signs.map(([v,l])=><button key={v} aria-label={(i?'收场':'开场')+l} aria-pressed={s[k]===v} style={{'--sign':colors[v]}}
          onClick={()=>change({[k]:s[k]===v?'':v})}><Charge v={v}/>{l}</button>)}</div>)}
    </div>
    <div className="sc-cols">
      {input('desire','即时目标','此刻，人物非要得到什么？',3)}
      {input('conflict','阻力','谁在阻拦？人物自己又在害怕什么？',3)}
    </div>
    <div className="sc-cols">
      {input('expectation','预期','采取行动后，人物以为会发生什么？',3)}
      {input('outcome','实际结果','事情往哪个意外的方向发展了？',3)}
    </div>
    {input('turn','转折点','哪个行动或发现改变了局面？')}
    <div className="sc-tip"><Lightbulb size={17}/>{risk?risk.help:'再读一遍转折前后的段落。删掉解释情绪的句子，读者还能看见人物的改变吗？'}</div>
  </>
}

function Drawer({ctx,detail,open,close,clearFilters}) {
  const {p,patch,confirm,notify,go,count,uid}=ctx
  const {scenes,characters}=p
  const [draft,draftSet]=useState(detail.draft)
  const [dirty,setDirty]=useState(false)
  const [tab,setTab]=useState(detail.tab)
  const pane=useRef(),scroll=useRef(),titleRef=useRef()
  const index=scenes.findIndex(s=>s.id===detail.id)
  const s=draft||scenes[index]
  useEffect(()=>{
    const original=document.activeElement
    const overflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    ;(titleRef.current&&draft?titleRef.current:pane.current)?.focus({preventScroll:true})
    return ()=>{document.body.style.overflow=overflow;original?.focus?.({preventScroll:true})}
  },[])
  useEffect(()=>{if(scroll.current)scroll.current.scrollTop=0},[tab])
  if(!s)return null
  const dismiss=()=>draft&&dirty?confirm('放弃新场景？','这张卡片还没有创建，离开后会丢失刚才填写的内容。',close):close()
  function change(update){
    if(draft){setDirty(true);draftSet(v=>({...v,...update}));return}
    patch(p=>({scenes:p.scenes.map(v=>v.id===s.id?{...v,...update,updated:Date.now()}:v)}))
  }
  function save(){
    if(!line(s.title)){setTab(0);requestAnimationFrame(()=>titleRef.current?.focus());notify('先给这个场景取个名字');return}
    patch(p=>({scenes:[...p.scenes,{...s,title:line(s.title),chapter:line(s.chapter),updated:Date.now()}],activeScene:s.id}))
    clearFilters();close();notify('已添加场景')
  }
  function remove(){
    confirm('删除「'+name(s)+'」？','此场景的卡片、节拍、试写、历史版本和 '+count(s.body||'').toLocaleString()+' 字正文将一起删除，操作无法撤销。',()=>{
      patch(p=>{
        const next=p.scenes.filter(v=>v.id!==s.id)
        return {scenes:next,versions:p.versions.filter(v=>v.sceneId!==s.id),activeScene:p.activeScene===s.id?(next[index]||next[index-1])?.id||'':p.activeScene}
      })
      clearFilters();close();notify('已删除场景')
    })
  }
  const present=s.characters||[]
  const toggle=id=>change({characters:present.includes(id)?present.filter(v=>v!==id):[...present,id],...(id===s.povId?{povId:''}:{})})
  function keys(e){
    if(e.isComposing||e.nativeEvent.isComposing)return
    if(e.key==='Escape'){e.stopPropagation();dismiss()}
    if(e.key==='Tab'){
      const entries=pane.current.querySelectorAll('button:enabled,input,textarea,select,summary')
      if(e.shiftKey&&(document.activeElement===entries[0]||document.activeElement===pane.current)){e.preventDefault();entries[entries.length-1]?.focus()}
      if(!e.shiftKey&&document.activeElement===entries[entries.length-1]){e.preventDefault();entries[0]?.focus()}
    }
  }
  return createPortal(<div className="sc-shade" onMouseDown={e=>{if(e.target===e.currentTarget)dismiss()}}>
    <div className="sc-drawer" role="dialog" aria-modal="true" aria-label="场景设计" ref={pane} tabIndex={-1} onKeyDown={keys}>
      <header className="between">
        <h3>{draft?'新建场景':nn(index+1)+'　'+name(s)}</h3>
        <div className="row">
          {!draft&&<><button className="icon-btn" aria-label="上一场" title="上一场" disabled={!index} onClick={()=>open(scenes[index-1].id,tab)}><ChevronLeft size={19}/></button>
          <button className="icon-btn" aria-label="下一场" title="下一场" disabled={index>=scenes.length-1} onClick={()=>open(scenes[index+1].id,tab)}><ChevronRight size={19}/></button></>}
          <button className="icon-btn" aria-label="关闭" title="关闭" onClick={dismiss}><X size={20}/></button>
        </div>
      </header>
      <div className="sc-tabs">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>setTab(i)}>{t}</button>)}</div>
      <div className="sc-fields" ref={scroll}>{tab===0?<><label className="sc-field">场景名称<input ref={titleRef} value={s.title||''} placeholder="给这一场取个名字" onChange={e=>change({title:e.target.value})}/></label>
        <div className="sc-cols">
          <label className="sc-field">所属章节<input list="sc-chapters" value={s.chapter||''} placeholder="如 第一章" onChange={e=>change({chapter:e.target.value})}/>
            <datalist id="sc-chapters">{[...new Set(scenes.map(v=>v.chapter).filter(Boolean))].map(t=><option key={t} value={t}/>)}</datalist>
          </label>
          <label className="sc-field">写作状态<select value={s.status||'待写'} onChange={e=>change({status:e.target.value})}>{states.map(t=><option key={t}>{t}</option>)}</select></label>
        </div>
        <label className="sc-field">场景梗概<textarea rows={4} value={s.summary||''} placeholder="谁在何处做了什么？事情最后变成了怎样？" onChange={e=>change({summary:e.target.value})}/></label>
        <label className="sc-field">故事结构<select value={s.beat||''} onChange={e=>change({beat:e.target.value})}><option value="">暂未指定</option>{Object.keys(stages).map(t=><option key={t}>{t}</option>)}</select>
          {stages[s.beat]&&<span className="sc-hint">{stages[s.beat]}</span>}
        </label>
        {characters.length>0?<><label className="sc-field">视角人物<select value={s.povId||''} onChange={e=>change({povId:e.target.value,...(e.target.value&&!present.includes(e.target.value)?{characters:[...present,e.target.value]}:{})})}>
          <option value="">暂未指定</option>{characters.map(c=><option key={c.id} value={c.id}>{c.name||'未命名人物'}</option>)}</select></label>
          <div className="sc-field">出场人物<div className="sc-pills">{characters.map(c=><button key={c.id} aria-pressed={present.includes(c.id)} onClick={()=>toggle(c.id)}>
            {c.id===s.povId?<Eye size={14}/>:present.includes(c.id)&&<Check size={14}/>}{c.name||'未命名人物'}
          </button>)}</div></div>
        </>:<p className="sc-hint">在人物档案中创建角色后，可以在这里安排视角和出场人物。</p>}
        <button className="btn sc-next" onClick={()=>setTab(1)}>设计冲突与转折 <ArrowRight size={16}/></button>
      </>:<Design {...{s,change,uid,tab,confirm}}/>}</div>
      <footer className="between">
        {draft?<><button className="btn" onClick={dismiss}>取消</button><button className="btn primary" onClick={save}><Plus size={16}/>创建场景</button></>:
          <><button className="icon-btn sc-delete" onClick={remove} title="删除场景" aria-label="删除场景"><Trash2 size={17}/></button>
            <div className="row"><button className="btn" onClick={dismiss}>完成</button><button className="btn primary" onClick={()=>go('editor',s.id)}><PencilLine size={16}/>写正文</button></div></>}
      </footer>
    </div>
  </div>,document.body)
}

function SceneList({ctx,open,filter,setFilter,clearFilters}){
  const {p,patch,count,go}=ctx
  const {scenes,characters}=p
  const [moving,setMoving]=useState('')
  const [target,setTarget]=useState('')
  const {query,role,state,chapter}=filter
  const filtered=!!(query||role||state||chapter)
  const update=changes=>setFilter(prev=>({...prev,...changes}))
  const names=new Map(characters.map(c=>[c.id,c.name]))
  const chs=[...new Set(scenes.map(v=>line(v.chapter)).filter(Boolean))]
  const records=scenes.map((v,i)=>({...v,n:i})).filter(s=>
    (!role||s.characters?.includes(role))&&(!state||(s.status||'待写')===state)&&(!chapter||line(s.chapter)===chapter)&&
    (!query||[s.title,s.summary,s.chapter,s.beat,s.value,s.turn].join(' ').toLowerCase().includes(query.toLowerCase().trim())))
  const move=(from,to)=>{
    if(filtered||from<0||from===to||to<0||to>=scenes.length)return
    const reordered=[...scenes]
    const item=reordered.splice(from,1)[0]
    reordered.splice(to,0,item)
    patch({scenes:reordered})
  }
  const stop=()=>{setMoving('');setTarget('')}
  return <div className="sc-list panel">
    <div className="sc-tools">
      <label className="sc-search"><Search size={16}/><input aria-label="搜索场景" placeholder="搜索场景、梗概、转折…" value={query} onChange={e=>update({query:e.target.value})}/></label>
      <div className="sc-filters">
        <ListFilter size={16}/>
        {chs.length>0&&<select aria-label="按章节筛选" value={chapter} onChange={e=>update({chapter:e.target.value})}>
          <option value="">全部章节</option>{chs.map(v=><option key={v}>{v}</option>)}
        </select>}
        {characters.length>0&&<select aria-label="按人物筛选" value={role} onChange={e=>update({role:e.target.value})}>
          <option value="">全部人物</option>{characters.map(c=><option key={c.id} value={c.id}>{c.name||'未命名人物'}</option>)}
        </select>}
        <select aria-label="按状态筛选" value={state} onChange={e=>update({state:e.target.value})}><option value="">全部状态</option>{states.map(t=><option key={t}>{t}</option>)}</select>
        {filtered&&<button className="icon-btn" title="清除筛选" aria-label="清除筛选" onClick={clearFilters}><X size={16}/></button>}
      </div>
    </div>
    <div className="sc-listhead sc-grid"><span>场次</span><span>章节与场景</span><span>故事结构</span><span>价值转折</span><span>写作进度</span><span/></div>
    {records.map(v=>{
      const {n,id}=v
      const roleNames=(v.characters||[]).map(k=>names.get(k)).filter(Boolean).join('、')
      return <div key={id} className={'sc-record sc-grid'+(moving===id?' sc-hold':target===id?' sc-over':'')}
        onDragOver={e=>{if(moving){e.preventDefault();setTarget(id)}}}
        onDrop={e=>{if(moving){e.preventDefault();move(scenes.findIndex(s=>s.id===moving),n);stop()}}}>
        <div className="sc-position">
          {!filtered&&<span className="sc-handle" draggable title="拖动以排序" onDragStart={e=>{e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';setMoving(id)}} onDragEnd={stop}><GripVertical size={17}/></span>}
          <span>{nn(n+1)}</span>
        </div>
        <button className="sc-record-main" title={'编辑 '+name(v)} onClick={()=>open(id)}>
          <strong>{line(v.chapter)&&<span>{v.chapter}　</span>}{name(v)}</strong>
          <span>{line(v.summary)||roleNames||'点击添加场景梗概'}</span>
        </button>
        <button className="sc-stage-link" onClick={()=>open(id)}>{v.beat||'未指定'}</button>
        <button className="sc-turn" onClick={()=>open(id,1)} title={'编辑价值变化 · '+(v.value||'待标注')}>
          <span><Charge v={v.start}/><ArrowRight size={13}/><Charge v={v.end}/></span>
          <small>{v.value||'待标注'}</small>
        </button>
        <button className="sc-progress" onClick={()=>open(id)}>
          <span style={{color:v.status==='已完成'?'var(--green)':v.status==='写作中'?'var(--accent)':'var(--muted)'}}>{v.status||'待写'}</span>
          <small>{count(v.body||'').toLocaleString()} 字</small>
        </button>
        <div className="sc-rowactions">
          {!filtered&&<div className="sc-arrows">
            <button className="icon-btn" aria-label={'上移'+name(v)} disabled={!n} title="上移" onClick={()=>move(n,n-1)}><ChevronUp size={17}/></button>
            <button className="icon-btn" aria-label={'下移'+name(v)} disabled={n===scenes.length-1} title="下移" onClick={()=>move(n,n+1)}><ChevronDown size={17}/></button>
          </div>}
          <button className="icon-btn" title="写正文" aria-label={'写正文 '+name(v)} onClick={()=>go('editor',id)}><PencilLine size={17}/></button>
        </div>
      </div>
    })}
    <div className="sc-listfoot">{filtered?<><span>找到 {records.length} 场</span>
      <button onClick={clearFilters}>清除筛选</button></>:'拖动左侧手柄或点击右侧箭头调整顺序。章节名随场景一起移动。'}</div>
  </div>
}

const noFilters={query:'',chapter:'',role:'',state:''}
export default function Scenes({ctx}){
  const {p,uid,param}=ctx
  const [diagnose,setDiagnose]=useState(false)
  const [filter,setFilter]=useState(noFilters)
  const [detail,setDetail]=useState(null)
  const clearFilters=()=>setFilter(noFilters)
  const open=(id,tab=0)=>setDetail({id,tab})
  const close=()=>setDetail(null)
  useEffect(()=>{
    clearFilters()
    if(param&&p.scenes.some(s=>s.id===param))open(param)
    else setDetail(null)
  },[param,p.id])
  const create=(beat='')=>setDetail({tab:0,draft:{
    id:uid(),title:'',summary:'',body:'',chapter:p.scenes.at(-1)?.chapter||'第一章',status:'待写',characters:[],beat
  }})
  return <div className="sc-page">
    <div className="between sc-top">
      <div className="sc-tabs">
        <button aria-pressed={!diagnose} onClick={()=>setDiagnose(false)}><ListOrdered size={17}/>场景清单 <span>{p.scenes.length}</span></button>
        <button aria-pressed={diagnose} onClick={()=>setDiagnose(true)}><ChartNoAxesCombined size={17}/>结构诊断</button>
      </div>
      <button className="btn primary" onClick={()=>create()}><Plus size={17}/>新建场景</button>
    </div>
    {p.scenes.length>0?<><Trajectory scenes={p.scenes} open={open} count={ctx.count}/>
      {diagnose?<Diagnosis scenes={p.scenes} open={open} create={create}/>:
        <SceneList {...{ctx,open,filter,setFilter,clearFilters}}/>}</>:
      <section className="panel sc-blank"><Clapperboard size={36}/>
        <h3>从打破日常的一刻开始</h3>
        <p>谁正在争取什么？写下这场戏里最出人意料的变化，再安排人物与冲突。</p>
        <button className="btn" onClick={()=>create('激励事件')}><Plus size={16}/>创建第一场</button>
      </section>}
    {detail&&<Drawer key={detail.id||detail.draft.id} {...{ctx,detail,open,close,clearFilters}}/>}
  </div>
}
