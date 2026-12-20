// Synthetic prototype only. Not a Polywizz API adapter or identity verification.
export const cases = Object.freeze([
 {id:'DEMO-101',label:'תיק הדגמה א׳',adults:['A','B'],childCount:2},
 {id:'DEMO-102',label:'תיק הדגמה ב׳',adults:['A'],childCount:0}
]);
export const fixtureRows = Object.freeze([
 {caseId:'DEMO-101',member:'A',company:'חברת דמה א׳',category:'בריאות',policy:'MOCK-01',premiumAgorot:12345,frequency:'monthly',start:'2025-01-01',end:'2027-01-01'},
 {caseId:'DEMO-101',member:'A',company:'חברת דמה ב׳',category:'חיים',policy:'MOCK-02',premiumAgorot:96000,frequency:'annual',start:'2025-07-01',end:null},
 {caseId:'DEMO-101',member:'B',company:'חברת דמה א׳',category:'בריאות',policy:'MOCK-03',premiumAgorot:8410,frequency:'monthly',start:'2026-01-01',end:'2027-01-01'},
 {caseId:'DEMO-101',member:'B',company:'חברת דמה ג׳',category:'רכב',policy:'MOCK-04',premiumAgorot:null,frequency:null,start:null,end:null},
 {caseId:'DEMO-102',member:'A',company:'חברת דמה ד׳',category:'רכב',policy:'MOCK-05',premiumAgorot:120000,frequency:'annual',start:'2026-01-01',end:'2027-01-01'}
]);
// Normalization is intentionally conservative: no O→0 substitution or lost leading-zero guessing.
export function normalizeId(value){return String(value??'').normalize('NFKC').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\s-]/gu,'')}
export function validChecksum(value){const id=normalizeId(value);return /^\d{9}$/.test(id)&&id!=='000000000'&&[...id].reduce((s,n,i)=>{const v=Number(n)*(i%2+1);return s+(v>9?v-9:v)},0)%10===0}
export function isoDate(value){const m=String(value??'').trim().match(/^(\d{2})[./](\d{2})[./](\d{4})$/);if(!m)return null;const [,day,month,year]=m;const s=`${year}-${month}-${day}`;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s?s:null}
// Parse text already returned by OCR; not image recognition. Ambiguous results remain unverified.
export function parseIdentityText(text){const pairs={name:[],id:[],issue:[],birth:[]};const labels={name:/^(?:NAME|שם(?: מלא)?)\s*:\s*(.*)$/i,id:/^(?:ID|מספר זהות|מספר תעודת זהות)\s*:\s*(.*)$/i,issue:/^(?:ISSUED|תאריך הנפקה)\s*:\s*(.*)$/i,birth:/^(?:BIRTH|תאריך לידה)\s*:\s*(.*)$/i};for(const line of String(text??'').normalize('NFKC').split(/\r?\n/)){for(const [key,pattern] of Object.entries(labels)){const m=line.trim().match(pattern);if(m?.[1]?.trim())pairs[key].push(m[1].trim())}}
 const warnings=[];const fields={};for(const [key,values] of Object.entries(pairs)){const unique=[...new Set(values)];if(unique.length!==1){warnings.push(`${key}:${unique.length?'ambiguous':'missing'}`);fields[key]=null;continue}const raw=unique[0];let value=key==='id'?(validChecksum(raw)?normalizeId(raw):null):key==='name'?raw:isoDate(raw);if(!value)warnings.push(`${key}:invalid`);fields[key]=value?{value,source:raw}:null}
 if(fields.issue&&fields.birth&&fields.issue.value<fields.birth.value){warnings.push('issue:before_birth');fields.issue=null}return {fields,warnings,verified:false};}
export function newCase(id){const item=cases.find(c=>c.id===id);if(!item)throw Error('Unknown synthetic case');return {caseId:id,reviewed:false,scenario:'clean',consents:Object.fromEntries(item.adults.map(m=>[m,false])),orders:Object.fromEntries(item.adults.map(m=>[m,{status:'not_requested',attempts:0,ref:null}])),review:null};}
export function selectScenario(state,scenario){if(!['clean','blurred','conflict'].includes(scenario))throw Error('Unknown scenario');if(Object.values(state.orders).some(o=>o.ref))throw Error('Order exists');return {...state,scenario,reviewed:false,consents:Object.fromEntries(Object.keys(state.consents).map(m=>[m,false]))}}
export function confirmReview(state){if(state.scenario!=='clean')throw Error('Resolve unreadable or conflicting fields first');return {...state,reviewed:true}}
export function consent(state,member,value){if(!state.reviewed||!Object.hasOwn(state.consents,member)||state.orders[member].ref)throw Error('Consent unavailable');return {...state,consents:{...state.consents,[member]:value===true}}}
export function request(state,member){const o=state.orders[member];if(!o||!state.reviewed||!state.consents[member])throw Error('Review and consent required');if(o.ref)return state;return {...state,orders:{...state.orders,[member]:{status:'pending',attempts:1,ref:`${state.caseId}-${member}-HAR`}}}}
export function simulate(state,member,status){const o=state.orders[member];if(!o||o.status!=='pending'||!['ready','failed','empty'].includes(status))throw Error('Invalid transition');return {...state,orders:{...state.orders,[member]:{...o,status}}}}
export function retry(state,member){const o=state.orders[member];if(!o||o.status!=='failed'||!state.consents[member])throw Error('No retry available');return {...state,orders:{...state.orders,[member]:{...o,status:'pending',attempts:o.attempts+1}}}}
export function availableRows(state){return fixtureRows.filter(r=>r.caseId===state.caseId&&state.orders[r.member]?.status==='ready')}
export function filterRows(rows,{member='',company='',category=''}={}){return rows.filter(r=>(!member||r.member===member)&&(!company||r.company===company)&&(!category||r.category===category))}
export function summarize(rows){let monthlyAgorot=0,unknown=0;for(const r of rows){if(!Number.isSafeInteger(r.premiumAgorot)||r.premiumAgorot<0||!['monthly','annual'].includes(r.frequency)){unknown++;continue}monthlyAgorot+=r.frequency==='annual'?r.premiumAgorot/12:r.premiumAgorot}return {knownMonthlyAgorot:Math.round(monthlyAgorot),unknown,policyCount:rows.length}}
export function submitReview(state,decision,note){if(!Object.values(state.orders).some(o=>['ready','empty'].includes(o.status)))throw Error('No report available');if(!Object.values(state.orders).every(o=>['ready','empty'].includes(o.status)))throw Error('Reports incomplete');if(!['review','no_further_review','incomplete'].includes(decision)||typeof note!=='string'||!note.trim())throw Error('Human conclusion required');return {...state,review:{decision,note:note.trim(),status:'sent_to_rep_demo'}}}
