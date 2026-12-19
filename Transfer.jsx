import React,{useRef,useState} from 'react'
import {FileText,FileDown,Download,Archive,FileUp,Check,TriangleAlert,BookOpen} from 'lucide-react'
import {newBook,newScene,splitText,download,manuscript,wordTotal,today,fmt} from './model.js'
import './transfer.css'

// Backups store the actual library, with no loss of optional fields. Validate
// before confirmation so an unreadable file can never replace the open copy.
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const str=v=>typeof v==='string'
const num=Number.isFinite
const step=n=>Number.isInteger(n)&&n>=1&&n<=10
const has=(v,fields)=>obj(v)&&fields.split(' ').every(k=>str(v[k]))
const textFields=(v,fields)=>fields.split(' ').every(k=>!(k in v)||str(v[k]))
const opt=(v,key,test)=>!(key in v)||test(v[key])
const byId=(list,test)=>{
  if(!Array.isArray(list))return false
  const ids=new Set()
  for(const v of list) {
    if(!has(v,'id')||!v.id||ids.has(v.id)||!test(v))return false
    ids.add(v.id)
  }
  return true
}
const isScene=s=>has(s,'title body summary chapter status')&&
  textFields(s,'value start end desire conflict expectation outcome turn beat povId')&&
  Array.isArray(s.characters)&&s.characters.every(str)&&opt(s,'updated',num)&&
  opt(s,'lab',d=>has(d,'text')&&num(d.mode)&&opt(d,'source',str)&&opt(d,'start',num))&&
  opt(s,'exchanges',pairs=>byId(pairs,x=>has(x,'action reaction')))
const isCharacter=c=>has(c,'name role')&&
  textFields(c,'line motivation goal conflict arc story pov appearance voice history dilemma secret')&&
  opt(c,'relations',relations=>byId(relations,r=>has(r,'text')))
const isNote=n=>has(n,'title body kind')&&textFields(n,'sceneId targetId')&&
  opt(n,'resolved',v=>typeof v==='boolean')&&opt(n,'updated',num)
const isBook=p=>has(p,'title genre activeScene')&&num(p.updated)&&num(p.goal)&&p.goal>0&&num(p.daily)&&p.daily>0&&
  opt(p,'demo',d=>typeof d==='boolean')&&opt(p,'cover',n=>[0,1,2,3].includes(n))&&
  obj(p.plan)&&step(p.plan.step)&&Array.isArray(p.plan.done)&&p.plan.done.every(step)&&
  obj(p.plan.fields)&&Object.values(p.plan.fields).every(str)&&
  obj(p.log)&&Object.values(p.log).every(num)&&byId(p.characters,isCharacter)&&
  byId(p.scenes,isScene)&&byId(p.notes,isNote)&&
  byId(p.versions,v=>has(v,'sceneId title body')&&num(v.created))
const isDraft=d=>has(d,'text')&&textFields(d,'reflection original')&&
  opt(d,'elapsed',num)&&opt(d,'updated',num)&&opt(d,'checks',a=>Array.isArray(a)&&a.every(Number.isInteger))

function restore(text) {
  let v
  try {
    v=JSON.parse(text,(key,value)=>{
      if(['__proto__','prototype','constructor'].includes(key))throw new Error()
      return value
    })
  } catch {throw new Error('无法解析 JSON 文件，请检查备份是否完整。')}
  if(!obj(v)||v.version!==1||!has(v,'current name')||!num(v.revision))
    throw new Error('请选择本应用导出的完整书库备份。')
  if(!byId(v.projects,isBook)||!v.projects.some(p=>p.id===v.current))
    throw new Error('备份中的作品、场景或人物资料不完整。当前书库未更改。')
  const {prefs,practice}=v
  if(!obj(prefs)||!num(prefs.size)||prefs.size<10||prefs.size>80||
     !num(prefs.leading)||prefs.leading<1||prefs.leading>5||
     !['serif','sans'].includes(prefs.font)||!['light','dark'].includes(v.theme))
    throw new Error('备份中的阅读设置无效。当前书库未更改。')
  if(!obj(practice)||!opt(practice,'drafts',d=>obj(d)&&Object.values(d).every(isDraft))||
    !opt(practice,'history',h=>byId(h,r=>isDraft(r)&&has(r,'date exerciseId')&&num(Date.parse(r.date)))))
    throw new Error('备份中的练习记录不完整。当前书库未更改。')
  return v
}

function backup(data){
  download('完整书库备份-'+today()+'.json',JSON.stringify(data),'application/json')
}

export function ExportData({ctx,book}){
  const {data,notify,close}=ctx
  const p=book||ctx.p
  const [kind,choose]=useState('txt')
  const [all,setAll]=useState(false)
  const nonempty=p.scenes.filter(s=>s.body.trim())
  const amount=fmt(wordTotal(p))
  const choices=[
    ['txt',FileText,'纯文本文稿','TXT','按场景顺序导出章节标题与正文。'],
    ['md',FileDown,'Markdown 文稿','MD','书名作一级标题，场景作二级标题。'],
    ['json',Archive,'完整书库备份','JSON',data.projects.length+' 部作品，含构思、人物、手札、版本、练习与设置。']
  ]
  function save(){
    try {
      if(kind==='json')backup(data)
      else download((p.title.trim()||'未命名作品')+'.'+kind,manuscript(all?p:{...p,scenes:nonempty},kind==='md'),kind==='md'?'text/markdown':'text/plain')
      close()
      notify('已请求下载，请在浏览器下载记录中查看')
    } catch {notify('无法准备下载，请重试')}
  }
  return <div className="tr-box">
    <div className="tr-meta"><BookOpen size={16}/><b>{p.title}</b><span>{p.scenes.length} 场 · {amount} 字</span></div>
    <div className="tr-options">
      {choices.map(([k,Icon,title,label,hint])=><button key={k} aria-pressed={kind===k} onClick={()=>choose(k)}>
        <Icon size={21}/><span><strong>{title} <small>{label}</small></strong><span>{hint}</span></span>
        {kind===k&&<Check size={17}/>}
      </button>)}
    </div>
    {kind!=='json'&&nonempty.length<p.scenes.length&&<label className="tr-split"><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/>包含 {p.scenes.length-nonempty.length} 个未写正文的场景标题</label>}
    {kind!=='json'&&p.id===ctx.p.id&&nonempty.length>0&&<button className="link" onClick={()=>ctx.go('reader')}><BookOpen size={15}/>全书通读与打印</button>}
    <p className="tr-hint">{kind==='json'?'备份文件包含全库原文和个人设置，请妥善保管。':nonempty.length||all?'如需换设备继续创作，请选择完整书库备份。':'还没有正文，可导出完整书库备份。'}</p>
    <div className="tr-actions"><button className="btn" onClick={close}>取消</button>
      <button className="btn primary" disabled={kind!=='json'&&!nonempty.length&&(!all||!p.scenes.length)} onClick={save}><Download size={16}/>{kind==='json'?'下载备份':'导出文稿'}</button>
    </div>
  </div>
}

function decode(bytes,backupFile){
  const enc=bytes[0]===0xff&&bytes[1]===0xfe?'utf-16le':bytes[0]===0xfe&&bytes[1]===0xff?'utf-16be':'utf-8'
  for(const encoding of backupFile?[enc]:[enc,'gb18030']){
    let text
    try {text=new TextDecoder(encoding,{fatal:true}).decode(bytes)}catch{continue}
    if(text.includes('\0'))break
    return text.replace(/\r\n?/g,'\n')
  }
  throw new Error('无法识别文件编码，请另存为 UTF-8 后重试。')
}

function parseManuscript(filename,text) {
  const base=filename.replace(/\.(txt|md|markdown)$/i,'').trim()||'未命名作品'
  const heading=text.match(/^\s*#\s+([^\n]+)\n+/)
  let title=base,body=text
  const chapter=/^(第[零〇一二两三四五六七八九十百千万亿\d]+[章节回卷部]|chapter\s*\d+)/i
  if(heading&&!chapter.test(heading[1].trim())&&text.slice(heading[0].length).trim()){
    title=heading[1].trim()||base
    body=text.slice(heading[0].length)
  }else if(text.split('\n',1)[0].trim()===base&&chapter.test(text.slice(text.indexOf('\n')+1).trim())&&text.includes('\n')){
    body=text.slice(text.indexOf('\n')+1)
  }
  const book=splitText(newBook(title),body)
  if(!book.scenes.length)throw new Error('没有可导入的段落，请选择包含正文的文件。')
  return {title,book,text}
}

export function ImportData({ctx}){
  const [selection,setSelection]=useState(null)
  const [busy,setBusy]=useState(false)
  const [drag,setDrag]=useState(false)
  const [err,setErr]=useState('')
  const [title,setTitle]=useState('')
  const [split,setSplit]=useState(true)
  const file=useRef(null),attempt=useRef(0)
  const {update,data,notify,go,close}=ctx
  const source=selection?.book
  const library=selection?.library
  async function read(files){
    if(!files?.length)return
    const first=files[0],token=++attempt.current
    setErr('');setSelection(null);setBusy(true)
    try{
      if(files.length>1)throw new Error('一次请选择一个文件。')
      if(!/\.(txt|md|markdown|json)$/i.test(first.name))throw new Error('支持 TXT、Markdown 文稿或 JSON 书库备份。')
      const isBackup=/\.json$/i.test(first.name)
      const bytes=new Uint8Array(await first.arrayBuffer())
      if(token!==attempt.current)return
      const text=decode(bytes,isBackup)
      if(!text.trim())throw new Error('文件为空，请重新选择。')
      if(isBackup){
        setSelection({name:first.name,library:restore(text)})
      }else{
        const result=parseManuscript(first.name,text)
        setTitle(result.title);setSplit(true)
        setSelection({name:first.name,...result})
      }
    }catch(error){
      if(token===attempt.current)setErr(error?.message||'暂时无法读取文件，请重新选择。')
    }finally{
      if(token===attempt.current)setBusy(false)
    }
  }
  function accept(){
    if(library){
      ctx.confirm('替换整个书库？','当前 '+data.projects.length+' 部作品、所有练习和设置都将替换为备份中的内容，无法撤销。请先导出当前书库备份。',()=>{
        update(library)
        go('home')
        notify('已恢复 '+library.projects.length+' 部作品和练习记录')
      })
      return
    }
    if(!source||!title.trim())return
    const p={...source,title:title.trim()}
    if(!split){
      const s={...newScene('','正文'),body:selection.text,status:'写作中'}
      p.scenes=[s];p.activeScene=s.id
    }
    update(d=>({current:p.id,projects:[p,...d.projects]}))
    go('home')
    notify('已导入 '+p.scenes.length+' 个场景')
  }
  return <div className="tr-box">
    <input hidden type="file" ref={file} aria-label="选择文稿或备份" accept=".txt,.md,.markdown,.json" onChange={e=>{read(e.target.files);e.target.value=''}}/>
    <button className={'tr-upload'+(drag?' tr-over':'')+(selection?' tr-filled':'')} onClick={()=>file.current.click()}
      onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)}
      onDrop={e=>{e.preventDefault();setDrag(false);read(e.dataTransfer.files)}}>
      <FileUp size={selection?18:27}/><b>{busy?'读取中…':selection?.name||'选择文件或拖放到这里'}</b>
      <span>{selection?'重新选择':'TXT · Markdown · JSON'}</span>
    </button>
    {err&&<p className="tr-error" role="alert">{err}</p>}
    {!selection&&!busy&&<div className="tr-hints">
      <p><FileText size={16}/>导入文稿将创建一部新作品，可按章节标题拆分。</p>
      <p><Archive size={16}/>恢复 JSON 备份会替换现有书库、练习和设置。</p>
    </div>}
    {source&&<>
      <label className="tr-name">作品名称<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="请输入作品名称"/></label>
      <label className="tr-split"><input type="checkbox" checked={split} onChange={e=>setSplit(e.target.checked)}/>按章节标题拆分
        <span>{split?source.scenes.length:1} 场 · {fmt(split?wordTotal(source):ctx.count(selection.text))} 字</span>
      </label>
      <div className="tr-preview">{split?source.scenes.slice(0,3).map(s=><div key={s.id}>
        <strong>{[s.chapter,s.title].filter(Boolean).join('　')}</strong><p>{s.body.slice(0,140)}</p>
      </div>):<p>{selection.text.slice(0,200)}</p>}</div>
      <p className="tr-hint">{split?'识别“第一章”、Chapter 1 与 Markdown 标题。请核对预览。':'原文将完整导入一个场景，包含文中的标题。'}</p>
    </>}
    {library&&<>
      <div className="tr-preview"><strong>{library.projects.length} 部作品 · {library.practice.history?.length||0} 条练习记录</strong>
        {library.projects.slice(0,4).map(p=><p key={p.id}>{p.title}　{fmt(wordTotal(p))} 字{p.demo?' · 示例':''}</p>)}
        {library.projects.length>4&&<p>另有 {library.projects.length-4} 部作品</p>}
      </div>
      <div className="tr-warning"><TriangleAlert size={16}/>恢复后将替换当前全部内容。建议先保留一份备份。</div>
      <button className="link" onClick={()=>backup(data)}><Download size={15}/>导出当前书库备份</button>
    </>}
    <div className="tr-actions">
      <button className="btn" onClick={close}>取消</button>
      <button className={'btn '+(library?'danger':'primary')} disabled={busy||!selection||!!source&&!title.trim()} onClick={accept}>{library?'恢复备份':'导入为新作品'}</button>
    </div>
  </div>
}
