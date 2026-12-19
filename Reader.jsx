import React,{useMemo,useState,useRef} from 'react'
import {ArrowLeft,BookOpen,Printer,PenLine,ArrowUp} from 'lucide-react'
import {count,fmt,wordTotal} from './model'
import './reader.css'

export default function Reader({ctx}){
 const {p,go,data}=ctx
 const [titles,toggle]=useState(false),sections=useRef([])
 const list=useMemo(()=>p.scenes.filter(s=>s.body.trim()),[p.scenes])
 const [selected,setSelected]=useState('')
 function jump(id){
 const i=list.findIndex(x=>x.id===id)
 if(i===-1)window.scrollTo(0,0)
 else sections.current[i]?.scrollIntoView({block:'start'})
 setSelected(id)
 }
 return <div className="read-through">
 <div className="between read-tools">
 <button className="row" onClick={()=>go('editor')}><ArrowLeft size={17}/>返回写作</button>
 <select aria-label="通读目录" value={selected} onChange={e=>jump(e.target.value)}><option value="">全书开头</option>{list.map((s,i)=><option key={s.id} value={s.id}>{(i+1)+'　'+[s.chapter,s.title].filter(Boolean).join(' · ')}</option>)}</select>
 <label><input type="checkbox" checked={titles} onChange={()=>toggle(!titles)}/>场景名</label>
 <button className="btn primary" title="打印或另存为 PDF" onClick={()=>{
 const title=document.title;document.title=p.title
 try{window.print()}finally{document.title=title}
 }}><Printer size={16}/><span>打印 / PDF</span></button>
 </div>
 <article>
 <header><h1>{p.title}</h1>{data.name&&<p>{data.name}　著</p>}<div>{fmt(wordTotal(p))} 字　·　已跳过 {p.scenes.length-list.length} 个无正文场景</div></header>
 {list.length?list.map((s,i)=>{
 const newChapter=i===0||s.chapter!==list[i-1].chapter
 return <section key={s.id} ref={el=>sections.current[i]=el}>
 {newChapter&&s.chapter&&<h2>{s.chapter}</h2>}
 {titles&&s.title?<h3>{s.title}</h3>:i>0&&(!newChapter||!s.chapter)?<div className="read-divider">◆</div>:null}
 <div className="read-prose">{s.body}</div>
 <button className="link read-jump" onClick={()=>go('editor',s.id)}><PenLine size={14}/>修改本场</button>
 </section>
 }):<div className="ed-empty"><BookOpen size={30}/><span>写下第一段正文，就可以在这里连贯阅读。</span><button className="btn" onClick={()=>go('editor')}>开始写作</button></div>}
 <button className="link read-top" onClick={()=>jump('')}><ArrowUp size={14}/>回到开头</button>
 </article></div>
}
