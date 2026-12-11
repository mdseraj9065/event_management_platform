export function validateAnswers(fields,answers){
 const clean={};if(!answers||typeof answers!=='object'||Array.isArray(answers))throw new Error('Invalid answers');
 for(const f of fields){let v=Object.hasOwn(answers,f.name)?answers[f.name]:undefined;
 const empty=v==null||v===''||(typeof v==='string'&&!v.trim())||(Array.isArray(v)&&!v.length);
 const fail=()=>{throw new Error(`Invalid or missing ${f.label}`)};
 if(empty){if(f.required)fail();continue;}
 if(f.type==='checkbox'){if(!Array.isArray(v)||new Set(v).size!==v.length||v.some(x=>!f.options.includes(x)))fail();}
 else if(f.type==='number'){if(!['string','number'].includes(typeof v)||!Number.isFinite(Number(v)))fail();v=Number(v);if((f.min!=null&&v<f.min)||(f.max!=null&&v>f.max))fail();}
 else {if(typeof v!=='string'||v.length>10000)fail();v=v.trim();if((f.minLength!=null&&v.length<f.minLength)||(f.maxLength!=null&&v.length>f.maxLength))fail();
 if(f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))fail();
 if(f.type==='phone'&&(!/^\+?[\d ()-]+$/.test(v)||v.replace(/\D/g,'').length<7||v.replace(/\D/g,'').length>15))fail();
 if(['radio','select'].includes(f.type)&&!f.options.includes(v))fail();
 if(f.type==='date'&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v))fail();}
 clean[f.name]=v;
 }return clean;
}
