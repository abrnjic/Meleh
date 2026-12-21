import {PRIMARY_SITE_URL,LEGACY_SITE_URL} from '../dist/seo.js';
import {confirmedStayRules,stayRulesRevision} from './stay-rules.js';

const legacy=data=>[LEGACY_SITE_URL,LEGACY_SITE_URL+'/'].includes(data?.seo?.siteUrl);
const migrated=data=>({...data,seo:{...data.seo,siteUrl:PRIMARY_SITE_URL}});

// Apply the domain move and confirmed stay rules once, preserving other edits.
export async function migrateProductionSettings(db,published){
 if(!legacy(published.data)&&published.stayRulesRevision===stayRulesRevision)return published;
 const ref=db.collection('site').doc('public'),draftRef=db.collection('site').doc('cmsDraft');
 return db.runTransaction(async tx=>{
  const [current,draftSnap]=await Promise.all([tx.get(ref),tx.get(draftRef)]);
  if(!current.exists)return published;
  const previous=current.data();if(!legacy(previous.data)&&previous.stayRulesRevision===stayRulesRevision)return previous;
  const rulesPending=previous.stayRulesRevision!==stayRulesRevision;
  const update=data=>{const domain=legacy(data)?migrated(data):data;return rulesPending?confirmedStayRules(domain):domain};
  const data=update(previous.data),changed=JSON.stringify(data)!==JSON.stringify(previous.data);
  const now=new Date().toISOString(),revision=(previous.revision||0)+(changed?1:0);
  const next={...previous,data,revision,stayRulesRevision,...(changed?{updatedAt:now}:{})};
  tx.set(ref,next);
  if(draftSnap.exists){
   const draft=draftSnap.data();
   const data=update(draft.data),draftChanged=JSON.stringify(data)!==JSON.stringify(draft.data);
   if(draftChanged||draft.baseRevision===(previous.revision||0))tx.set(draftRef,{...draft,data,revision:(draft.revision||0)+(draftChanged?1:0),...(draft.baseRevision===(previous.revision||0)?{baseRevision:revision}:{}),...(draftChanged?{updatedAt:now}:{})});
  }
  return next;
 });
}
