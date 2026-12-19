import React, {useRef, useState} from 'react'
import {ArrowDown, ArrowUpRight, BookOpen, Check, CircleCheck, CircleDashed, Lightbulb, Link2, Plus, Search, Trash2, X} from 'lucide-react'
import {stamp} from './model.js'
import './notes.css'

const kinds=['灵感','伏笔','意象','人物','对白','世界观','素材','待修改']
const hints={
  灵感:'记下打动你的那个瞬间，哪怕只有一句话……',
  伏笔:'读者第一次看到它时，会以为它意味着什么？真相揭晓后，哪段记忆会被改写？',
  意象:'一种颜色、一件旧物、一种声音……它每次出现时的意义有什么变化？',
  人物:'他说过的话、下意识的动作，或一个和他格格不入的爱好……',
  对白:'把刚听到的那句话写下来。说话的人在掩饰什么？',
  世界观:'这里有什么不成文的规矩？谁能打破它，代价是什么？',
  素材:'记录来源、可以借鉴的细节和让你感兴趣的原因……',
  待修改:'哪一句或哪一场让你出戏？下次改稿可以尝试什么？'
}
const noteTitle=n=>n.title?.trim() || n.body?.trim().split('\n')[0].slice(0,20) || '未命名手札'
const sceneLabel=s=>[s.chapter,s.title||'未命名场景'].filter(Boolean).join(' · ')
const isOpen=n=>n.kind==='伏笔' && !n.resolved
const createBlank=(id,kind='灵感')=>({id,title:'',body:'',kind,sceneId:'',targetId:'',resolved:false})

function SceneField({ctx,label,value,set}) {
  const list=ctx.p.scenes
  const found=list.find(s=>s.id===value)
  return <div className="nt-linkrow">
    <label>{label}
      <select aria-label={label} value={value||''} onChange={e=>set(e.target.value)}>
        <option value="">{list.length?'暂不关联':'作品中还没有场景'}</option>
        {value&&!found && <option value={value}>原场景已删除，请重新选择</option>}
        {list.map(s=><option key={s.id} value={s.id}>{sceneLabel(s)}</option>)}
      </select>
    </label>
    {found && <button className="icon-btn" onClick={()=>ctx.go('editor',found.id)} aria-label={'打开'+label+'正文'} title="打开场景正文"><ArrowUpRight size={17}/></button>}
  </div>
}

function Links({ctx,n,save}) {
  const scenes=ctx.p.scenes
  const setup=scenes.findIndex(s=>s.id===n.sceneId)
  const reveal=scenes.findIndex(s=>s.id===n.targetId)
  const change=delta=>save({...delta,resolved:false})
  if(n.kind!=='伏笔') return <SceneField ctx={ctx} label="关联场景" value={n.sceneId} set={sceneId=>save({sceneId})}/>
  return <section className="nt-clue">
    <div className="between nt-wrap">
      <h3 className="row"><Link2 size={17}/>伏笔追踪</h3>
      <button className={'btn small nt-check'+(n.resolved?' nt-solved':'')} aria-pressed={!!n.resolved} onClick={()=>save({resolved:!n.resolved})}>
        {n.resolved?<CircleCheck size={15}/>:<CircleDashed size={15}/>}
        {n.resolved?'已回收':'标记已回收'}
      </button>
    </div>
    <SceneField ctx={ctx} label="埋设场景" value={n.sceneId} set={sceneId=>change({sceneId})}/>
    <div className="nt-arrow"><ArrowDown size={14}/>
      {setup>=0 && reveal>=0 && (
        reveal>setup ? '相隔 '+(reveal-setup)+' 场' :
        reveal===setup ? '同一场景中埋设并揭晓' :
        <span className="nt-warning">回收早于埋设，请核对叙事顺序</span>
      )}
    </div>
    <SceneField ctx={ctx} label="回收场景" value={n.targetId} set={targetId=>change({targetId})}/>
    {!scenes.length && <button className="nt-create-scene" onClick={()=>ctx.go('scenes')}>去创建场景 <ArrowUpRight size={14}/></button>}
  </section>
}

function NoteEditor({ctx,n,save,remove,blank,titleInput}) {
  const categories=kinds.includes(n.kind)?kinds:[n.kind,...kinds]
  return <section className="panel nt-editor" aria-label="编辑手札">
    <div className="between nt-tools">
      <select aria-label="手札类别" value={n.kind} onChange={e=>save({kind:e.target.value})}>
        {categories.map(t=><option key={t}>{t}</option>)}
      </select>
      <span className="nt-fade">{blank?'输入后自动保存':stamp(n.updated)}</span>
      {!blank && <button className="icon-btn nt-remove" aria-label="删除手札" title="删除手札" onClick={remove}><Trash2 size={16}/></button>}
    </div>
    <input ref={titleInput} aria-label="手札标题" placeholder="给这条手札起个标题" className="nt-title" value={n.title} onChange={e=>save({title:e.target.value})}/>
    <textarea aria-label="手札内容" className="nt-body" value={n.body} onChange={e=>save({body:e.target.value})} rows={n.kind==='伏笔'?6:11} placeholder={hints[n.kind]||hints.灵感}/>
    <div className="nt-size">{ctx.count(n.body)} 字</div>
    <Links ctx={ctx} n={n} save={save}/>
  </section>
}

function Notebook({ctx}) {
  const {p,patch,param}=ctx
  const notes=[...p.notes].sort((a,b)=>(b.updated||0)-(a.updated||0))
  const titleInput=useRef(null)
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState('全部')
  const [draft,setDraft]=useState(()=>createBlank(ctx.uid()))
  const [id,setId]=useState(()=>param==='new'?draft.id:param || notes[0]?.id || draft.id)
  const [compact,setCompact]=useState(param==='new'||!!param||!notes.length)
  const kindsHere=[...new Set(notes.map(n=>n.kind||'灵感'))]
  const unresolved=notes.filter(isOpen).length
  const term=query.trim().toLowerCase()
  const filtered=notes.filter(n=>{
    if (filter==='待回收'?!isOpen(n):filter!=='全部' && filter!==n.kind) return false
    if (!term) return true
    const linked=p.scenes.filter(s=>s.id===n.sceneId||(n.kind==='伏笔'&&s.id===n.targetId)).map(sceneLabel)
    return [n.title,n.body,n.kind,...linked].join(' ').toLowerCase().includes(term)
  })
  const blank=id===draft.id
  const curr=blank?draft:filtered.find(n=>n.id===id)||filtered[0]
  function fresh() {
    const note=createBlank(ctx.uid(),filter==='待回收'?'伏笔':filter==='全部'?'灵感':filter)
    setDraft(note);setId(note.id);setFilter('全部');setQuery('');setCompact(true)
    requestAnimationFrame(()=>titleInput.current?.focus())
  }
  function search(input,kind) {
    setFilter(kind);setQuery(input);setId('');setCompact(false)
  }
  function save(delta) {
    const edited={...curr,...delta,updated:Date.now()}
    if (blank && !edited.title.trim() && !edited.body.trim() && !edited.sceneId && !edited.targetId && !edited.resolved) {
      setDraft(edited)
      return
    }
    if(blank) setDraft(createBlank(ctx.uid()))
    if(term || (filter!=='全部' && (filter==='待回收' ? !isOpen(edited) : filter!==edited.kind))){
      setFilter('全部');setQuery('')
    }
    setId(edited.id)
    patch(q=>({notes:[edited,...q.notes.filter(n=>n.id!==edited.id)]}))
  }
  function remove() {
    ctx.confirm('删除「'+noteTitle(curr)+'」？','这条手札将永久删除，关联场景的正文会保留。',()=>{
      const rest=notes.filter(n=>n.id!==curr.id)
      patch(q=>({notes:q.notes.filter(n=>n.id!==curr.id)}))
      search('','全部')
      setId(rest[0]?.id||draft.id)
      setCompact(!rest.length)
      ctx.notify('手札已删除')
    })
  }
  return <div className={'nt-root'+(compact&&curr?' nt-detail':'')}>
    <div className="nt-header">
      <div className="nt-search">
        <Search size={16}/>
        <input type="search" aria-label="搜索手札" value={query} placeholder="搜索标题、内容或场景" onChange={e=>search(e.target.value,filter)}/>
      </div>
      <button className="btn primary" onClick={fresh}><Plus size={17}/>新建手札</button>
    </div>
    <div className="nt-filters" aria-label="筛选手札">
      {['全部','待回收',...kindsHere].map(k=><button key={k} onClick={()=>search(query,k)} aria-pressed={filter===k}>
        {k==='待回收'&&<CircleDashed size={14}/>}{k}
        {k==='全部'&&<span>{notes.length}</span>}
        {k==='待回收'&&<span>{unresolved}</span>}
      </button>)}
    </div>
    <div className="nt-work">
      <aside className="nt-list">
        {filtered.map(n=><button key={n.id} className={'panel nt-preview'+(curr?.id===n.id?' nt-active':'')} onClick={()=>{setId(n.id);setCompact(true)}}>
          <span className="between"><span className={'nt-kind'+(isOpen(n)?' nt-warning':'')}>{n.kind}{n.kind==='伏笔' && (n.resolved?<><Check size={13}/>已回收</>:' · 待回收')}</span><span className="nt-fade">{stamp(n.updated)}</span></span>
          <strong>{noteTitle(n)}</strong>
          <span className="nt-snippet">{n.body||'还没有写下内容'}</span>
        </button>)}
        {!filtered.length && <div className="panel nt-empty">
          <Lightbulb size={25}/>
          <p>{!notes.length?'随手记下灵感，在此随时回看。':filter==='待回收'&&!term?'暂无待回收的伏笔。':'没有找到相关手札。'}</p>
          {notes.length>0 && <button className="btn small" onClick={()=>search('','全部')}><X size={14}/>清除筛选</button>}
          {!notes.length && !blank && <button className="btn small" onClick={fresh}>写下第一条</button>}
        </div>}
      </aside>
      <div className="nt-right">
        {notes.length>0 && <button className="nt-back" onClick={()=>setCompact(false)}><BookOpen size={15}/>返回列表</button>}
        {curr&&<NoteEditor key={curr.id} ctx={ctx} n={curr} blank={blank} save={save} remove={remove} titleInput={titleInput}/>}
      </div>
    </div>
  </div>
}

export default function Notes({ctx}) {
  return <Notebook key={ctx.p.id+'-'+ctx.param} ctx={ctx}/>
}
