import React,{useState,useMemo,useEffect,useLayoutEffect,useRef,useCallback} from 'react'
import {createRoot} from 'react-dom/client'
import {LayoutDashboard,LibraryBig,Snowflake,UsersRound,Clapperboard,PenLine,Lightbulb,ChartNoAxesColumn,Sparkles,Sun,Moon,Search as Magnify,Plus,Menu,Settings,ChevronDown,ChevronRight,PanelLeftClose,PanelLeftOpen,X,ArrowUpRight,BookOpen,HardDriveDownload,Download,Upload,Check,BookMarked,CircleAlert,Feather,Trash2,Keyboard,Info,Save} from 'lucide-react'
import './base.css'
import {uid,count,today,seed,newBook,newScene,active,wordTotal,fmt} from './model'
import {openStore} from './storage'
import Home,{Stats,LibraryPage,BookCover} from './Home'
import {Plan,Characters} from './Plan'
import Practice from './Practice'
import Scenes from './Scenes'
import Notes from './Notes'
import Editor from './Editor'
import Reader from './Reader'
import Search from './Search'
import {ImportData,ExportData} from './Transfer'
import './dialogs.css'

const nav={reader:['全书通读',BookOpen,Reader],home:['创作台',LayoutDashboard,Home],library:['我的作品',LibraryBig,LibraryPage],editor:['正文写作',PenLine,Editor],plan:['雪花构思',Snowflake,Plan],characters:['人物档案',UsersRound,Characters],scenes:['场景编排',Clapperboard,Scenes],notes:['灵感手札',Lightbulb,Notes],practice:['每日练习',Sparkles,Practice],stats:['写作统计',ChartNoAxesColumn,Stats]}
function Mark(){return <svg viewBox="0 0 42 42" aria-hidden="true">
<defs><linearGradient id="wing" x2="1" y2="1"><stop stopColor="#efe1ff"/><stop offset="1" stopColor="#a27df4"/></linearGradient></defs>
<path fill="url(#wing)" d="M2 13Q15 12 23 19L14 23Z"/><path fill="#8b67e0" d="m14 23 4 11 4-9 17-20z"/><path fill="url(#wing)" d="M14 23 39 5 26 32Z"/><path fill="#c5a7ff" d="m18 34 4-9 4 7-5-2z"/><path fill="#ddc8ff" d="m8 3 1.5 4.5L14 9l-4.5 1.5L8 15l-1.5-4.5L2 9l4.5-1.5z" transform="translate(7 -2) scale(.8)"/>
</svg>}
function Sidebar({ctx,narrow,toggle}){
 const {go,route,show,data,p}=ctx
 const group=(ids)=><div className="navlist">{ids.map(id=>{const [label,Icon]=nav[id];return <button key={id} title={label} className={'navitem '+(id===route?'chosen':'')} aria-current={route===id?'page':undefined} onClick={()=>go(id)}><Icon size={19}/><span>{label}</span></button>})}</div>
 return <aside className="sidebar">
 <div className="brand"><button className="row" onClick={()=>go('home')} aria-label="叙光首页" style={{letterSpacing:'3px'}}><Mark/><span>叙光</span></button>
 <button className="icon-btn" onClick={toggle} title="收起侧栏"><PanelLeftClose/></button></div>
 {group(['home','library'])}
 <div className="navcaption">创作空间</div>
 {group(['plan','characters','scenes','editor','notes'])}
 <div className="navcaption">写作成长</div>
 {group(['practice','stats'])}
 <div className="sidefoot"><div className="siderule"/>
 <div className="navlist">
 <button className="navitem" onClick={()=>show('guide')} title="创作指南"><BookOpen size={18}/><span>创作指南</span></button>
 <button className="navitem" onClick={()=>show('export',p.id)} title="导出与备份"><HardDriveDownload size={18}/><span>导出与备份</span></button>
 </div><button className="localuser" title="偏好设置" onClick={()=>show('settings')}><div className="avatar"/><span><b>{data.name||'本地作家'}</b><small><i style={{background:ctx.failure?'var(--red)':undefined}}/>{ctx.failure?'未保存':ctx.saving?'正在保存':'已保存到本地'}</small></span><Settings size={17}/></button>
 </div></aside>
}
function Header({ctx,toggle}){
 const {route,data,p,update,show}=ctx
 const light=data.theme==='light'
 return <header className="topbar">
 <div className="row topleft"><button className="icon-btn mobilemenu" title="展开导航" onClick={toggle}><PanelLeftOpen size={19}/></button><h1 className="toptitle">{nav[route][0]}</h1>
 { !['home','library','practice'].includes(route)&&<button className="row topproject" onClick={()=>show('switch')}><span>{p.title}</span><ChevronDown size={14}/></button>}</div>
 <div className="row topright"><button title="搜索与前往 (Ctrl+K)" className="row topsearch" onClick={()=>show('search')}><Magnify size={16}/><span>搜索作品内容</span><kbd>Ctrl K</kbd></button>
 <button className="icon-btn" title={light?'深色模式':'浅色模式'} onClick={()=>update({theme:light?'dark':'light'})}>{light?<Moon size={20}/>:<Sun size={20}/>}</button>
 {route==='editor'&&<button title="全书通读" className="icon-btn read-mode" onClick={()=>ctx.go('reader')}><BookOpen size={19}/></button>}
 {route==='library'?null:route==='editor'||route==='reader'?<button className="btn" onClick={()=>show('export',p.id)}><Download size={16}/>导出<span className="hideword" style={{marginLeft:-7}}>正文</span></button>:<button className="btn primary" onClick={()=>show('new')}><Plus size={17}/><span>新建<span className="hideword">作品</span></span></button>}</div>
 </header>
}
function Dialog({title,close,children,wide=false,front=false}){
 const ref=useRef()
 useLayoutEffect(()=>{
 const node=ref.current,prev=document.activeElement
 if(!node.contains(prev))node.focus()
 const handle=e=>{
 if(e.key!=='Tab'||(node.parentElement.nextElementSibling?.classList?.contains('dlgshade')))return
 const focusable=[...node.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,a[href]')].filter(n=>n.offsetParent)
 const [first,last]=[focusable[0],focusable.at(-1)]
 if(e.shiftKey&&(document.activeElement===first||document.activeElement===node)){e.preventDefault();last?.focus()}
 if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
 }
 node.addEventListener('keydown',handle)
 return ()=>{node.removeEventListener('keydown',handle);prev?.focus?.({preventScroll:true})}
 },[])
 return <div className={'dlgshade '+(front?'front':'')} onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div ref={ref} className={'dialog panel '+(wide?'wide':'')} role="dialog" aria-label={title} aria-modal="true" tabIndex={-1}>
 <div className="between dlghead"><h2>{title}</h2><button className="icon-btn" title="关闭" onClick={close}><X size={19}/></button></div>{children}
 </div></div>
}
function BookForm({ctx,book}){
 const [f,set]=useState(()=>book?{...book}:newBook(''))
 const {update,go,close,show}=ctx
 const change=e=>set({...f,[e.target.name]:e.target.value})
 function submit(e){
 e.preventDefault()
 if(!f.title.trim())return ctx.notify('请填写书名')
 const fields={title:f.title.trim(),genre:f.genre.trim()||'小说',daily:+f.daily,goal:+f.goal,cover:+(f.cover||0),updated:Date.now()}
 if(book){update(d=>({projects:d.projects.map(b=>b.id===book.id?{...b,...fields}:b)}));close();ctx.notify('已更新作品设置')}
 else{update(d=>({projects:[{...f,...fields},...d.projects],current:f.id}));go('home');ctx.notify('作品已创建，随时可以开始构思或写作')}
 }
 function remove(){ctx.confirm('删除《'+book.title+'》？','正文、大纲、人物和手札将一起删除，无法撤销。建议先导出完整备份。',()=>{
 const projects=ctx.data.projects.filter(b=>b.id!==book.id)
 if(!projects.length)projects.push(newBook())
 update({projects,current:ctx.p.id===book.id?projects[0].id:ctx.p.id});go('library');ctx.notify('作品已删除')
 })}
 return <form className="bookform" onSubmit={submit}>
 {book?.demo&&<div className="hintbox">这是可自由修改的示例作品，含演示写作记录。新建作品会有独立的内容和统计。</div>}
 <label>作品名称<input name="title" value={f.title} onChange={change} maxLength={80} required autoFocus placeholder="给故事起个名字"/></label>
 <label>作品类型<input name="genre" value={f.genre} onChange={change} maxLength={25} list="genres"/></label>
 <datalist id="genres">{['长篇小说','短篇小说','悬疑小说','奇幻小说','科幻小说','言情小说','历史小说','非虚构'].map(x=><option key={x}>{x}</option>)}</datalist>
 <div className="row"><label>全书目标（字）<input name="goal" type="number" min="1" max="100000000" required value={f.goal} onChange={change}/></label>
 <label>每日目标（字）<input name="daily" type="number" min="1" max="1000000" required value={f.daily} onChange={change}/></label></div>
 <div>封面色调<div className="coverlist">{['暮色','远山','落霞','烟墨'].map((name,i)=><button type="button" title={name} key={name} className={'style-'+i+((f.cover||0)===i?' picked':'')} onClick={()=>set({...f,cover:i})}>{(f.cover||0)===i&&<Check size={17}/>}</button>)}</div></div>
 <div className="between dlgfooter">
 {book?<button type="button" className="icon-btn" title="删除作品" style={{color:'var(--red)'}} onClick={remove}><Trash2 size={17}/></button>:<button type="button" className="link" onClick={()=>show('import')}><Upload size={15}/>导入作品</button>}
 <div className="row">{book&&<button type="button" className="btn" onClick={()=>show('export',book.id)}>导出</button>}<button type="button" className="btn" onClick={close}>取消</button><button className="btn primary" type="submit">{book?'保存修改':'创建作品'}</button></div></div>
 </form>
}

function Guide({ctx}){
 return <div className="guide">
 <p>挑一个你今天遇到的难题。所有步骤都可以跳过，也可以回头重写。</p>
 {[
 ['plan','故事只有一个模糊的念头','先写一个想得到某样东西的人，再加上障碍和时限。雪花构思会从一句话开始，逐层展成人物、场景和初稿。'],
 ['characters','人物总在配合情节','给对手一个他自己认为正当的理由。把同一场戏从他的视角重述一遍，看看哪些细节突然重要起来。'],
 ['scenes','一场戏很热闹，读完却没有变化','选一个价值，例如信任。在场景开头和结尾各标一次。若变化很小，试试让符合期待的行动产生意料之外的代价。'],
 ['editor','想推翻一段，又舍不得删','选中正文后，打开右栏的「试写」，关联选段。从潜台词、转折、换位、阻力或感官里挑一个角度重写。满意后替换选段，旧稿保留在版本中。'],
 ['editor','写了一段，想听听节奏','在正文写作中打开修订，逐一定位长句、重复和对白。规则只提示值得重读的地方。保留有意为之的节奏。'],
 ['notes','担心忘了前面埋下的线索','新建一条伏笔，关联埋下和计划回收的场景。初稿写完后筛出还没回收的线索。'],
 ['practice','今天没力气写长篇','挑一道短练，限时写一稿。按自检问题改一遍，把满意的句子存到手札。']
 ].map(([id,t,desc])=><button key={id} onClick={()=>ctx.go(id)}><strong className="between">{t}<ArrowUpRight size={15}/></strong><p>{desc}</p></button>)}
 <div className="hintbox">方法参考　<a href="https://www.advancedfictionwriting.com/articles/snowflake-method/" target="_blank" rel="noreferrer">兰迪·英格曼森的雪花法</a>、罗伯特·麦基《故事》中的<a href="https://mckeestory.com/do-your-scenes-turn/" target="_blank" rel="noreferrer">场景转折</a>和<a href="https://mckeestory.com/the-gap-between-expectation-and-result/" target="_blank" rel="noreferrer">期望与结果</a>。练习和例文为本应用原创。</div>
 </div>
}
function Modals({ctx,modal}){
 const {p,data,show,close,selectBook,update}=ctx
 const {kind,id}=modal,book=data.projects.find(b=>b.id===id)||p
 const titles={search:'搜索与前往',new:'新建作品',book:'作品设置',settings:'偏好设置',switch:'切换作品',guide:'创作指南',import:'导入与恢复',export:'导出与备份'}
 return <Dialog key={kind} title={titles[kind]} close={close} wide={['search','guide'].includes(kind)}>
 {kind==='search'?<Search ctx={ctx}/>:kind==='guide'?<Guide ctx={ctx}/>:kind==='import'?<ImportData ctx={ctx}/>:kind==='export'?<ExportData ctx={ctx} book={book}/>:kind==='new'||kind==='book'?<BookForm book={kind==='book'?book:null} ctx={ctx}/>:kind==='switch'?<>
 <div className="switchlist">{data.projects.map(b=><button key={b.id} onClick={()=>selectBook(b.id)}><BookMarked size={19}/><div><b>{b.title}</b><small>{b.genre} · {fmt(wordTotal(b))} 字</small></div>{p.id===b.id&&<Check size={17}/>}</button>)}</div>
 <div className="between dlgfooter"><button className="link" onClick={()=>ctx.go('library')}>管理作品 <ChevronRight size={14}/></button><button className="btn primary" onClick={()=>show('new')}><Plus size={15}/>新建作品</button></div></>:<div className="bookform">
 <label>笔名<input value={data.name} onChange={e=>update({name:e.target.value})} maxLength={32} placeholder="本地作家"/></label>
 <div className="between">外观<div className="row">{[['dark','深色'],['light','浅色']].map(([v,label])=><button className={'btn small '+(v===data.theme?'primary':'')} key={v} onClick={()=>update({theme:v})}>{label}</button>)}</div></div>
 <div className="hintbox">内容仅保存在此浏览器，且与当前文件路径关联。移动文件、换浏览器或清除数据前，请导出完整备份。避免在无痕窗口写作。</div>
 <div className="row"><button className="btn" onClick={()=>show('export',p.id)}><Download size={16}/>导出与备份</button><button className="btn" onClick={()=>show('import')}><Upload size={16}/>导入与恢复</button></div>
 <p className="muted">Ctrl K　搜索与前往　 ·　 Esc　关闭弹窗或退出专注</p>
 <button className="btn primary" onClick={close}>完成</button>
 </div>}
 </Dialog>
}
function App({store}){
 const [data,setData]=useState(()=>store.data||seed()),[saving,setSaving]=useState(false),[failure,setFailure]=useState(store.error||'')
 const [page,setPage]=useState({route:'home',param:'',jump:0}),[menu,setMenu]=useState(false),[narrow,setNarrow]=useState(false)
 const [modal,setModal]=useState(null),[ask,setAsk]=useState(null),[toast,setToast]=useState(''),[focus,setFocus]=useState(false)
 const dirty=useRef(false),tick=useRef(),latest=useRef(),timer=useRef()
 const {route,param}=page
 const p=data.projects.find(b=>b.id===data.current)||data.projects[0]
 const update=useCallback(changes=>setData(d=>({...d,...typeof changes==='function'?changes(d):changes})),[])
 const patch=useCallback(changes=>{const now=Date.now();update(d=>({projects:d.projects.map(b=>b.id===p.id?{...b,...typeof changes==='function'?changes(b):changes,updated:now}:b)}))},[p.id])
 const notify=useCallback(message=>{setToast(message);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),2800)},[])
 const confirm=useCallback((title,description,callback)=>setAsk({title,description,callback}),[])
 const close=useCallback(()=>setModal(null),[])
 const show=useCallback((kind,id)=>{setMenu(false);setModal({kind,id})},[])
 const go=useCallback((route,param='',selection)=>{
 if(!nav[route])return
 if((route==='editor'||route==='scenes')&&param)patch({activeScene:param})
 setMenu(false);close();setFocus(false)
 setPage(prev=>({route,param,selection,jump:prev.jump+1}))
 window.scrollTo(0,0)
 },[patch])
 const selectBook=id=>{if(id!==p.id)update({current:id});go('home')}
 const addNote=useCallback((title,body)=>{const note={id:uid(),title,body,kind:'灵感',updated:Date.now()};patch(b=>({notes:[note,...b.notes]}))},[patch])
 const toggle=()=>window.matchMedia('(max-width:980px)').matches?setMenu(!menu):setNarrow(!narrow)
 useLayoutEffect(()=>{document.documentElement.dataset.theme=data.theme},[data.theme])
 useEffect(()=>{
 if(store.error||data===store.data)return
 dirty.current=true;latest.current=data;clearTimeout(tick.current)
 tick.current=setTimeout(()=>setSaving(true),250)
 store.save(data).then(()=>{
 if(latest.current!==data)return
 clearTimeout(tick.current);dirty.current=false;setSaving(false);setFailure('')
 }).catch(e=>{clearTimeout(tick.current);setSaving(false);setFailure(e.message)})
 },[data])
 useEffect(()=>{const unload=e=>{if(dirty.current||store.error){e.preventDefault();e.returnValue=true}};window.addEventListener('beforeunload',unload);return()=>window.removeEventListener('beforeunload',unload)},[])
 useEffect(()=>{
 function key(e){
 if(e.isComposing)return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!ask&&!modal&&!document.querySelector('.sc-shade'))show('search')}
 if(e.key==='Escape'){
 if(ask||modal){e.stopPropagation();e.preventDefault();if(ask)setAsk(null);else close()}
 else if(menu)setMenu(false)
 else if(focus)setFocus(false)
 }
 }
 document.addEventListener('keydown',key,true)
 return()=>document.removeEventListener('keydown',key,true)
 },[ask,modal,menu,focus])
 useEffect(()=>{if(!(ask||modal||menu))return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[!!ask,!!modal,menu])
 const ctx={data,p,patch,update,show,close,confirm,notify,go,addNote,uid,today,count,selectBook,route,param,selection:page.selection,focus,setFocus,saving,failure}
 const Component=nav[route][2]
 return <div className={'shell '+(menu?'menuopen ':'')+(narrow?'narrow ':'')+(focus?'pure':'')}>
 {!focus&&<><div className="backdrop" onClick={()=>setMenu(false)}/><Sidebar ctx={ctx} narrow={narrow} toggle={toggle}/></>}
 <div className="workspace">
 {!focus&&<Header ctx={ctx} toggle={toggle}/>}
 {failure&&<div className="warning"><CircleAlert size={16}/>{failure}<button className="btn small" onClick={()=>show('export',p.id)}>导出备份</button></div>}
 <main className={'page page-'+route}><Component key={p.id+'-'+page.jump} ctx={ctx}/></main>
 </div>
 {modal&&<Modals ctx={ctx} modal={modal}/>}
 {ask&&<Dialog title={ask.title} close={()=>setAsk(null)} front><p className="muted" style={{lineHeight:1.85,overflowWrap:'anywhere'}}>{ask.description}</p><div className="row dlgfooter" style={{justifyContent:'flex-end'}}><button className="btn" onClick={()=>setAsk(null)}>取消</button><button className="btn primary" onClick={()=>{setAsk(null);ask.callback()}}>确认</button></div></Dialog>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 </div>
}
openStore().catch(e=>({error:e.message+' 当前仅在内存中运行。'})).then(store=>createRoot(document.getElementById('root')).render(<App store={store}/>))

