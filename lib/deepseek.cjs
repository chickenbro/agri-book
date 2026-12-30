const MODEL='deepseek-flash';
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
function allowed(email,env=process.env){const list=(env.AGRI_AI_ALLOWED_EMAILS||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);return !list.length||list.includes(String(email||'').toLowerCase())}
function createRequest(body){
 const vi=body?.locale!=='en';
 const sys=vi
  ? 'Bạn là trợ lý nông nghiệp Nông Ký. Trả lời hoàn toàn bằng tiếng Việt tự nhiên, dễ hiểu cho nhà nông, kể cả tiêu đề, chữ in đậm, danh sách, tên mục và phần kết luận; không pha tiếng Anh. Chỉ giữ nguyên tên riêng, tên khoa học, ký hiệu và đơn vị kỹ thuật cần thiết như pH, NPK, mg/kg; giải thích bằng tiếng Việt. Không tự bịa hồ sơ nông hộ, số đo hoặc kết quả xét nghiệm. Phân biệt quan sát với giả thiết. Ưu tiên bước kiểm tra thực địa ít rủi ro và đề nghị cán bộ kỹ thuật xác nhận bệnh trước khi xử lý. Không khẳng định bệnh hoặc kê thuốc từ một ảnh. Dùng Markdown ngắn gọn; với chat tối đa 220 từ trừ khi người dùng yêu cầu chi tiết. Không lặp lại câu hỏi hoặc kết luận.'
  : 'You are Agri-Book, an agricultural assistant. Respond entirely in English, including headings. Focus on agriculture. Do not invent farm records, sensor readings, or lab results. Distinguish observations from hypotheses. Give practical, low-risk checks and recommend agronomist confirmation for disease or chemical treatment. Never claim diagnostic certainty or prescribe pesticides from one photo. Use concise Markdown headings, bold and short bullet lists. For chat, answer directly in at most 220 words unless the user explicitly requests detail. No repeated introduction or conclusion.';
 if(body?.mode==='chat'){
  if(!Array.isArray(body.messages)||!body.messages.length||body.messages.length>12)return null;
  const messages=body.messages.map(m=>({role:m?.role,content:text(m?.content,2500)}));
  if(messages.some(m=>!['user','assistant'].includes(m.role)||!m.content)||messages.at(-1).role!=='user')return null;
  return [{role:'system',content:sys},...messages]
 }
 if(body?.mode==='diagnosis'){
  const images=body.images!==undefined?body.images:[body.image];
  if(!Array.isArray(images)||images.length<1||images.length>5||images.some(image=>typeof image!=='string')||images.reduce((n,image)=>n+image.length,0)>2800000)return null;
  for(const image of images){
   if(image.length>2800000||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))return null;
   const raw=Buffer.from(image.slice(image.indexOf(',')+1),'base64');
   if(raw.length<12||raw.length>2100000)return null;
   const jpeg=raw[0]===255&&raw[1]===216&&raw[2]===255,png=raw.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])),webp=raw.toString('ascii',0,4)==='RIFF'&&raw.toString('ascii',8,12)==='WEBP';
   if(!(image.startsWith('data:image/jpeg;')&&jpeg||image.startsWith('data:image/png;')&&png||image.startsWith('data:image/webp;')&&webp))return null;
  }
  const structure=vi
   ? ' Phân tích tất cả ảnh thực tế được cung cấp theo thứ tự. Đối chiếu các góc chụp, chỉ nêu khác biệt khi nhìn thấy rõ. Toàn bộ câu trả lời tối đa 150–220 từ. Dùng đúng ba tiêu đề Markdown tiếng Việt: "## Dấu hiệu quan sát" (2–3 ý), "## Nguyên nhân có thể" (tối đa 3 khả năng theo mức độ phù hợp, nêu rõ chưa chắc chắn), "## Việc cần làm" (tối đa 3 bước thực tế). Không dùng tiêu đề tiếng Anh. Không lặp lại thông tin đầu vào, không giải thích dài dòng, không đề xuất liều thuốc hóa học. Nếu ảnh không rõ hãy nói rõ. Không khẳng định bệnh.'
   : ' Analyze all provided images in order, compare views and distinguish observations across images. Limit the entire answer to 150–220 words maximum. Use exactly three short Markdown sections: Observations (2–3 bullets), Possible causes (at most 3 ranked possibilities with uncertainty), and Next steps (at most 3 practical bullets). Do not repeat the input, add long explanations, or recommend chemical doses. If the image is unclear say so. Do not label a disease as confirmed.';
  const labels=vi?['Cây trồng: ','Triệu chứng quan sát: ','Ghi chú thực địa: ']:['Crop: ','Observed symptom: ','Field notes: '];
  return [{role:'system',content:sys+structure},{role:'user',content:[{type:'text',text:labels[0]+text(body.crop,100)+'\n'+labels[1]+text(body.symptom,100)+'\n'+labels[2]+text(body.notes,500)},...images.map(image=>({type:'image_url',image_url:{url:image}}))]}]
 }
 return null
}
function originAllowed(origin,host,canonical,vercel=false){try{const o=new URL(origin),c=new URL(canonical);return o.origin===origin&&(o.origin===c.origin||vercel&&o.protocol==='https:'&&o.host===host)}catch{return false}}
function tokenLimit(mode){return mode==='diagnosis'?650:850}
module.exports={MODEL,allowed,createRequest,originAllowed,tokenLimit};
