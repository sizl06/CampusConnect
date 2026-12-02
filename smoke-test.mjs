// Usage: node smoke-test.mjs API_URL ML_URL WEB_URL
const [API, ML, WEB] = process.argv.slice(2).map(u => u ? u.replace(/\/+$/, '') : u);
if (!API || !ML || !WEB) { console.log('Usage: node smoke-test.mjs API_URL ML_URL WEB_URL'); process.exit(1); }
const checks=[];
async function check(name,url,options){try{const r=await fetch(url,options);const body=await r.json().catch(()=>({}));checks.push({name,ok:r.ok,status:r.status,body});}catch(e){checks.push({name,ok:false,error:e.message});}}
await check('API healthz',`${API}/healthz`); await check('API database health',`${API}/health`); await check('Events endpoint',`${API}/events`); await check('ML health',`${ML}/health`); await check('Website',WEB);
await check('ML prediction',`${ML}/predict`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cgpa:8.2,internships:2,projects:4,coding_score:75})});
console.table(checks.map(({name,ok,status,error})=>({name,ok,status,error}))); if(checks.some(x=>!x.ok))process.exit(1);
