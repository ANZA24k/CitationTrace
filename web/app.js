import {createClient} from 'genlayer-js';
import {studionet} from 'genlayer-js/chains';
import {fetchSource,verifyEvents,transactionState,connectProvider,digest} from './core.js';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reader=createClient({chain:studionet});
let config,account,provider,source,current,events=[],pending,busy=false,watching=false,readVersion=0;
let txs=[];try{txs=JSON.parse(localStorage.getItem('citationtrace.transactions')||'[]');if(!Array.isArray(txs))txs=[];}catch{}
const addressUrl=a=>`https://explorer-studio.genlayer.com/address/${a}`;
const txUrl=h=>`https://explorer-studio.genlayer.com/tx/${h}`;
const status=(s,error=false)=>{$('status').textContent=s;$('status').className=error?'error':'';};
const read=async(name,args=[])=>reader.readContract({address:config.contract,functionName:name,args,transactionHashVariant:'latest-final'});
function needContract(){if(!/^0x[0-9a-fA-F]{40}$/.test(config?.contract||''))throw Error('Live contract is not configured. No simulated result is shown.');}
function accountUI(kind){$('account').textContent=`${kind}\n${account}`;$('connect').textContent=provider?'Wallet connected':'Connect wallet';if(!$('reviewer').value)$('reviewer').value=account;}
$('connect').onclick=async()=>{try{provider=window.ethereum?.providers?.find(p=>p.isMetaMask)||window.ethereum;account=await connectProvider(provider);accountUI('Browser wallet');provider.on?.('accountsChanged',()=>{account=null;pending=null;$('confirm-dialog').close();$('account').textContent='Account changed. Reconnect before submitting.';});provider.on?.('chainChanged',()=>{pending=null;$('confirm-dialog').close();status('Network changed. Prepare the transaction again.');});}catch(e){provider=null;status(e.message,true);}};
$('use-studio').onclick=()=>{const a=$('studio-address').value.trim();if(!/^0x[0-9a-fA-F]{40}$/.test(a))return status('Enter the full Studio public address.',true);account=a;provider=null;accountUI('Studio address · signing remains in Studio');status('Studio mode ready. Each action prepares the exact method and arguments for Studio.');};
$('example').onclick=async()=>{try{const ex=await(await fetch('/example.json')).json();for(const k of ['pmid','doi','manuscript','claim'])$(k).value=ex[k];source=null;$('source-preview').textContent='Example input loaded. Fetch the current authoritative record before creating a case.';status('Example input only. No case or verdict has been created.');}catch(e){status(e.message,true);}};
for(const id of ['pmid','doi'])$(id).oninput=()=>{source=null;$('source-preview').textContent='Reference changed. Fetch its source again.';};
async function fetchFor(pmid,doi){status('Fetching the authoritative abstract and notice metadata…');return fetchSource(pmid,doi);}
$('fetch-source').onclick=async()=>{
 $('fetch-source').disabled=true;
 try{const pmid=$('pmid').value.trim(),doi=$('doi').value.trim().toLowerCase();$('doi').value=doi;source=await fetchFor(pmid,doi);const r=source.record;
 $('source-preview').innerHTML=`<b>${esc(r.title)}</b><p>PMID ${esc(pmid)} · DOI ${esc(doi)}<br>Scope: abstract · ${r.notices.length} linked comment/correction records</p><details><summary>Inspect abstract and notices</summary><p>${esc(r.abstract||'No abstract available')}</p><pre>${esc(JSON.stringify(r.notices,null,2))}</pre></details><code>SHA-256 ${source.commitment.sha256}<br>${source.commitment.bytes} canonical bytes</code>`;status('Source fetched. The contract independently fetches it again at review time.');
 }catch(e){source=null;status(`Source fetch failed: ${e.message}`,true);}finally{$('fetch-source').disabled=false;}
};
function prepare(functionName,args,note){
 needContract();if(!account)throw Error('Connect a browser wallet or select your Studio public address first.');
 if(busy)throw Error('A submitted transaction is still being monitored.');
 pending={functionName,args};$('confirm-title').textContent=provider?'Confirm contract call':'Execute with Studio wallet';
 $('confirm-note').textContent=note+(provider?' This sends a public Studionet transaction.':' Signing stays in Studio: select the deployed contract, open this method, paste each argument and execute with Normal (Full Consensus). The website has not submitted a transaction.');
 $('confirm-payload').textContent=JSON.stringify({network:'studionet',contract:config.contract,sender:account,...pending},null,2);
 $('send').textContent=provider?'Send transaction':'Copy Studio call';$('confirm-dialog').showModal();
}
$('cancel').onclick=()=>{pending=null;$('confirm-dialog').close();};
$('confirm-dialog').onclose=()=>{pending=null;};
$('create-form').onsubmit=e=>{e.preventDefault();try{
 const manuscript=$('manuscript').value,claim=$('claim').value,pmid=$('pmid').value.trim(),doi=$('doi').value.trim().toLowerCase(),reviewer=$('reviewer').value.trim();
 if(!manuscript.includes(claim)||!claim.trim())throw Error('The claim must be a verbatim passage from the manuscript.');
 if(new TextEncoder().encode(manuscript).length>6000||new TextEncoder().encode(claim).length>1500)throw Error('Manuscript limit 6 KB; claim limit 1.5 KB.');
 if(!source||source.record.pmid!==pmid||source.record.doi!==doi)throw Error('Fetch the matching authoritative source first.');
 prepare('create_case',[manuscript,claim,pmid,doi,reviewer],'Creates immutable claim text, context, identifiers and reviewer. After finalization, open its case ID, then lock the source.');
 }catch(e){status(e.message,true);}};
async function ensureNetwork(){
 let id=await provider.request({method:'eth_chainId'});
 if(parseInt(id,16)!==61999){try{await provider.request({method:'wallet_switchEthereumChain',params:[{chainId:'0xf22f'}]});}catch(e){if(e.code!==4902)throw e;await provider.request({method:'wallet_addEthereumChain',params:[{chainId:'0xf22f',chainName:'GenLayer Studionet',nativeCurrency:{name:'GEN',symbol:'GEN',decimals:18},rpcUrls:[studionet.rpcUrls.default.http[0]],blockExplorerUrls:['https://explorer-studio.genlayer.com']}]});}id=await provider.request({method:'eth_chainId'});if(parseInt(id,16)!==61999)throw Error('Wallet must use Studionet (61999).');}
}
$('send').onclick=async()=>{
 if(!pending)return;const call=pending;
 if(!provider){try{await navigator.clipboard.writeText($('confirm-payload').textContent);status('Studio call copied. Execute it in Studio, then refresh the finalized case here.');}catch{status('Copy the displayed method and arguments into Studio.');}return;}
 $('send').disabled=true;
 try{await ensureNetwork();const addresses=await provider.request({method:'eth_accounts'});if(addresses[0]?.toLowerCase()!==account.toLowerCase())throw Error('Wallet account changed. Reconnect.');
 const writer=createClient({chain:studionet,account,provider});status('Waiting for wallet approval…');
 const hash=await writer.writeContract({address:config.contract,...call});
 txs.unshift({hash,method:call.functionName,caseId:call.functionName==='create_case'?null:call.args[0],state:'PENDING',createdAt:new Date().toISOString()});txs=txs.slice(0,20);saveTxs();$('confirm-dialog').close();await monitor(txs[0]);
 }catch(e){status(`Transaction not completed: ${e.message||JSON.stringify(e)}`,true);}finally{$('send').disabled=false;}
};
$('track-external').onclick=async()=>{try{
 needContract();const hash=$('external-hash').value.trim();if(!/^0x[0-9a-fA-F]{64}$/.test(hash))throw Error('Enter a full transaction hash.');
 const raw=await reader.getTransaction({hash});if((raw.to_address||raw.to||'').toLowerCase()!==config.contract.toLowerCase())throw Error('Transaction belongs to a different contract.');
 let tx=txs.find(t=>t.hash===hash);if(!tx){tx={hash,method:'Studio transaction',caseId:$('case-id').value.trim()||null,state:'PENDING',createdAt:new Date().toISOString()};txs.unshift(tx);txs=txs.slice(0,20);saveTxs();}await monitor(tx);
 }catch(e){status(e.message,true);}};
function saveTxs(){localStorage.setItem('citationtrace.transactions',JSON.stringify(txs));renderTxs();}
function renderTxs(){
 $('transactions').innerHTML=txs.map((tx,i)=>`<div class="tx"><b>${esc(tx.method)}</b> · ${esc(tx.state)}<br><a href="${txUrl(tx.hash)}" target="_blank" rel="noreferrer">${esc(tx.hash.slice(0,14))}…</a>${tx.error?`<p class="error">${esc(tx.error)}</p>`:''}${!['FINALIZED','CANCELED','CANCELLED','UNDETERMINED'].includes(tx.state)?`<br><button class="secondary" data-watch="${i}">Resume monitoring</button>`:''}</div>`).join('');
 for(const b of $('transactions').querySelectorAll('[data-watch]'))b.onclick=()=>monitor(txs[Number(b.dataset.watch)]);
}
async function monitor(tx){
 if(watching)return status('A transaction is already being monitored.');watching=true;busy=true;
 try{
  for(let i=0;i<90;i++){
   const raw=await reader.getTransaction({hash:tx.hash});const s=transactionState(raw);tx.state=s.state;
   if(s.failed)tx.error='Execution failed or consensus did not complete. No successful review is implied.';
   saveTxs();status(`${tx.method}: ${s.state}${s.failed?' · execution failed':''}`,s.failed);
   if(s.done){if(!s.failed){if(tx.caseId!==null){$('case-id').value=tx.caseId;await loadCase();}else{const count=Number(await read('get_count'));status(`Create finalized. ${count} cases exist. Open the new case ID and verify its owner and claim before locking.`);}}return;}
   await new Promise(r=>setTimeout(r,5000));
  }
  status('Still awaiting finality. The transaction hash is saved; resume monitoring later.');
 }catch(e){status(`Monitoring interrupted: ${e.message}. The hash is saved; resume monitoring before sending again.`,true);}finally{busy=false;watching=false;}
}
async function loadCase(){
 const token=++readVersion;needContract();const id=$('case-id').value.trim();if(!/^[0-9]+$/.test(id))throw Error('Enter a case ID');
 $('load').disabled=true;status('Reading finalized case and append-only history…');
 try{
  const c=JSON.parse(await read('get_case',[id]));const history=[];
  for(let i=0;i<c.events;i++)history.push(JSON.parse(await read('get_event',[id,i])));
  if(token!==readVersion)return;
  if(!verifyEvents(c,history))throw Error('Event or receipt hash verification failed');
  current=c;events=history;renderCase();status(`Case ${id} loaded from finalized state. Event and receipt hashes verified locally.`);
 }finally{$('load').disabled=false;}
}
function renderCase(){
 const c=current,r=c.latest;
 $('case-detail').className='';$('case-detail').innerHTML=`<div class="case-heading"><div><small>CASE ${esc(c.id)} / ABSTRACT SCOPE</small><h3>Citation relationship</h3></div><span class="badge ${esc(r?.outcome||'')}">${esc(r?.outcome||c.state)}</span></div><blockquote class="claim">${esc(c.claim)}</blockquote><p class="meta">PMID ${esc(c.pmid)}<br>DOI ${esc(c.doi)}<br>Owner ${esc(c.owner)}</p>${r?`<div class="finding"><b>${esc(r.outcome)}</b><p>${esc(r.semantic?.reason||r.reason.replaceAll('_',' '))}</p>${r.semantic?.quote?`<blockquote>${esc(r.semantic.quote)}</blockquote>`:''}<p class="meta">Scope: available abstract only · Review ${r.review+1}</p></div>`:'<p class="muted">Awaiting a finalized review.</p>'}<div class="actions">${c.state==='DRAFT'?'<button id="lock" class="dark">Lock current source</button>':''}${c.state==='LOCKED'?'<button id="review" class="dark">Request consensus review</button>':''}${c.state==='REVIEWED'&&c.challenges<2?'<button id="challenge" class="secondary">Challenge verdict</button>':''}${c.state==='CHALLENGED'?'<button id="adjudicate" class="dark">Request adjudication</button>':''}<button id="verify-source" class="secondary">Verify live source hash</button></div><p id="verify-result" class="meta"></p><p class="meta">Claim hash ${esc(c.claim_hash)}<br>Source hash ${esc(c.source?.sha256||'Not yet locked')}<br>Receipt hash ${esc(r?.decision_hash||'Awaiting review')}</p><details><summary>Manuscript context</summary><p>${esc(c.manuscript)}</p></details><details><summary>Linked authority notices (${r?.notices?.length||0})</summary><pre>${esc(JSON.stringify(r?.notices||[],null,2))}</pre><p class="meta">Linked comments are not necessarily corrections. A missing notice is not proof that no correction exists.</p></details><details open><summary>Verified history · ${events.length} events</summary>${events.map(e=>`<div class="history-entry"><b>${esc(e.kind)} ${e.payload.outcome?'· '+esc(e.payload.outcome):''}</b><span class="meta">${esc(e.actor)}<br>${esc(e.hash)}</span>${e.payload.reason?`<p>${esc(e.payload.reason)}</p>`:''}</div>`).join('')}</details><details><summary>Exportable contract record</summary><pre>${esc(JSON.stringify({case:c,events},null,2))}</pre><button id="export" class="secondary">Download receipt JSON</button></details>`;
 const safe=fn=>async()=>{try{await fn();}catch(e){status(e.message,true);}};
 if($('lock'))$('lock').onclick=safe(async()=>{const s=await fetchFor(c.pmid,c.doi);prepare('lock',[c.id,JSON.stringify(s.commitment)],'Locks the current authoritative abstract, identifiers, title, publication types and notice metadata by canonical SHA-256 and byte length.');});
 if($('review'))$('review').onclick=safe(()=>prepare('review',[c.id],'Validators independently retrieve the source and assess the citation relationship. This may end inconclusively.'));
 if($('adjudicate'))$('adjudicate').onclick=safe(()=>prepare('adjudicate',[c.id],'Runs a fresh review of the challenged snapshot and appends a new receipt. Earlier verdicts remain in history.'));
 if($('challenge'))$('challenge').onclick=safe(async()=>{const reason=prompt('Why should this citation verdict be rechecked? (max 1200 UTF-8 bytes)');if(!reason)return;if(new TextEncoder().encode(reason).length>1200)throw Error('Challenge reason exceeds 1200 bytes');const s=await fetchFor(c.pmid,c.doi);prepare('challenge',[c.id,JSON.stringify(s.commitment),reason],'Records your challenge and a fresh source commitment. The immutable claim and previous receipts remain intact.');});
 $('verify-source').onclick=safe(async()=>{const s=await fetchFor(c.pmid,c.doi);$('verify-result').textContent=digest(s.commitment)===digest(c.source)?'Live authoritative record matches the locked SHA-256 and byte length.':'Current source differs from the locked commitment, or no source is locked. A fresh review may be needed.';status('Live source verification complete.');});
 $('export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({network:'studionet',contract:config.contract,case:c,events},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`citationtrace-case-${c.id}.json`;a.click();URL.revokeObjectURL(url);};
}
$('load').onclick=()=>loadCase().catch(e=>status(e.message,true));
$('refresh').onclick=()=>loadCase().catch(e=>status(e.message,true));
try{config=await(await fetch('/deployment.json')).json();renderTxs();if(config.studioAddress)$('studio-address').value=config.studioAddress;if(config.contract){$('contract-link').href=addressUrl(config.contract);status('Connected to the deployed Studionet contract. Open a case or create a review.');if(config.verifiedCase!==undefined){$('case-id').value=config.verifiedCase;await loadCase();}}else{status('Deployment is pending. Source inspection is available; no live verdicts are shown.');$('contract-link').removeAttribute('href');}}catch(e){status(`Live initialization failed: ${e.message}`,true);}
