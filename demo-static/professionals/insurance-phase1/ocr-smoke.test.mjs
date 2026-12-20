import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseIdentityText} from './model.mjs';
test('local Tesseract synthetic text blocks, parser fails closed',()=>{
 const out=execFileSync('python',[fileURLToPath(new URL('./ocr_fixture.py',import.meta.url))],{encoding:'utf8'});
 const chunks=Object.fromEntries(out.split(/^\[([^\]]+)\]\s*$/m).slice(1).reduce((a,v,i,all)=>i%2===0?[...a,[v,all[i+1]]]:a,[]));
 assert.deepEqual(Object.keys(chunks),['clear','rotated_7deg','blurred','cropped','conflicting']);
 const clear=parseIdentityText(chunks.clear);
 assert.equal(clear.fields.issue?.value,'2024-01-01');assert.equal(clear.fields.birth?.value,'1990-01-01');
 assert.equal(clear.fields.id,null);assert.ok(clear.warnings.includes('id:invalid'));
 for(const [name,txt] of Object.entries(chunks)){const result=parseIdentityText(txt);assert.equal(result.verified,false,name);assert.equal(result.fields.id,null,name);assert.ok(result.warnings.length,name);}
 assert.ok(parseIdentityText(chunks.conflicting).warnings.includes('id:ambiguous'));
});
