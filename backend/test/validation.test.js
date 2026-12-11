import test from 'node:test';
import assert from 'node:assert/strict';
import {validateAnswers} from '../src/utils/validateAnswers.js';
const fields=[{name:'email',label:'Email',type:'email',required:true},{name:'phone',label:'Phone',type:'phone'},{name:'age',label:'Age',type:'number',min:18,max:80},{name:'choices',label:'Choices',type:'checkbox',options:['A','B'],required:true},{name:'date',label:'Date',type:'date'},{name:'name',label:'Name',type:'text',minLength:2}];
const good={email:'a@b.com',phone:'+91 1234567890',age:'20',choices:['A'],date:'2026-12-11',name:'Al'};
test('valid answers are normalized and unknown keys dropped',()=>assert.deepEqual(validateAnswers(fields,{...good,unknown:'x'}),{...good,age:20}));
for(const [key,value] of [['email','bad'],['phone','abc'],['age',17],['choices',[]],['choices',['C']],['date','2026-02-31'],['name','a']])test(`rejects ${key} ${value}`,()=>assert.throws(()=>validateAnswers(fields,{...good,[key]:value})));
