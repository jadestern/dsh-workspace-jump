import test from 'node:test'
import assert from 'node:assert/strict'
import { history } from './index.js'
const home = '/Users/example'
const missing = () => { throw Object.assign(new Error(),{code:'ENOENT'}) }
test('Homebrew fallback preserves order, Unicode, spaces and unique absolute paths',async()=>{
  const commands=[]
  const result=await history({home,platform:'darwin',binary:'',execute(command,args){
    commands.push(command)
    assert.deepEqual(args,['query','--list'])
    if(command!=='/opt/homebrew/bin/zoxide') missing()
    return {stdout:'/src/한 글\r\nrelative\n/tmp/demo\n/src/한 글\n'}
  }})
  assert.deepEqual(commands,['zoxide',home+'/.local/bin/zoxide','/opt/homebrew/bin/zoxide'])
  assert.deepEqual(result.paths,['/src/한 글','/tmp/demo'])
})
test('explicit executable is one argument and empty history is valid',async()=>{
  const binary='/tools/my zoxide'
  const result=await history({home,binary,execute(command){assert.equal(command,binary);return {stdout:''}}})
  assert.deepEqual(result,{home,paths:[],unavailable:false})
})
test('missing zoxide still allows home expansion',async()=>{
  assert.deepEqual(await history({home,binary:'',execute:missing}),{home,paths:[],unavailable:true})
})
