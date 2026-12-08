import {getStore} from '@netlify/blobs';
const json = (v,status=200) => Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export default async function results(req) {
  const round = new URL(req.url).searchParams.get('tur') || 'final';
  if (!/^[a-zA-Z0-9_-]{1,48}$/.test(round)) return json('Geçersiz tur',400);
  const store = getStore({name:'rahat-cikis-results',consistency:'strong'});
  if (req.method === 'GET') {
    const rows = await store.get(round,{type:'json'}) || [];
    return json(rows.map(({name})=>name));
  }
  if (req.method !== 'POST') return json('Geçersiz yöntem',405);
  const body = await req.json().catch(()=>null);
  if (!body || typeof body.name !== 'string' || !body.name.trim() ||
      !/^[0-9a-f-]{36}$/.test(body.device)) return json('Geçersiz sonuç',400);
  for (let attempt=0; attempt<12; attempt++) {
    const previous = await store.getWithMetadata(round,{type:'json'});
    const rows = previous?.data || [];
    const index = rows.findIndex(row=>row.device===body.device);
    if (index >= 0) return json({rank:index+1});
    rows.push({name:body.name.trim().slice(0,100),device:body.device});
    const condition = previous ? {onlyIfMatch:previous.etag} : {onlyIfNew:true};
    const result = await store.setJSON(round,rows,condition);
    if (result.modified) return json({rank:rows.length});
    await new Promise(resolve=>setTimeout(resolve,10+Math.random()*100));
  }
  return json('Tekrar deneyin',503);
}
