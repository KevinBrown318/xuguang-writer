import React from 'react'
import {Check,ArrowUpRight,Trash2,TextSelect,ClipboardPenLine} from 'lucide-react'
import {uid,count,fmt} from './model'
const cut=(v,fallback)=>v?.trim()?v.trim().slice(0,62).replace(/[。，；]$/,''):fallback
export default function Lab({ctx,s,area,apply}){
 const {p,patch,notify,confirm,go}=ctx
 const a=p.characters.find(c=>c.id===s.povId)||p.characters.find(c=>s.characters.includes(c.id))
 const b=p.characters.find(c=>s.characters.includes(c.id)&&c!==a)
 const actor=a?.name||'主角',other=b?.name||'对方',value=s.value||'信任'
 const wish=cut(s.desire||a?.goal,'得到一个确切的答复')
 const obstacle=cut(s.conflict||a?.conflict,'对方拒绝回应')
 const expected=cut(s.expectation,'对方会如实相告')
 const result=cut(s.outcome,'对方为此提出更难的条件')
 const tasks=[
 ['潜台词','oranges',actor+'想要达成的事是「'+wish+'」。让'+actor+'和'+other+'只谈一件手边的小事，谁也不能说出真正的目的。','删去解释心情的句子。只读对白，哪句话听起来像在试探？'],
 ['价值转折','key','把「'+value+'」作为这一段的赌注。先让'+actor+'以为「'+expected+'」，再用一个看得见的动作导向「'+result+'」。','哪一个动作让读者改变了对局势的判断？试着把它提前一句。'],
 ['换位重述','rival','把视角交给'+other+'。'+(b?.goal?'眼下最要紧的是「'+cut(b.goal)+'」。':'先替这个人物找一个必须反对主角的理由。')+'只保留这个人能感知的细节，重写双方的相遇。','哪一个先前不显眼的细节，换了视角就成了关键？'],
 ['加重阻力','knock','眼前的难题是「'+obstacle+'」。写出'+actor+'的两次尝试，第二次必须付出比第一次更大的代价。','如果删掉第一次尝试，第二次还能成立吗？让第一步的后果逼出第二步。'],
 ['感官细节','blackout','给'+actor+'五秒钟。关掉这段文字里的光，把「'+value+'」的变化藏在声音、气味或触觉里。','只留下最能暗示局势的两处具体细节，再读一次。']
 ]
 const draft=s.lab||{mode:0,text:''}
 const [label,lesson,prompt,tip]=tasks[draft.mode]||tasks[0]
 const source=draft.source||''
 const match=source&&s.body.slice(draft.start,draft.start+source.length)===source
 function save(delta){patch(b=>({scenes:b.scenes.map(x=>x.id===s.id?{...x,lab:{...draft,...delta}}:x)}))}
 function capture(){
 const t=area.current
 const source=t.value.slice(t.selectionStart,t.selectionEnd)
 if(!source.trim())return notify('先在正文中选中要试写的段落')
 save({source,start:t.selectionStart})
 }
 function adopt(){
 if(!draft.text.trim())return
 if(source&&!match)return notify('原段已有变化，请重新选取')
 const target=source?s.body.slice(0,draft.start)+draft.text+s.body.slice(draft.start+source.length):[s.body,draft.text].filter(Boolean).join('\n\n')
 if(target===s.body)return notify('试写内容与原文相同')
 confirm(source?'用试写稿替换选段？':'把试写稿追加到正文末尾？','会在版本中保留原有的非空正文，采用后清空本场试写稿。',()=>apply(target,draft))
 }
 return <div className="ed-lab">
 <div className="between"><strong>场景试写</strong><button className="link" onClick={()=>go('practice',lesson)}>同类练习<ArrowUpRight size={13}/></button></div>
 <select aria-label="试写方向" value={draft.mode} onChange={e=>save({mode:+e.target.value})}>{tasks.map(([title],i)=><option key={title} value={i}>{title}</option>)}</select>
 <p>{prompt}</p>
 {source&&<><div className="between"><small>选段 · {fmt(count(source))} 字</small><button className="link" onClick={()=>save({source:'',start:0})}>取消关联</button></div>
 <div className="ed-frag">{source}</div>
 {!match&&<small style={{color:'var(--red)'}}>原段已变动，请重新选取。</small>}</>}
 <button className="btn small" onClick={capture} onMouseDown={e=>e.preventDefault()}><TextSelect size={15}/>{source?'重新选取':'关联正文选段'}</button>
 <textarea rows="7" placeholder="在这里另写一版。试写自动保存，不改动正文。" aria-label="试写稿" value={draft.text} onChange={e=>save({text:e.target.value})}/>
 <div className="between"><small>试写 {fmt(count(draft.text))} 字</small><button className="icon-btn" title="清空试写稿" disabled={!draft.text} onClick={()=>confirm('清空试写稿？','只清空这份试写，正文保留。',()=>save({text:''}))}><Trash2 size={15}/></button></div>
 <p>{tip}</p>
 <button className="btn primary small" disabled={!draft.text.trim()||!!source&&!match} onClick={adopt}><Check size={15}/>{source?'替换原段':'追加到正文'}</button>
 {draft.text.trim()&&<button className="link" onClick={()=>{
 const title=label+' · '+(s.title||s.chapter||'场景试写')
 if(p.notes.some(n=>n.body===draft.text&&n.sceneId===s.id))return notify('这段文字已在手札里')
 patch({notes:[{id:uid(),title,body:draft.text,kind:'灵感',sceneId:s.id,updated:Date.now()},...p.notes]})
 notify('已存入关联手札')
 }}><ClipboardPenLine size={15}/>存入手札</button>}
 </div>
}
