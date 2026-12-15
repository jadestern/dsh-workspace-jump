import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import * as bundle from './index.js'
test('owner can list absolute paths, guest cannot', async()=>{
 const require = createRequire(process.env.DSH_INSTALL_DIR+'/package.json')
 const load = name=>import(require.resolve('@deepseek-ai/'+name))
 const {Context}=await load('cordis')
 const ctx=new Context()
 try {
  ctx.provide('remoteAccess',{decide:()=>({kind:'allow'})})
  await ctx.plugin((await load('dsh-typert-registry')).default).await()
  await ctx.plugin((await load('dsh-api-gateway')).TypertGatewayService,{}).await()
  await ctx.plugin(bundle).await()
  const call=kind=>ctx.typertGateway.invoke({namespace:'workspaceJump',method:'list',args:{},peer:{id:'test',ctx,principal:{kind},signal:new AbortController().signal,interactions:'none'}})
  await assert.rejects(call('guest'))
  const data=await call('owner')
  assert.equal(typeof data.unavailable,'boolean')
  assert.ok(data.paths.every(p=>p.startsWith('/')))
  console.log(data.paths.length,'directories')
 } finally {await ctx.fiber.dispose()}
})
