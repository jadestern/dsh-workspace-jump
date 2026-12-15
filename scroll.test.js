import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'

const source = resolve(process.env.DSH_INSTALL_DIR, '../dsh-client-ui-sidebar/src/client/scroll-handoff.ts')
import { stripTypeScriptTypes } from 'node:module'
const js = stripTypeScriptTypes(readFileSync(source,'utf8'))
const { createScrollHandoff } = await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
// Unit test the installed handler's cancellation policy, not browser physics.
globalThis.WheelEvent = class extends Event {
  static DOM_DELTA_LINE = 1
  static DOM_DELTA_PAGE = 2
  constructor(deltaY) { super('wheel',{cancelable:true,bubbles:true}); Object.assign(this,{deltaY,deltaX:0,deltaMode:0}) }
}
function trial(boundary) {
  const handoff = createScrollHandoff()
  const viewport = Object.assign(new EventTarget(),{scrollHeight:600,clientHeight:600,scrollTop:0})
  const section = {contains:()=>false,scrollTop:0} // picker is in the heading, not the session list
  handoff.useSectionScroller().bindScrollerRef(section)
  handoff.bindViewportRef(viewport)
  const cancelled = [48,32,16,8,4,2,1].filter(delta=>{
    const e = new WheelEvent(delta)
    boundary?.(e)
    if (!e.cancelBubble) viewport.dispatchEvent(e)
    return e.defaultPrevented
  }).length
  handoff.bindViewportRef(null)
  return {cancelled,sidebar:viewport.scrollTop + section.scrollTop}
}
test('sidebar receives unguarded wheel sequence',()=>assert.deepEqual(trial(),{cancelled:7,sidebar:111}))
test('picker leaves native scrolling uncancelled',()=>{
  const code = readFileSync(new URL('./client.js',import.meta.url),'utf8')
  assert.match(code,/el.addEventListener\('wheel', keepWheelLocal, \{ passive: true \}\)/)
  assert.match(code,/el.removeEventListener\('wheel', keepWheelLocal\)/)
  assert.match(code,/const keepWheelLocal = event => event.stopPropagation\(\)/)
  assert.deepEqual(trial(event=>event.stopPropagation()),{cancelled:0,sidebar:0})
})
