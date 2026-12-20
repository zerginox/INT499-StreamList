import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {auth} from '../server/auth.js';
test('Session requires verified identity and ends on logout', async t=>{
  const handle = auth('test-client',{async verifyIdToken({idToken,audience}){
    if (idToken!=='fixture' || audience!=='test-client') throw Error();
    return {getPayload:()=>({sub:'test',exp:Date.now()/1000+600})};
  }});
  const server = createServer((req,res)=>handle(req,res,()=>res.end('authorized')));
  await new Promise(done=>server.listen(0,'127.0.0.1',done));
  t.after(()=>server.close());
  const origin = 'http://127.0.0.1:'+server.address().port;
  const post = (path,credential,cookie='')=>fetch(origin+'/api/'+path,{method:'POST',headers:{origin,cookie,'content-type':'application/json'},body:JSON.stringify({credential})});
  assert.equal((await post('login','bad')).status,401);
  const response = await post('login','fixture');
  const cookie = response.headers.get('set-cookie').split(';')[0];
  const check = async()=> (await fetch(origin+'/api/movies',{headers:{cookie}})).status;
  assert.equal(await check(),200);
  await post('logout','',cookie);
  assert.equal(await check(),401);
});
