import React, {useMemo, useState} from "react"
import {ChevronDown, ChevronLeft, ChevronRight} from "lucide-react"
import "./review.css"

const size=s=>Array.from(s.replace(/[\p{P}\s]/gu,"")).length
const han=/[\u3400-\u9fff]/
const quote=/“[^“”\r\n]+”|「[^「」\r\n]+」|『[^『』\r\n]+』|"[^"\r\n]+"/gu
const emotions=/愤怒|恼火|愤恨|难过|悲伤|悲痛|伤心|欣喜|激动|高兴|兴奋|恐惧|害怕|慌张|焦虑|嫉妒|愧疚|羞愧|心虚|绝望|失落|失望|惊讶|震惊|懊悔|后悔|忐忑|厌恶|沮丧|委屈|惶恐|感到不安|感到紧张|很紧张|很生气/gu
const shortWords=/突然|忽然|于是|然后|仿佛|好像|似乎|轻轻|慢慢|缓缓|微微|立刻|竟然|终于|依旧/gu

// Keep UTF-16 offsets in the original text so selections match the editor.
function repetitions(body) {
  const hits=[], seen=new Map()
  let boundary=0
  for(const m of body.matchAll(/[\u3400-\u9fff]{3,}/g)){
    const end=m.index+m[0].length
    for(let i=m.index;i<=end-3;i++){
      const word=body.slice(i,i+3), prev=seen.get(word)
      seen.set(word,i)
      if(prev===undefined||i-prev>100||i-prev<3||i<boundary) continue
      if(i>m.index&&han.test(body[prev-1])&&body[i-1]===body[prev-1]) continue
      let length=3
      while(i+length<end&&prev+length<i&&body[prev+length]===body[i+length]) length++
      hits.push({i,length})
      boundary=i+length
    }
  }
  const short=new Map()
  for(const m of body.matchAll(shortWords)){
    const prev=short.get(m[0])
    if(prev!==undefined&&m.index-prev<=100) hits.push({i:m.index,length:m[0].length})
    short.set(m[0],m.index)
  }
  hits.sort((a,b)=>a.i-b.i||b.length-a.length)
  boundary=0
  return hits.filter(h=>{
    if(h.i<boundary) return false
    boundary=h.i+h.length
    return true
  })
}

function inspect(body) {
  const long=[],labels=[],dialogue=[]
  let sentences=0,words=0,quoted=0
  for(const m of body.matchAll(/[^。！？!?…\r\n]+[。！？!?…]*[”’」』"]*/gu)){
    const s=m[0].trim(),n=size(s)
    if(!n) continue
    words+=n
    sentences++
    if(n>=65) long.push({i:m.index+m[0].indexOf(s),length:s.length,detail:n+" 字"})
  }
  const spans=[]
  let runStart=0,runLength=0,lastEnd=0
  function endRun(){
    if(runLength>=4) dialogue.push({i:runStart,length:lastEnd-runStart,detail:runLength+" 段"})
  }
  for(const m of body.matchAll(quote)){
    quoted+=size(m[0])
    if(!runLength||body.slice(lastEnd,m.index).trim()){
      endRun()
      runStart=m.index
      runLength=0
    }
    lastEnd=m.index+m[0].length
    spans.push([m.index,lastEnd])
    runLength++
  }
  endRun()
  let q=0
  for(const m of body.matchAll(emotions)){
    while(q<spans.length&&m.index>=spans[q][1]) q++
    if(q===spans.length||m.index<spans[q][0]) labels.push({i:m.index,length:m[0].length})
  }
  const groups=[
    ["长句",long,"达到 65 字。读一遍，试在动作或视角转换处断句。"],
    ["近处重复",repetitions(body),"相隔 100 字符以内的相同片段。若无意强调，可试删一处。"],
    ["情绪词",labels,"想让读者自己体会时，试用一个动作代替情绪的名字。"],
    ["连续引语",dialogue,"连续出现至少 4 段引语。若难辨是谁在说话，可穿插动作。"]
  ]
  return {groups:groups.filter(g=>g[1].length),avg:sentences?Math.round(words/sentences):0,ratio:words?Math.round(quoted/words*100):0}
}

function Section({group,body,locate}) {
  const [name,hits,hint]=group
  const [open,setOpen]=useState(true),[index,setIndex]=useState(0)
  const pages=Math.ceil(hits.length/3),page=Math.min(index,pages-1)
  return <section className="rv-group">
    <button type="button" className="rv-head" aria-expanded={open} onClick={()=>setOpen(!open)}>
      {name}<span>{hits.length}</span><ChevronDown size={15}/>
    </button>
    {open&&<>
      <p>{hint}</p>
      {hits.slice(page*3,page*3+3).map(({i,length,detail})=>{
        const before=detail?"":Array.from(body.slice(Math.max(0,i-16),i)).slice(-5).join("")
        const after=detail?"":Array.from(body.slice(i+length,i+length+16)).slice(0,6).join("")
        const fragment=Array.from(body.slice(i,i+Math.min(30,length))).slice(0,detail?8:13).join("")
        return <button type="button" className="rv-hit" key={i} onClick={()=>locate(i,length)} title="在正文中定位">
          <span>{before}<mark>{fragment}{length>fragment.length?"…":""}</mark>{after}</span>
          {detail&&<small>{detail}</small>}
        </button>
      })}
      {pages>1&&<div className="rv-pager">
        <button type="button" disabled={!page} aria-label={name+"上一页"} onClick={()=>setIndex(page-1)}><ChevronLeft size={15}/></button>
        {page+1} / {pages}
        <button type="button" disabled={page===pages-1} aria-label={name+"下一页"} onClick={()=>setIndex(page+1)}><ChevronRight size={15}/></button>
      </div>}
    </>}
  </section>
}

export default function Review({body="",locate}) {
  const {avg,ratio,groups}=useMemo(()=>inspect(body),[body])
  return <div className="rv-panel">
    {!body.trim()?<p>写下正文后，可以在这里回看长句、重复片段、情绪词与引语节奏。</p>:<>
      <div className="rv-metrics" title="按中文句末标点或换行粗略分句，字数不含标点与空格。引语按成对双引号或直角引号估算。">
        <span>平均句长 <b>{avg} 字</b></span><span>引语占比 <b>{ratio}%</b></span>
      </div>
      <p>{groups.length?"点击片段定位。以下提示由本地规则生成，取舍看语境。":"本地规则暂未找到需要提示的片段。"}</p>
      {groups.map(g=><Section key={g[0]} group={g} body={body} locate={locate}/>)}
    </>}
  </div>
}
