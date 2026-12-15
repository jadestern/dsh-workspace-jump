window.__ModuleLoader__.load({ id: 'dsh-workspace-jump', factory(require) {
  const { createElement: h, useState, useEffect, useRef, useLayoutEffect } = require('react')
  const ns = 'workspace-jump'
  const words = {
    zh: { here:'打开当前文件夹', enter:'选择列表项以浏览子文件夹', title:'添加工作区', search:'搜索文件夹或输入 /路径、~/路径', loading:'正在加载…', empty:'没有匹配项。请输入绝对路径或浏览文件夹。', error:'无法读取历史记录。请输入绝对路径或浏览文件夹。', browse:'浏览文件夹', cancel:'取消', open:'打开', back:'上级目录', failed:'无法浏览该文件夹。', newFolder:'新建文件夹', create:'创建', name:'文件夹名称', createFailed:'无法创建文件夹。' },
    en: { here:'Open current folder', enter:'Select a row to browse inside', title:'Add workspace', search:'Search folders or enter /path or ~/path', loading:'Loading…', empty:'No matches. Enter an absolute path or browse.', error:'History unavailable. Enter an absolute path or browse.', browse:'Browse', cancel:'Cancel', open:'Open', back:'Up', failed:'Cannot browse this folder.', newFolder:'New folder', create:'Create', name:'Folder name', createFailed:'Could not create folder.' },
    ko: { here:'현재 폴더 열기', enter:'목록에서 선택하면 하위 폴더로 이동합니다', title:'작업공간 추가', search:'폴더 검색 또는 /경로, ~/경로 입력', loading:'불러오는 중…', empty:'결과가 없습니다. 절대 경로를 입력하거나 폴더를 탐색하세요.', error:'기록을 불러올 수 없습니다. 절대 경로를 입력하거나 폴더를 탐색하세요.', browse:'폴더 탐색', cancel:'취소', open:'열기', back:'상위 폴더', failed:'폴더를 탐색할 수 없습니다.', newFolder:'새 폴더', create:'만들기', name:'폴더 이름', createFailed:'폴더를 만들 수 없습니다.' }
  }
  const css = `
  dialog.wj-picker {
    --accent:var(--dsw-alias-border-selected,var(--dsw-alias-brand-primary));
    --secondary:var(--dsw-alias-label-secondary);
    --edge:20px;
    box-sizing:border-box;margin:auto;width:min(560px,calc(100vw - 24px));max-height:90dvh;
    padding:0;overflow:auto;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-card-fill));
    color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);
    border-radius:16px;font:inherit;font-size:14px;line-height:20px;
    box-shadow:0 16px 50px var(--dsw-alias-bg-mask-2)
  }
  dialog.wj-picker{margin-block-start:max(5dvh,calc((100dvh - min(350px,44dvh) - 188px) / 2))}
  .wj-picker::backdrop{background:var(--dsw-alias-bg-mask-1)}
  .wj-picker :is(header,footer,form){display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:12px var(--edge)}
  .wj-picker header{justify-content:space-between;padding-block:14px 10px}
  .wj-picker header strong{font-size:16px;font-weight:600}
  .wj-picker :is(input,button){box-sizing:border-box;font:inherit;color:inherit;background:transparent;border:0;border-radius:8px}
  .wj-picker button{padding:6px 12px;cursor:pointer;font-weight:500}
  .wj-picker header button{margin-right:-8px;padding-inline:8px;color:var(--secondary)}
  .wj-picker button:hover:enabled{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
  .wj-picker button:disabled{opacity:.5;cursor:default}
  .wj-picker button:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
  .wj-picker input{display:block;min-width:0;flex:1;padding:9px 12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);caret-color:var(--accent)}
  .wj-picker>input{margin-inline:var(--edge);width:calc(100% - 2 * var(--edge))}
  .wj-picker input::placeholder{color:var(--secondary);opacity:1}
  .wj-picker input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 14%,transparent)}
  .wj-picker p,.wj-picker>small:not(:empty){display:block;margin:10px var(--edge);overflow-wrap:anywhere}
  .wj-picker small{font-size:12px;line-height:16px;color:var(--secondary);font-weight:400}
  .wj-picker .results{max-height:min(350px,44dvh);margin:12px calc(var(--edge) - 8px);overflow-y:auto}
  .wj-picker .results button{display:flex;flex-direction:column;align-items:stretch;gap:2px;width:100%;text-align:left;padding:6px 8px;overflow-wrap:anywhere}
  .wj-picker .results strong{font-weight:500}
  .wj-picker .results button[data-active=true]{background:color-mix(in srgb,var(--accent) 13%,transparent)}
  .wj-picker .results [data-active=true] strong{color:var(--accent)}
  .wj-picker .results small{color:color-mix(in srgb,var(--secondary) 78%,currentColor)}
  .wj-picker footer{border-top:1px solid var(--dsw-alias-border-l1);justify-content:flex-end}
  .wj-picker footer small{margin-right:auto;font-variant-numeric:tabular-nums}
  .wj-picker footer button:last-child{padding-inline:18px;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-on-color);font-weight:600}
  .wj-picker footer button:last-child:hover:enabled{background:var(--dsw-alias-button-primary-hover);color:var(--dsw-alias-label-on-color)}
  .wj-picker footer button:last-child:focus-visible{outline-offset:2px}
  @media(max-width:480px){dialog.wj-picker{--edge:14px}.wj-picker input{font-size:16px}.wj-picker footer{gap:4px}.wj-picker footer button{padding-inline:8px}}
  `

  function suggestions(result, sessions) {
    if (result.paths.length) return {...result, source:'zoxide'}
    const paths = Object.values(sessions).filter(row => row?.cwd?.startsWith('/'))
      .sort((a,b) => (Number(b.updatedAt)||0) - (Number(a.updatedAt)||0)).map(row => row.cwd)
    return {...result, paths:[...new Set(paths)], source:'DSH', unavailable:false}
  }

  function parentLabel(path,home) {
    const clean = path.replace(/\/+$/, '')
    const parent = clean.slice(0,clean.lastIndexOf('/')) || '/'
    return home && (parent===home || parent.startsWith(home+'/')) ? '~'+parent.slice(home.length) : parent
  }

  function outside(event) {
    if (event.target !== event.currentTarget) return false
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
    return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom
  }

  function Picker({ t, load, ui, onPicked, onCancel, busy, afterPick }) {
    const search = useRef(null), backdrop = useRef(null)
    const modal = useRef(null), current = useRef(null), locked = useRef(false), alive = useRef(false)
    const [data,setData] = useState(null), [query,setQuery] = useState(''), [index,setIndex] = useState(0)
    const [folder,setFolder] = useState(null), [pending,setPending] = useState(false), [error,setError] = useState(''), [name,setName] = useState(null)
    useLayoutEffect(() => {
      const el = modal.current
      alive.current = true
      el.showModal()
      // The sidebar's native bubbling listener otherwise cancels wheel momentum.
      const keepWheelLocal = event => event.stopPropagation()
      el.addEventListener('wheel', keepWheelLocal, { passive: true })
      return () => {
        alive.current = false
        el.removeEventListener('wheel', keepWheelLocal)
        el.close()
        if (locked.current) afterPick(locked.current)
      }
    }, [])
    useEffect(() => {
      let active = true
      load().then(value => { if (active) setData(value) }, () => { if (active) setData({ unavailable:true, paths:[] }) })
      return () => { active = false }
    }, [])
    const disabled = busy || pending
    useLayoutEffect(() => {
      if (!disabled && !locked.current && name === null) search.current?.focus({preventScroll:true})
    }, [folder, disabled, name === null])
    const raw = query.startsWith('/') ? query : data?.home && (query === '~' || query.startsWith('~/')) ? data.home + query.slice(1) : null
    const terms = query.toLowerCase().trim().split(/\s+/)
    const rows = (folder ? folder.entries.map(e => e.path) : data?.paths || []).filter(path => {
      const text = (folder ? path.slice(path.lastIndexOf('/')+1) : path).toLowerCase()
      return terms.every(term => text.includes(term))
    })
    if (raw) rows.unshift(...(rows.includes(raw) ? rows.splice(rows.indexOf(raw),1) : [raw]))
    useLayoutEffect(() => { current.current?.scrollIntoView({block:'nearest'}) }, [index, query, folder, data])
    function pick(path) {
      if (!path || busy || locked.current || !alive.current) return
      locked.current = path; onPicked(path)
    }
    function reset() { setQuery(''); setIndex(0); setError(''); setName(null) }
    async function browse(path, create = false) {
      if (disabled) return
      setPending(true); setError('')
      try {
        if (create) path = await ui.createDirectory(folder.path,name)
        const listing = await ui.listDirectory(path)
        if (alive.current) { reset(); setFolder(listing) }
      } catch {
        if (create) setError('createFailed')
        else if (path === undefined && alive.current) {
          try { pick(await ui.pickDirectory()) } catch { setError('failed') }
        } else setError('failed')
      } finally { setPending(false) }
    }
    const activate = path => folder && !raw ? browse(path) : pick(path)
    const button = (label, onClick, props) => h('button',{type:'button',disabled,onClick,...props},label)
    const target = (folder && !raw) ? folder.path : rows[index]
    return h('dialog',{className:'wj-picker',ref:modal,'aria-label':t('title'),
      onCancel:e=>{ e.preventDefault(); if (!busy && !locked.current) onCancel() },
      onPointerDown:e=>{ backdrop.current = e.button === 0 && outside(e) ? e.pointerId : null },
      onPointerCancel:()=>{ backdrop.current = null },
      onPointerUp:e=>{
        const dismiss = backdrop.current === e.pointerId && outside(e)
        backdrop.current = null
        if (dismiss && !busy && !locked.current) onCancel()
      }},
      h('style',null,css),
      h('header',null,h('strong',null,t('title')),folder ? button('Workspace Jump',()=>{reset();setFolder(null)}) : button(t('browse'),()=>browse())),
      folder && h('p',null,button('↑ '+t('back'),()=>browse(folder.crumbs.at(-2)?.path),{disabled:disabled || folder.crumbs.length<2}),' ',folder.path),
      h('input',{ref:search,value:query,disabled,placeholder:t('search'),'aria-label':t('search'),autoComplete:'off',spellCheck:false,
        onChange:e=>{setQuery(e.target.value);setIndex(0);setError('')},onKeyDown:e=>{
          if (e.nativeEvent.isComposing || disabled) return
          if (e.key==='Enter') { e.preventDefault(); if (rows[index]) activate(rows[index]); else if (folder && !query) pick(folder.path) }
          if (rows.length && ['ArrowUp','ArrowDown'].includes(e.key)) {e.preventDefault();setIndex((index+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length)}
        }}),
      h('small',{role:'status'},error ? t(error) : pending || (!data && !folder) ? t('loading') : !folder && data?.unavailable ? t('error') : !folder && !rows.length ? t('empty') : folder ? t('enter') : null),
      h('div',{className:'results'},rows.map((path,i)=>button([h('strong',{key:'name'},path.split('/').filter(Boolean).at(-1)||'/'),h('small',{key:'path'},parentLabel(path,data?.home))],()=>activate(path),{key:path,title:path,'aria-label':path,ref:i===index?current:null,'data-active':i===index,tabIndex:i===index?0:-1}))),
      name!==null && h('form',{onSubmit:e=>{e.preventDefault();if(name.trim())browse(null,true)}},h('input',{autoFocus:true,value:name,placeholder:t('name'),'aria-label':t('name'),disabled,onChange:e=>setName(e.target.value)}),h('button',{disabled:disabled||!name.trim()},t('create')),button(t('cancel'),()=>setName(null))),
      h('footer',null,!folder && data && !data.unavailable && h('small',{role:'status'},`${data.source} (${rows.length})`),folder && name===null && button(t('newFolder'),()=>setName('')),button(t('cancel'),onCancel,{disabled:busy}),button(t(folder && !raw ? 'here':'open'),()=>pick(target),{disabled:disabled||!target})))
  }
  function Flow(props) { return props.open ? h(Picker,props) : null }
  return { inject:['slots','locale','connection','uiWorkspace','sessions','conversation'], apply(ctx) {
    for (const [lang,dict] of Object.entries(words)) ctx.effect(()=>ctx.locale.register(ns,lang,dict))
    // Workspace adoption and main-view navigation are asynchronous. Only focus
    // a mounted composer for the selected directory, never an unrelated session.
    let stop = () => {}
    ctx.effect(() => () => stop())
    function afterPick(path) {
      stop()
      const {sessions, conversation} = ctx
      if (!sessions || !conversation) return
      const target = path.replace(/\/+$/, '') || '/'
      let frame, timer, retry, unsubscribe, stopped = false, attempts = 0
      const cancel = () => {
        if (stopped) return
        stopped = true; unsubscribe?.()
        cancelAnimationFrame(frame); clearTimeout(timer); clearTimeout(retry)
        document.removeEventListener('pointerdown',cancel,true)
        document.removeEventListener('keydown',cancel,true)
      }
      stop = cancel
      document.addEventListener('pointerdown',cancel,true)
      document.addEventListener('keydown',cancel,true)
      timer = setTimeout(cancel, 5000)
      function schedule() {
        clearTimeout(retry)
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => {
            if (stopped || document.querySelector(':modal')) return cancel()
            const active = Object.values(sessions.list.getSnapshot().byId).find(row => row.retainedBy.mainView && row.cwd === target)
            const scope = active && sessions.scope(active.id)
            if (!scope) return
            const before = document.activeElement
            conversation.input.for(scope).focus()
            if (document.activeElement !== before || before?.isContentEditable || ++attempts >= 6) return cancel()
            retry = setTimeout(schedule, 80)
          })
        })
      }
      unsubscribe = sessions.list.subscribe(schedule)
      schedule()
    }
    const inject = () => ({ afterPick, t:ctx.locale.bind(ns), ui:ctx.uiWorkspace, load:async()=>{
      const result = await ctx.connection.rpc.call('/api','workspaceJump/list',{args:{}})
      if (!result.ok) throw new Error('History unavailable')
      return suggestions(result.value, ctx.sessions.list.getSnapshot().byId)
    } })
    for (const prefix of ['sidebar.workspaces','conversation.hero.workspace','workspace.picker']) {
      const name = prefix+'.directoryFlow'
      ctx.slots.inject(name,()=>ctx.slots.register({name,priority:-100,inject},Flow))
    }
  } }
} })
