const MODEL='deepseek-flash';
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
function allowed(email,env=process.env){const list=(env.AGRI_AI_ALLOWED_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);return !list.length||list.includes(String(email||'').toLowerCase())}
function createRequest(body){
 const lang=body?.locale==='en'?'English':'Vietnamese';
 const sys='You are Agri-Book, an agricultural assistant. Respond in '+lang+'. Focus on agriculture. Do not invent farm records, sensor readings, or lab results. Distinguish observations from hypotheses. Give practical, low-risk checks and recommend agronomist confirmation for disease or chemical treatment. Never claim diagnostic certainty or prescribe pesticides from one photo. Use concise Markdown headings, bold and short bullet lists. For chat, answer directly in at most 220 words unless the user explicitly requests detail. No repeated introduction or conclusion.';
 if(body?.mode==='chat'){
  if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>12)return null;
  const messages=body.messages.map(m=>({role:m?.role,content:text(m?.content,2500)}));
  if(messages.some(m=>!['user','assistant'].includes(m.role)||!m.content)||messages.at(-1).role!=='user')return null;
  return [{role:'system',content:sys},...messages]
 }
 if(body?.mode==='diagnosis'){
  const image=body.image;
  if(typeof image!=='string'||image.length>2800000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))return null;
  const raw=Buffer.from(image.slice(image.indexOf(',')+1),'base64');
  if(raw.length<12||raw.length>2100000)return null;
  const jpeg=raw[0]===255&&raw[1]===216&&raw[2]===255,png=raw.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),webp=raw.toString('ascii',0,4)==='RIFF'&&raw.toString('ascii',8,12)==='WEBP';
  if(!(image.startsWith('data:image/jpeg;')&&jpeg||image.startsWith('data:image/png;')&&png||image.startsWith('data:image/webp;')&&webp))return null;
  return [{role:'system',content:sys+' Analyze the actual image if visible. Limit the entire answer to 150–220 words maximum. Use exactly three short Markdown sections: Observations (2–3 bullets), Possible causes (at most 3 ranked possibilities with uncertainty), and Next steps (at most 3 practical bullets). Do not repeat the input, add long explanations, or recommend chemical doses. If the image is unclear say so. Do not label a disease as confirmed.'},{role:'user',content:[{type:'text',text:'Crop: '+text(body.crop,100)+'\nObserved symptom: '+text(body.symptom,100)+'\nField notes: '+text(body.notes,500)},{type:'image_url',image_url:{url:image}}]}]
 }
 return null
}
function originAllowed(origin,host,canonical,vercel=false){try{const o=new URL(origin),c=new URL(canonical);return o.origin===origin&&(o.origin===c.origin||vercel&&o.protocol==='https:'&&o.host===host)}catch{return false}}
function tokenLimit(mode){return mode==='diagnosis'?650:850}
module.exports={MODEL,allowed,createRequest,originAllowed,tokenLimit};
