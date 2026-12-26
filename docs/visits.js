// The public website only. The tracker never reads search boxes, the URL query or Firebase accounts.
(() => {
  if (window.top !== window || location.origin !== 'https://hranky-kuty.com.ua') return
  const pages = {
    '/': 'Головна',
    '/map/': '3D-реконструкція',
    '/maps/': 'Карти',
    '/people/': 'Люди',
    '/dialect/': 'Говірка',
    '/udpipe/': 'Перекладач',
    '/places/': 'Місця і назви',
    '/places/hranky-kuty/': 'Як Гранки й Кути стали Гранками-Кутами'
  }
  const path = location.pathname.replace(/index\.html$/, '')
  if (!Object.hasOwn(pages, path)) return
  const key = 'hranky.statistics.v1'
  let decision
  try { decision = localStorage.getItem(key) } catch { return }
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;z-index:2147483646;inset:auto 0 0;pointer-events:none'
  const root = host.attachShadow({mode:'open'})
  root.innerHTML = `
    <style>
      :host{font:14px/1.45 system-ui;color:#173e36;text-align:left}
      [hidden]{display:none!important}
      section,button{pointer-events:auto}
      section{max-width:440px;margin:12px auto calc(12px + env(safe-area-inset-bottom));width:calc(100% - 24px);box-sizing:border-box;padding:15px;background:#fffdf6;border:1px solid #ccbfa8;border-radius:14px;box-shadow:0 3px 24px #173e3633}
      p{margin:5px 0 12px}
      header{font-size:16px;font-weight:650}
      a{color:#834322}
      div{display:flex;gap:9px}
      button{font:600 14px system-ui;flex:1;padding:8px;min-height:44px;color:inherit;border:1px solid #b2baaf;border-radius:9px;background:transparent;cursor:pointer}
      button:hover,button[aria-pressed=true]{background:#eee9d8}
      #settings{display:block;margin:0 10px calc(6px + env(safe-area-inset-bottom)) auto;color:#fff9e8;font:13px system-ui;text-decoration:underline;text-underline-offset:3px;border:none;background:#214e43e6;min-height:36px;padding:6px 10px}
    </style>
    <button id="settings" hidden>Налаштування статистики</button>
    <section hidden aria-labelledby="heading">
      <header id="heading">Дозволити статистику відвідувань?</header>
      <p>За допомогою cookie Google Analytics покаже автору, які сторінки й коли відкривав цей браузер. Вибір можна змінити внизу головної. <a href="https://policies.google.com/technologies/partner-sites?hl=uk" target="_blank" rel="noopener noreferrer">Докладніше ↗</a></p>
      <div><button id="no">Відмовитися</button><button id="yes">Дозволити</button></div>
    </section>`
  document.body.append(host)
  const get = selector => root.querySelector(selector)
  let frame
  function update(open = !decision) {
    get('section').hidden = !open
    get('#settings').hidden = open || path !== '/'
    for (const value of ['yes','no']) get('#'+value).setAttribute('aria-pressed', String(value === decision))
    if (decision !== 'yes') {
      frame?.remove()
      frame = null
      return
    }
    if (frame || document.visibilityState !== 'visible') return
    // Isolate enhanced measurement from dictionary forms, translator text and page history.
    frame = document.createElement('iframe')
    frame.hidden = true
    frame.referrerPolicy = 'no-referrer'
    frame.src = '/visit.html'
    frame.onload = () => {
      if (frame && decision === 'yes') frame.contentWindow.recordPage?.(path, pages[path])
    }
    document.body.append(frame)
  }
  function choose(value) {
    try { localStorage.setItem(key, value) } catch { value = 'no' }
    decision = value
    update()
    if (value === 'no') {
      for (const name of ['_ga','_ga_KDDJZTD54C']) {
        for (const domain of ['', '; Domain=hranky-kuty.com.ua']) document.cookie = name+'=; Max-Age=0; Path=/'+domain
      }
    }
    if (path === '/') get('#settings').focus({preventScroll:true})
  }
  get('#yes').onclick = () => choose('yes')
  get('#no').onclick = () => choose('no')
  get('#settings').onclick = () => { update(true); get('#no').focus({preventScroll:true}) }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) { decision = event.newValue; update() }
  })
  document.addEventListener('visibilitychange', () => { if (!frame && decision === 'yes') update() })
  window.addEventListener('pagehide', () => { frame?.remove(); frame = null })
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return
    try { decision = localStorage.getItem(key) } catch { decision = 'no' }
    update()
  })
  update()
})()
