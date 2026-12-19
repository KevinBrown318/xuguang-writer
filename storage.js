// Keep independent copies of a downloaded HTML file in separate workspaces.
const key = 'xuguang:workspace:' + location.pathname
const primary = key + ':primary'
const conflict = '此作品库已在其他标签页更改。已停止覆盖，请先导出当前备份，再刷新页面。'
const unreadable = '无法读取本地作品库。请保留浏览器数据，关闭其他标签页后重试。'
const unavailable = '本地保存失败，请先导出备份，再检查浏览器存储权限和剩余空间。'

function checkRecord(row) {
  if (row === undefined) return null
  if (!row || typeof row.revision !== 'string' || !row.data || typeof row.data !== 'object') {
    throw new Error(unreadable)
  }
  return row
}

function connect() {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open(key,1)
    request.onupgradeneeded = ()=>request.result.createObjectStore('books')
    request.onerror = ()=>reject(request.error)
    request.onsuccess = ()=>resolve(request.result)
  })
}

// The read, revision check and write share one readwrite transaction. IndexedDB
// serializes overlapping transactions on this object store across all tabs.
function transaction(db,expected,next) {
  return new Promise((resolve,reject)=>{
    const tx = db.transaction('books',next?'readwrite':'readonly')
    const store = tx.objectStore('books')
    const request = store.get('current')
    let problem
    request.onsuccess = ()=>{
      if (!next) return
      if (request.result?.revision !== expected) {
        problem = new Error(conflict)
        tx.abort()
        return
      }
      try { store.put(next,'current') }
      catch (error) { problem=error; tx.abort() }
    }
    tx.oncomplete = ()=>resolve(request.result)
    tx.onabort = ()=>reject(problem || tx.error)
  })
}

function readLocal() {
  // A transient failure to open a previously used database must not start a
  // fresh fallback workspace that would mask the original writing.
  if (localStorage.getItem(primary)) throw new Error(unreadable)
  const str = localStorage.getItem(key)
  return str === null ? null : checkRecord(JSON.parse(str))
}

export async function openStore() {
  let db, row
  try {
    // An existing fallback copy must still be used when IndexedDB is restored.
    let local
    try { if (!localStorage.getItem(primary)) local = readLocal() }
    catch (error) { if (error.name !== 'SecurityError') throw error }
    if (local) row = local
    else {
      try { db=await connect() }
      catch (error) {
        if (error.name==='VersionError') throw error
      }
      row = db ? checkRecord(await transaction(db)) : readLocal()
      if (db) {
        try { localStorage.setItem(primary,'indexedDB') }
        catch { /* IndexedDB can still work if web storage is disabled or full. */ }
      }
    }
  } catch {
    db?.close()
    throw new Error(unreadable)
  }
  const mode = db ? 'indexedDB' : 'localStorage'
  let revision = row?.revision
  let pending = Promise.resolve()
  let closed = false
  let stale = false
  if (db) db.onversionchange = ()=>{ stale=true; db.close() }

  async function commit(data) {
    if (stale) throw new Error(conflict)
    const next = {revision:crypto.randomUUID?.() || Date.now()+'-'+Math.random(),data}
    try {
      if (db) await transaction(db,revision,next)
      else {
        if (!navigator.locks) throw new Error(unavailable)
        await navigator.locks.request(key,async()=>{
          if (readLocal()?.revision !== revision) throw new Error(conflict)
          localStorage.setItem(key,JSON.stringify(next))
        })
      }
      revision = next.revision
    } catch (error) {
      if (error?.message===conflict) stale=true
      throw new Error(stale ? conflict : unavailable)
    }
  }

  return {
    mode, data:row?.data ?? null,
    save(nextData) {
      if (closed) return Promise.reject(new Error('作品库已关闭，请导出备份后刷新页面。'))
      const result = pending.then(()=>commit(nextData))
      pending = result.catch(()=>{})
      return result
    },
    close() {
      closed=true
      return pending.then(()=>db?.close())
    }
  }
}
