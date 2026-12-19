import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, ChevronRight, CircleCheck, CircleDashed, Feather, Lightbulb, PencilLine, Plus, Search, Snowflake, Trash2, Users, X} from 'lucide-react'
import './plan.css'

export const planSteps = ['一句话故事','五句概要','人物主线','一页大纲','人物视角','详细大纲','人物细化','场景清单','场景扩写','小说初稿']

const directions = [
  '用一句话讲清谁想要什么，又有什么挡在面前。先用身份代替姓名，让第一次听到故事的人也能立刻听懂。',
  '把开局、三次危机和结局各写成一句。第二、三次危机可以来自主角先前的决定。这里可以直接揭晓结局。',
  '为每位主要人物写一条自己的故事线。让心里的渴望落到一个具体目标上，再找出谁最有理由拦住他。',
  '把概要中的每句话扩成一段。写清每次危机逼出了什么行动，最后一段交代代价如何落到人物身上。',
  '把同一件事交给不同的人来讲。给主角约一页，给重要配角约半页。留意他们各自看不到的部分。',
  '把一页大纲扩成约四页。顺着每个决定追问后果，让分散的人物线在关键选择上相遇。',
  '补足会影响选择的经历、秘密与关系。把开场和结局的人物放到同一种压力下，比较两次选择。',
  '把详细大纲拆成场景，每场只写一件事。选定读者透过谁的眼睛见证它，再到场景页调整次序。',
  '这一步可选。挑一场难写的戏，预演冲突如何升级。记下动作、转折或一句值得保留的对白。',
  '从最想写的一场开始。写完后再回到构思里，检查人物刚才的选择是否改变了原定的结局。'
]
const writing = {
  1: { key:'logline', label:'故事核心', placeholder:'一位……为了……，必须在……之前……。', rows:5,
    tip:'如果主角现在就放弃，会失去什么？把最具体的那个损失留在句子里。', example:'一名即将失聪的调音师必须在听力消失前，替失踪的女儿完成一场只有她能听懂的广播。'},
  2: { key:'paragraph', prev:1, label:'故事全貌', placeholder:'开局：什么日常即将被打破？\n第一次危机：主角被迫做什么？\n第二次危机：哪项补救适得其反？\n第三次危机：还有哪两条路可走？\n结局：选择带来了什么结果？', rows:9,
    tip:'试着把句与句之间的“然后”换成“因此”或“但是”。哪两句之间还缺一个决定？', example:'调音师认出电台杂音里有女儿失踪前敲出的节拍。电台却将在午夜停播。他擅自接入信号，烧坏了唯一能定位声源的接收机。为让女儿听见回音，他得放弃当晚的抢救性治疗。天亮时，他摸着桌上的振动，读到了女儿敲回的地址。'},
  4: { key:'synopsis', prev:2, label:'分段大纲', placeholder:'写下第一段。主角原本相信什么？哪件事让这个信念第一次动摇？', rows:13,
    tip:'在每段最后标出局势的变化。如果删掉这一段，后一段还能原样发生吗？'},
  6: { key:'outline', prev:4, label:'完整情节', placeholder:'展开每一段。把起因、行动、反应和新的选择串起来……', rows:17,
    tip:'做一次逆向检查。从结尾最关键的选择倒推，在此之前读者必须看到哪些线索和代价？'}
}
const nameOf = c => c?.name?.trim() || '未命名人物'
const titleOf = s => s.title?.trim() || '未命名场景'
const num = i => String(i).padStart(2,'0')
const fieldMap = {
  line:['一句话人物线','从谁变成谁？用一个动词点出这段路。'],
  motivation:['内在渴望','想得到认同、自由，还是赎罪的机会？'],
  goal:['外在目标','什么事情发生，才算他成功了？'],
  conflict:['核心阻力','谁在阻止他？对方的理由是什么？'],
  arc:['人物弧光','开场深信什么？结局会做出什么不同的选择？'],
  story:['人物小传','从他自己的出发点，把目标、挫折、行动和转变连成一段。'],
  pov:['以他的口吻重述','我第一次见到那个人时……\n\n从只有自己知道的细节出发，讲完这段故事。'],
  history:['关键往事','哪一次经历教会了他一条错误的生存法则？'],
  appearance:['外形与习惯','别人第一眼注意到什么？紧张时他会做什么？'],
  voice:['说话方式','写一句只有他会说的话，以及一个他绝口不提的词。'],
  secret:['隐瞒的事','如果秘密曝光，他最怕谁知道？'],
  dilemma:['两难选择','让最在乎的两件事发生冲突。他会放弃哪一个？为什么？']
}
const subsets = [['line','motivation','goal','conflict','arc','story'],['pov'],['history','appearance','voice','secret','dilemma']]

function RefText({title,text,act,open=false}) {
  if (!text?.trim()) return null
  return <details className="sf-ref" open={open}>
    <summary><BookOpen size={15}/>{title}<ChevronDown size={15}/></summary>
    <div className="sf-reftext">{text}</div>
    {act && <div className="sf-refact">{act}</div>}
  </details>
}

function Writing({ctx,n}) {
  const {p,patch,count} = ctx, {plan} = p
  const spec = writing[n], val=plan.fields?.[spec.key] || ''
  const prev = spec.prev && plan.fields?.[writing[spec.prev].key]
  const save = text => patch(q=>({plan:{...q.plan,fields:{...q.plan.fields,[spec.key]:text}}}))
  const parts = val.trim().split(/[。！？!?]+[”’」』]?|\n+/).filter(s=>s.trim()).length
  const paras = val.split(/\n+/).filter(s=>s.trim()).length
  const inherit = () => {
    const source = prev.trim()
    save(n===4 ? source.replace(/([。！？!?][”’」』]?)\s*(?=[^。！？!?\s”’」』])/g,'$1\n\n') : source)
  }
  const hints = n===1 && parts>1 ? '试着把它收束成一句，留下最重要的行动。' : spec.tip
  return <div className="sf-stack">
    <RefText title={'回看 · '+planSteps[spec.prev-1]} text={prev} open={n===2 || n===4}
      act={!val.trim() && <button className="sf-link" onClick={inherit}><PencilLine size={14}/>带入下方扩写</button>} />
    {n===6 && <RefText title="对照 · 人物视角" text={p.characters.filter(c=>c.pov?.trim()).map(c=>nameOf(c)+'\n'+c.pov).join('\n\n')}/>}
    <label className="sf-field">
      <span className="between"><strong>{spec.label}</strong><span className="sf-dim">{count(val)} 字{n<=2 ? ' · '+parts+' 句' : ' · '+paras+' 段'}</span></span>
      <textarea className="sf-writing" value={val} placeholder={spec.placeholder} rows={spec.rows} onChange={e=>save(e.target.value)}/>
    </label>
    <div className="sf-tip"><Lightbulb size={16}/><span>{hints}</span></div>
    {spec.example && <RefText title="看看示例" text={spec.example}/>}
  </div>
}

function NewCharacter({ctx,choose,cancel}) {
  const [name,setName] = useState('')
  const [role,setRole] = useState('')
  const create = e => {
    e.preventDefault()
    if (!name.trim()) return
    const id=ctx.uid()
    ctx.patch(q=>({characters:[...q.characters,{id,name:name.trim(),role:role.trim() || (q.characters.length?'配角':'主角')}]}))
    choose(id)
  }
  return <form className="sf-new" onSubmit={create}>
    <div className="between"><h3>新建人物</h3>{cancel && <button className="icon-btn" type="button" aria-label="取消新建" onClick={cancel}><X size={16}/></button>}</div>
    <div className="sf-grid">
      <label className="sf-field">姓名<input value={name} placeholder="人物姓名" autoFocus={!!cancel} onChange={e=>setName(e.target.value)}/></label>
      <label className="sf-field">定位<input value={role} placeholder={ctx.p.characters.length?'配角':'主角'} onChange={e=>setRole(e.target.value)}/></label>
    </div>
    <button type="submit" className="btn primary" disabled={!name.trim()}><Plus size={16}/>创建人物</button>
  </form>
}

function updateCharacter(ctx,id,delta) {
  ctx.patch(q=>({characters:q.characters.map(c=>c.id===id?{...c,...delta}:c)}))
}
function CharacterFields({ctx,c,tab}) {
  return <div className="sf-grid">
    {subsets[tab].map(k=>{
      const [label,hint]=fieldMap[k]
      const full = ['line','story','pov','dilemma'].includes(k)
      const rows = k==='pov'?12 : k==='line'?2 : k==='story'?5 : 3
      return <label className={'sf-field'+(full?' sf-full':'')} key={k}>
        <span className="between"><strong>{label}</strong>{k==='pov' && <span className="sf-dim">{ctx.count(c[k]||'')} 字</span>}</span>
        <textarea value={c[k]||''} rows={rows} placeholder={hint} onChange={e=>updateCharacter(ctx,c.id,{[k]:e.target.value})}/>
      </label>
    })}
  </div>
}

function Avatar({ctx,c}) {
  const idx=ctx.p.characters.indexOf(c)
  return <span className={'sf-avatar sf-color'+(idx%4)} aria-hidden="true">{Array.from(nameOf(c))[0]}</span>
}
function Relations({ctx,c,choose,create}) {
  const others = ctx.p.characters.filter(d=>d.id!==c.id)
  function record(id,text) {
    const rest = (c.relations||[]).filter(r=>r.id!==id)
    updateCharacter(ctx,c.id,{relations:text?[...rest,{id,text}]:rest})
  }
  return <div className="sf-stack">
    <p className="sf-tip"><Users size={17}/>从{nameOf(c)}的角度写下每段关系。对方的看法会同时显示在这里。</p>
    {others.map(d=>{
      const back = d.relations?.find(r=>r.id===c.id)?.text
      const relation = c.relations?.find(r=>r.id===d.id)?.text||''
      return <section key={d.id} className="sf-rel">
        <div className="between sf-wrap"><button className="sf-person" onClick={()=>choose(d.id)}><Avatar ctx={ctx} c={d}/>{nameOf(d)}<ArrowUpRight size={14}/></button><span className="sf-dim">{d.role}</span></div>
        {d.goal && <p className="sf-body">{nameOf(d)}想要{d.goal}</p>}
        <label className="sf-field"><strong>{nameOf(c)}如何看待{nameOf(d)}</strong><textarea rows={2} placeholder="这段关系中，他渴望得到什么？又握着对方什么把柄？" value={relation} onChange={e=>record(d.id,e.target.value)}/></label>
        <div className="sf-body sf-preserve">{nameOf(d)}的视角　{back || <button className="sf-link" onClick={()=>choose(d.id)}>切换人物，补写另一面 <ArrowRight size={13}/></button>}</div>
      </section>
    })}
    {!others.length && <button className="btn sf-start" onClick={create}><Plus size={16}/>添加另一位人物</button>}
  </div>
}

function PlanCast({ctx,n}) {
  const {p} = ctx
  const [selected,setSelected]=useState('')
  const [adding,setAdding]=useState(false)
  const c = p.characters.find(d=>d.id===selected) || p.characters[0]
  const choose = id => {setSelected(id);setAdding(false)}
  const tab={3:0,5:1,7:2}[n]
  const prev = p.plan.fields?.[({3:'paragraph',5:'synopsis',7:'outline'})[n]]
  return <div className="sf-stack">
    <RefText title={'回看 · '+planSteps[n-2]} text={prev}/>
    {c && <div className="sf-split">
      <select aria-label="选择人物" value={c.id} onChange={e=>choose(e.target.value)}>{p.characters.map(t=><option key={t.id} value={t.id}>{nameOf(t)}　{t.role}</option>)}</select>
      <button className="btn" onClick={()=>setAdding(true)}><Plus size={16}/>新建人物</button>
    </div>}
    {(!c || adding) ? <NewCharacter ctx={ctx} choose={choose} cancel={c?()=>setAdding(false):null}/> : <>
      {tab>0 && <RefText title={nameOf(c)+' · 人物主线'} text={['line','motivation','goal','conflict','arc','story'].filter(k=>c[k]?.trim()).map(k=>fieldMap[k][0]+'　'+c[k]).join('\n')}/>}
      <CharacterFields ctx={ctx} c={c} tab={tab}/>
      <button className="sf-link sf-start" onClick={()=>ctx.go('characters',c.id)}>查看人物档案与关系 <ArrowUpRight size={15}/></button>
    </>}
  </div>
}

function SceneMaker({ctx,finish,cancel}) {
  const {p} = ctx
  const [text,setText]=useState('')
  const [chapter,setChapter]=useState(p.scenes.at(-1)?.chapter||'第一章')
  const [povId,setPovId]=useState('')
  const lines=text.split(/\n/).map(s=>s.trim()).filter(Boolean)
  const submit=e=>{
    e.preventDefault()
    if(!lines.length) return
    const added=lines.map(line=>{
      const [first,...rest] = line.split(/[|｜]/)
      return {id:ctx.uid(),title:first.trim()||'未命名场景',chapter:chapter.trim()||'第一章',summary:rest.join('｜').trim(),body:'',characters:povId?[povId]:[],povId,status:'待写',updated:Date.now()}
    })
    ctx.patch(q=>({scenes:[...q.scenes,...added],activeScene:q.activeScene||added[0].id}))
    finish(added[0].id)
    ctx.notify('已添加 '+added.length+' 个场景')
  }
  return <form className="sf-new" onSubmit={submit}>
    <div className="between"><h3>添加场景</h3>{cancel && <button type="button" aria-label="取消添加" className="icon-btn" onClick={cancel}><X size={16}/></button>}</div>
    <div className="sf-grid">
      <label className="sf-field">章节<input value={chapter} onChange={e=>setChapter(e.target.value)} placeholder="第一章"/></label>
      <label className="sf-field">视角人物<select value={povId} onChange={e=>setPovId(e.target.value)}><option value="">暂不指定</option>{p.characters.map(t=><option key={t.id} value={t.id}>{nameOf(t)}</option>)}</select></label>
    </div>
    <label className="sf-field">每行一个场景，用「｜」隔开标题和梗概
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={4} placeholder={'杂音｜深夜电台传来熟悉的敲击声。\n停播通知｜调音师赶到电台，门上却贴了一纸公告。'}/>
    </label>
    <button className="btn primary" disabled={!lines.length} type="submit"><Plus size={15}/>{lines.length?'添加 '+lines.length+' 个场景':'添加场景'}</button>
  </form>
}

function SceneLinks({ctx,scenes,draft}) {
  return <div className="sf-scenelist">
    {scenes.map((s,i)=>{
      const pov = ctx.p.characters.find(c=>c.id===s.povId)
      return <button key={s.id} className="sf-scenerow" onClick={()=>ctx.go(draft?'editor':'scenes',s.id)}>
        <span className="sf-dim">{num(i+1)}</span>
        <span className="sf-slabel"><span>{s.chapter}　{titleOf(s)}</span>
          {(pov || s.summary) && <span className="sf-dim">{pov ? nameOf(pov)+' · ' : ''}{s.summary || '待补充梗概'}</span>}
        </span>
        {draft && <span className="sf-dim">{ctx.count(s.body||'')} 字</span>}<ChevronRight size={16}/>
      </button>
    })}
  </div>
}
function PlanScenes({ctx,n}) {
  const {p,patch,go}=ctx
  const [adding,setAdding]=useState(false)
  const [selected,setSelected]=useState(p.activeScene)
  const s = p.scenes.find(t=>t.id===selected) || p.scenes[0]
  function change(k,val) {
    patch(q=>({scenes:q.scenes.map(t=>t.id===s.id?{...t,[k]:val,updated:Date.now()}:t)}))
  }
  return <div className="sf-stack">
    <RefText title="回看 · 详细大纲" text={p.plan.fields?.outline} open={n===8}/>
    {n!==9 && <div className="between sf-wrap">
      <strong>{n===10?'已写 '+p.scenes.filter(t=>t.body?.trim()).length+' / ':''}{p.scenes.length} 个场景</strong>
      {s && <button className="btn small" onClick={()=>setAdding(!adding)}><Plus size={15}/>添加场景</button>}
    </div>}
    {(adding||!s) && <SceneMaker ctx={ctx} finish={id=>{setSelected(id);setAdding(false)}} cancel={s?()=>setAdding(false):null}/>}
    {s && n===9 && <>
      <select aria-label="选择场景" value={s.id} onChange={e=>setSelected(e.target.value)}>{p.scenes.map(t=><option key={t.id} value={t.id}>{t.chapter}　{titleOf(t)}</option>)}</select>
      <label className="sf-field"><strong>场景梗概</strong><textarea rows={6} value={s.summary||''} onChange={e=>change('summary',e.target.value)} placeholder="展开这场戏的动作、对话与结果……"/></label>
      <div className="sf-grid">
        <label className="sf-field"><strong>冲突</strong><textarea rows={3} placeholder="谁有充分的理由说不？" value={s.conflict||''} onChange={e=>change('conflict',e.target.value)}/></label>
        <label className="sf-field"><strong>转折</strong><textarea rows={3} placeholder="哪一个动作或发现，让局势逆转？" value={s.turn||''} onChange={e=>change('turn',e.target.value)}/></label>
      </div>
      <div className="between sf-wrap"><button className="sf-link" onClick={()=>go('scenes',s.id)}>查看场景分析 <ArrowUpRight size={15}/></button><button className="btn small" onClick={()=>go('editor',s.id)}><Feather size={15}/>写正文</button></div>
    </>}
    {s && n!==9 && <>
      <SceneLinks ctx={ctx} scenes={p.scenes} draft={n===10}/>
      <button className="sf-link sf-start" onClick={()=>go(n===10?'editor':'scenes',n===10?s.id:undefined)}>{n===10?'进入正文编辑器':'管理场景与顺序'} <ArrowUpRight size={15}/></button>
    </>}
  </div>
}

export function Plan({ctx}) {
  const {p,patch,param,go}=ctx
  const n = planSteps[p.plan.step-1] ? Number(p.plan.step) : 1
  const list = p.plan.done || []
  const completed=list.includes(n)
  const head = useRef(null)
  useEffect(()=>{
    if (planSteps[Number(param)-1] && Number(param)!==n)
      patch(q=>({plan:{...q.plan,step:Number(param)}}))
  },[p.id,param])
  const move = (number,done=list)=>{
    patch(q=>({plan:{...q.plan,step:number,done}}))
    if (number!==n) requestAnimationFrame(()=>head.current?.scrollIntoView({block:'start'}))
  }
  const mark = () => move(n,completed ? list.filter(v=>v!==n) : [...list,n])
  return <div className="sf-layout" ref={head}>
    <aside className="panel sf-nav">
      <div className="between sf-navhead"><h3 className="row"><Snowflake size={18}/>雪花十步</h3><span className="sf-dim">{list.length} / 10</span></div>
      <div className="sf-track"><span style={{width:list.length*10+'%'}}/></div>
      <nav className="sf-steps" aria-label="雪花法步骤">
        {planSteps.map((title,i)=>{
          const done=list.includes(i+1)
          return <button key={i} className={'sf-step'+(done?' sf-done':'')+(i+1===n?' sf-active':'')} aria-current={i+1===n?'step':undefined} onClick={()=>move(i+1)}>
            <span>{done?<Check size={14} aria-label="已完成"/>:num(i+1)}</span>{title}
            {i+1===n && <ChevronRight size={15}/>}
          </button>
        })}
      </nav>
      <select className="sf-stepselect" value={n} aria-label="跳到步骤" onChange={e=>move(Number(e.target.value))}>
        {planSteps.map((title,i)=><option key={i} value={i+1}>{num(i+1)}　{title}{list.includes(i+1)?'　✓':''}</option>)}
      </select>
      <a className="sf-source" href="https://www.advancedfictionwriting.com/articles/snowflake-method/" target="_blank" rel="noreferrer">雪花法原文 · R. Ingermanson <ArrowUpRight size={12}/></a>
    </aside>
    <section className="panel sf-content" key={p.id+'-'+n}>
      <header className="sf-header">
        <div className="between sf-wrap">
          <h2><span>{num(n)}</span>{planSteps[n-1]}</h2>
          <button aria-pressed={completed} className={'sf-donebtn'+(completed?' sf-checked':'')} onClick={mark}>
            {completed ? <CircleCheck size={16}/> : <CircleDashed size={16}/>}{completed?'已完成':'标记完成'}
          </button>
        </div>
        <p className="sf-body">{directions[n-1]}</p>
      </header>
      {writing[n] ? <Writing ctx={ctx} n={n}/> : n<8 ? <PlanCast ctx={ctx} n={n}/> : <PlanScenes ctx={ctx} n={n}/>}
      <footer className="between sf-footer sf-wrap">
        {n>1 ? <button className="btn" onClick={()=>move(n-1)}><ArrowLeft size={15}/>上一步</button> : <span/>}
        {n<10 ? <div className="row">
          {n===9 && !completed && <button className="sf-link" onClick={()=>move(10)}>跳过</button>}
          <button className="btn primary" onClick={()=>move(n+1,completed?list:[...list,n])}>{completed?'下一步':'完成并继续'}<ArrowRight size={15}/></button>
        </div> : <button className="btn primary" onClick={()=>go('editor')}><Feather size={15}/>开始写作</button>}
      </footer>
    </section>
  </div>
}

function Roster({ctx,c,choose,adding,create}) {
  const [query,setQuery]=useState('')
  const chars=ctx.p.characters
  const filtered=chars.filter(t=>(nameOf(t)+' '+t.role).toLowerCase().includes(query.trim().toLowerCase()))
  return <aside className="panel sf-nav sf-roster">
    <div className="between sf-navhead">
      <h3 className="row"><Users size={18}/>人物 <span className="sf-dim">{chars.length}</span></h3>
      <button className="sf-link" onClick={()=>{setQuery('');create()}}><Plus size={15}/>新建</button>
    </div>
    {chars.length>4 && <label className="sf-search"><Search size={15}/><input type="search" aria-label="搜索人物" placeholder="姓名或定位" value={query} onChange={e=>setQuery(e.target.value)}/></label>}
    <nav aria-label="人物名册" className="sf-cards">
      {filtered.map(d=><button key={d.id} className={'sf-card'+(d.id===c.id&&!adding?' sf-active':'')} onClick={()=>choose(d.id)}>
        <Avatar ctx={ctx} c={d}/><span className="sf-slabel"><span>{nameOf(d)}</span><span className="sf-dim">{d.role||'未设定定位'}</span></span>
      </button>)}
    </nav>
    {!filtered.length && <div className="sf-dim sf-nothing">未找到相关人物</div>}
  </aside>
}
export function Characters({ctx}) {
  const {p,patch,param,notify}=ctx
  const [selected,setSelected]=useState(param)
  const [adding,setAdding]=useState(false)
  const [tab,setTab]=useState(0)
  const head=useRef(null)
  const c = p.characters.find(d=>d.id===selected) || p.characters[0]
  useEffect(()=>{setSelected(param);setAdding(false);setTab(0)},[p.id,param])
  const appear = () => requestAnimationFrame(()=>head.current?.scrollIntoView({block:'start'}))
  const choose = (id,t=0)=>{setSelected(id);setAdding(false);setTab(t);appear()}
  const create=()=>{setAdding(true);appear()}
  const scenes=c ? p.scenes.filter(s=>s.characters?.includes(c.id)||s.povId===c.id):[]
  const remove = () => {
    ctx.confirm('删除「'+nameOf(c)+'」？','人物档案、人物关系和场景中的人物关联将一并移除。已写的正文和场景梗概会保留。',()=>{
      patch(q=>({
        characters:q.characters.filter(d=>d.id!==c.id).map(d=>({...d,relations:d.relations?.filter(r=>r.id!==c.id)})),
        scenes:q.scenes.map(s=>({...s,characters:(s.characters||[]).filter(id=>id!==c.id),povId:s.povId===c.id?'':s.povId}))
      }))
      choose('')
      notify('人物档案已删除')
    })
  }
  if (!c) return <section key={p.id} className="panel sf-content sf-empty">
    <div className="sf-header">
      <h2><Users size={23}/>第一位人物</h2>
      <p className="sf-body">谁最有可能打破故事里原有的平衡？从一个名字开始，给他一个迫切的愿望。</p>
    </div>
    <NewCharacter ctx={ctx} choose={choose}/>
  </section>
  return <div className="sf-layout sf-cast" ref={head} key={p.id}>
    <Roster ctx={ctx} c={c} choose={choose} adding={adding} create={create}/>
    <section className="panel sf-content" key={adding?'adding':c.id}>
      {adding ? <NewCharacter ctx={ctx} choose={choose} cancel={()=>setAdding(false)}/> : <>
        <div className="sf-bio">
          <Avatar ctx={ctx} c={c}/>
          <label className="sf-field"><span className="sf-dim">姓名</span><input aria-label="姓名" placeholder="人物姓名" value={c.name||''} onChange={e=>updateCharacter(ctx,c.id,{name:e.target.value})}/></label>
          <label className="sf-field"><span className="sf-dim">定位</span><input aria-label="定位" placeholder="主角、对手……" value={c.role||''} onChange={e=>updateCharacter(ctx,c.id,{role:e.target.value})}/></label>
          <button className="icon-btn sf-delete" aria-label="删除人物" title="删除人物" onClick={remove}><Trash2 size={16}/></button>
        </div>
        <div className="sf-tabs" role="tablist" aria-label="档案栏目">
          {['人物主线','视角重述','细节与秘密','人物关系','出场 · '+scenes.length].map((t,i)=><button role="tab" key={i} aria-selected={tab===i} onClick={()=>setTab(i)}>{t}</button>)}
        </div>
        <div className="sf-stack" role="tabpanel" key={tab}>
          {tab===1 && <><p className="sf-tip"><Lightbulb size={16}/>当所有证人都在撒谎，{nameOf(c)}会坚持哪一件小事是真的？</p><RefText title="对照 · 故事概要" text={p.plan.fields?.synopsis||p.plan.fields?.paragraph}/></>}
          {tab<3 ? <CharacterFields ctx={ctx} c={c} tab={tab}/> :
            tab===3 ? <Relations ctx={ctx} c={c} choose={id=>choose(id,3)} create={create}/> :
            <>
              {scenes.length ? <SceneLinks ctx={ctx} scenes={scenes}/> : <p className="sf-body">还没有关联场景。在场景中将{nameOf(c)}选为视角人物或出场人物，就能在这里回看这条故事线。</p>}
              <button className="sf-link sf-start" onClick={()=>ctx.go('scenes')}>管理场景 <ArrowUpRight size={15}/></button>
            </>}
        </div>
      </>}
    </section>
  </div>
}
