// OFFLINE contract exercise based on https://docs.banta.co.il/reference/createLead.md
// No fetch, API key, live names, or real documents. Not wired to the app.
const fixtures={
 'DEMO-101':{first_name:'DEMO',last_name:'ONE',phone:'0000000000',total_income:18000,has_property:true,mortgage_purpose:'refinance'},
 'DEMO-102':{first_name:'DEMO',last_name:'TWO',phone:'0000000000',total_income:12000,has_property:false}
};
export function leadRequest(caseId,{consent=false,operationId}={}){
 if(!consent||!Object.hasOwn(fixtures,caseId)||typeof operationId!=='string'||!/^demo-[a-z0-9-]{1,80}$/.test(operationId))throw Error('Synthetic approved case and stable operation ID required');
 return {method:'POST',path:'/api-service/leads',headers:{'Content-Type':'application/json','Idempotency-Key':operationId},body:{...fixtures[caseId],source:'mesudarim360-demo',dedupe:'flag'}};
}
export function interpretLeadResponse(status,payload={}){
 if(status===200||status===201){if(!payload.id||payload.duplicate_of||status===200||payload.warnings?.length)return {result:'manual_review',ref:payload.id||null};return {result:'created',ref:payload.id}}
 if(status===409&&payload.reason==='idempotency_in_progress'||status===429||status>=500&&status<=599)return {result:'retry_same_key'};
 if(status===422)return {result:'key_conflict_review'};
 return {result:'manual_review'};
}
