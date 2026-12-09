import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('one RTL document and valid inline script',()=>{assert.equal((html.match(/^<!doctype html>/gmi)||[]).length,1);assert.match(html,/<html lang="ar" dir="rtl">/);assert.equal((html.match(/^<\/html>/gm)||[]).length,1);const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];assert.equal(scripts.length,1);new vm.Script(scripts[0][1]);});
test('Google sheet URL allowlist',()=>{const a=html.indexOf('function validSheetUrl('),b=html.indexOf('function fetchSheet(',a);assert.ok(a>=0&&b>a);const c=vm.createContext({URL});vm.runInContext(html.slice(a,b),c);assert.equal(c.validSheetUrl('https://script.google.com/macros/s/test_ID/exec'),'https://script.google.com/macros/s/test_ID/exec');for(const u of ['javascript:alert(1)','https://evil.example/macros/s/test/exec','https://script.google.com.evil.example/macros/s/test/exec','https://script.google.com/macros/s/test/dev','https://script.google.com/macros/s/test/exec?callback=x'])assert.equal(c.validSheetUrl(u),'');});
test('browser export fallback',async()=>{const a=html.indexOf('async function saveExport('),b=html.indexOf('async function sendPDF(',a);const calls=[];const c=vm.createContext({downloadBlob:(...args)=>calls.push(args)});vm.runInContext(html.slice(a,b),c);await c.saveExport('test.pdf','payload','application/pdf');assert.deepEqual(calls,[['payload','test.pdf','application/pdf']]);});
