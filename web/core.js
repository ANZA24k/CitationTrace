import {sha256} from '@noble/hashes/sha2.js';
export function canonical(v){
 const norm=x=>Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])])):x;
 return JSON.stringify(norm(v)).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
}
export const digest=v=>[...sha256(new TextEncoder().encode(canonical(v)))].map(n=>n.toString(16).padStart(2,'0')).join('');
export const bytes=v=>new TextEncoder().encode(canonical(v)).length;
export function authorityUrl(pmid){if(!/^[1-9][0-9]{0,8}$/.test(pmid))throw Error('Enter a valid PMID');return `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:${pmid}%20AND%20SRC:MED&format=json&resultType=core`;}
export function normalizeSource(raw,pmid,doi){
 if(raw.hitCount!==1||raw.resultList?.result?.length!==1)throw Error('Exactly one publication required');
 const r=raw.resultList.result[0];if(r.id!==pmid||r.pmid!==pmid||r.source!=='MED'||r.doi?.toLowerCase()!==doi)throw Error('PMID and DOI do not match the authority');
 const notices=(r.commentCorrectionList?.commentCorrection||[]).map(c=>Object.fromEntries(['source','id','type','reference'].map(k=>[k,c[k]??'']))).sort((a,b)=>canonical(a)<canonical(b)?-1:canonical(a)>canonical(b)?1:0);
 return {pmid,doi,title:r.title,abstract:r.abstractText||'',isRetracted:r.isRetracted||'',publicationTypes:[...(r.pubTypeList?.pubType||[])].sort(),notices};
}
export async function fetchSource(pmid,doi){
 const r=await fetch(authorityUrl(pmid),{redirect:'error',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error(`Authority HTTP ${r.status}`);
 const raw=await r.text();if(new TextEncoder().encode(raw).length>48000)throw Error('Authority response exceeds 48 KB');
 const record=normalizeSource(JSON.parse(raw),pmid,doi);if(bytes(record)>32000)throw Error('Normalized record exceeds 32 KB');
 return {record,commitment:{sha256:digest(record),bytes:bytes(record)}};
}
export function transactionState(tx){
 const state=String(tx.statusName||tx.status||'PENDING').toUpperCase();
 const r=tx.consensus_data?.leader_receipt;const receipts=Array.isArray(r)?r:r?[r]:[];
 const results=[tx.txExecutionResultName,tx.receipt?.execution_result,...receipts.filter(r=>!r.mode||r.mode==='leader').map(r=>r.execution_result)].filter(Boolean);
 const failed=['CANCELED','CANCELLED','UNDETERMINED'].includes(state)||results.some(r=>!['SUCCESS','FINISHED_WITH_RETURN'].includes(r));
 return {state,failed,done:state==='FINALIZED'||['CANCELED','CANCELLED','UNDETERMINED'].includes(state)};
}
export function verifyEvents(c,events){
 if(events.length!==c.events)return false;
 let previous='';
 for(let i=0;i<events.length;i++){
  const {hash,...e}=events[i];if(e.case_id!==c.id||e.sequence!==i||e.previous!==previous||digest(e)!==hash)return false;
  if(['REVIEWED','ADJUDICATED'].includes(e.kind)){const {decision_hash,...r}=e.payload;if(digest(r)!==decision_hash)return false;}
  previous=hash;
 }
 return previous===c.head;
}
export async function connectProvider(provider){if(!provider?.request)throw Error('No browser wallet detected. Use Studio wallet mode below.');const accounts=await provider.request({method:'eth_requestAccounts'});if(!/^0x[0-9a-fA-F]{40}$/.test(accounts?.[0]))throw Error('Wallet returned no valid address');return accounts[0];}
