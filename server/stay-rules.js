export const stayRulesRevision='confirmed-stay-rules-2026-12-21';
const units=new Set(['a-3','a-4','a-9','a-13','a-8','a-12']);
const extraBeds=new Set(['a-4','a-9','a-13']);
const corrections={hr:['4 osnovna ležaja','2 osnovna ležaja i 2 dodatna ležaja'],en:['4 standard beds','2 standard beds plus 2 extra beds'],de:['4 reguläre Schlafplätze','2 reguläre Schlafplätze sowie 2 Zusatzbetten'],cs:['4 základní lůžka','2 základní lůžka a 2 přistýlky']};

export function confirmedStayRules(data){
 return {...data,apartments:data.apartments.map(a=>{
  if(!units.has(a.slug))return a;
  const next={...a,minNights:7,seasons:(a.seasons||[]).map(s=>({...s,minNights:7}))};
  if(extraBeds.has(a.slug)){
   next.guests='2 + 2';
   next.description=Object.fromEntries(Object.entries(a.description||{}).map(([lang,value])=>[lang,corrections[lang]&&typeof value==='string'?value.replace(...corrections[lang]):value]));
  }
  return next;
 })};
}
