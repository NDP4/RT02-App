const SHEET='1rgxh_vodBcppeHsznACGkVdGBVkhj_qQLBSL-3UuqJo',FOLDER='1x1J8GYCLUbHfkQ2xGxVqWXMlrFwQ7mEu';
const $=id=>document.getElementById(id),R=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
let mcp=null,rows=[],edited=false,noEdited=false,uploaded=null,busy=false;
const say=t=>$('msg').textContent=t;
const why=e=>({needs_reauth:'Sambungkan ulang Google Drive/Sheets di pengaturan konektor.',server_not_connected:'Google Drive/Sheets belum tersambung di akun ini.',not_granted:'Izin akses belum diberikan.'}[e&&e.code]||(e&&e.message)||'Koneksi gagal.');
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function nextNo(){const d=new Date(),y=d.getFullYear();let n=0;rows.forEach(r=>{const m=/^(\d+)\/UND-W\/RT-02\/\w+\/(\d{4})$/.exec(r[1]||'');if(m&&+m[2]===y)n=Math.max(n,+m[1])});
return `${String(n+1).padStart(3,'0')}/UND-W/RT-02/${R[d.getMonth()]}/${y}`}
const agenda=()=>['a1','a2','a3'].map(i=>$(i).value.trim()).filter(Boolean);
function build(){
const t=$('tgl').value,c=$('cat').value.trim(),a=agenda();
const hari=t?new Date(t+'T12:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'[Hari, Tanggal]';
return `📢 *UNDANGAN RAPAT RUTIN BULANAN WARGA RT 02 RW 11*

_Nomor: ${$('no').value}_
_Assalamu'alaikum Wr. Wb._

Dengan hormat,
Kami mengundang Bapak-bapak untuk hadir pada:

- *Hari, Tanggal :* ${hari}
- *Waktu :* ${$('jam').value.replace(':','.')||'[Waktu]'} WIB - Selesai
- *Tempat :* ${$('tmp').value.trim()||'[Tempat]'}
- *Agenda:*
${(a.length?a:['[Agenda]']).map((x,i)=>`${i+1}. ${x}`).join('\n')}
${c?`\n*Catatan:*\n\`\`\`${c}\`\`\`\n`:''}
Mengingat pentingnya agenda yang akan dibahas, kami sangat mengharapkan kehadirannya.
Atas perhatian dan kehadirannya, kami menyampaikan terima kasih.

*Hormat kami,*
*Pengurus RT 02 RW 11*

_Wassalamu'alaikum Wr. Wb._`}
const link=()=>$('wa').href='https://wa.me/?text='+encodeURIComponent($('out').value);
function render(){if(!edited)$('out').value=build();else say('Teks sudah diedit manual. Tekan “Susun ulang dari isian” untuk memakai isian terbaru.');link()}
['no','tgl','jam','tmp','a1','a2','a3','cat'].forEach(i=>$(i).addEventListener('input',()=>{if(i==='no')noEdited=true;render()}));
$('out').oninput=()=>{edited=true;link()};
$('redo').onclick=()=>{edited=false;say('');render()};
async function copy(t,ok){try{await navigator.clipboard.writeText(t)}catch(e){const x=document.createElement('textarea');x.value=t;document.body.append(x);x.select();document.execCommand('copy');x.remove()}say(ok)}
$('copy').onclick=()=>copy($('out').value,'Teks disalin. Simpan ke arsip; screenshot bisa disusulkan.');
async function load(){
if(!mcp){say('Arsip belum tersambung. Teks tetap bisa dibuat dan disalin; periksa nomornya secara manual.');return false}
try{const r=await mcp.callTool('Google Sheets','get_values',{spreadsheetId:SHEET,range:'A:L'});rows=(r.payload.values||[]).slice(1);if(!noEdited)$('no').value=nextNo();render();table();return true}
catch(e){say('Arsip gagal dibaca: '+why(e));return false}}
function table(){
const yr=r=>(r[1]||'').split('/').pop(),ys=[...new Set([String(new Date().getFullYear()),...rows.map(yr)])].sort().reverse(),cur=$('th').value||ys[0];
$('th').replaceChildren(...ys.map(y=>new Option(y,y,false,y===cur)));
const f=rows.filter(r=>yr(r)===cur);$('sum').textContent=`${f.length} undangan tercatat di ${cur}, ${f.filter(r=>r[7]).length} dengan bukti screenshot.`;
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
$('tb').replaceChildren(...f.map(r=>{const d=el('div','','item'),n=links(r[10]).length;
d.append(el('strong',r[1]),el('div',[r[2],r[4]].filter(Boolean).join(', ')),el('div',r[5]||''),el('small',`Screenshot: ${r[7]?'ada':'belum'}. Notulen: ${r[9]?'ada':'belum'}. Foto: ${n} dari minimal 2.`));
const w=el('div','','row');[['Lihat screenshot',r[7]],['Lihat notulen',r[9]],...links(r[10]).map((u,i)=>['Foto '+(i+1),u])].forEach(([t,u])=>{if(links(u)[0]){const x=el('a',t);x.href=links(u)[0];x.target='_blank';x.rel='noopener';w.append(x)}});
const q=el('div','','row');[['ss',r[7]?'Ganti screenshot':'Susulkan screenshot'],['not',r[9]?'Ganti notulen':'Unggah notulen'],['foto','Foto rapat']].forEach(([k,t])=>{const x=el('button',t,'alt');x.onclick=()=>openPanel(k,r);q.append(x)});
d.append(w,q);return d}))}
$('th').onchange=table;$('reload').onclick=load;
$('tsv').onclick=()=>copy([['Dibuat','Nomor','Tanggal Acara','Waktu','Tempat','Agenda','Catatan','Link Bukti','Notulen','Foto'],...rows].map(r=>[0,1,2,3,4,5,6,7,9,10].map(i=>String(r[i]||'').replace(/\s+/g,' ')).join('\t')).join('\n'),'Rekap disalin, tempel di Excel atau Sheets.');
const tab=k=>{$('buat').hidden=k;$('rekap').hidden=!k;$('tabRekap').className=k?'':'alt';$('tabBuat').className=k?'alt':''};
$('tabBuat').onclick=()=>tab(false);$('tabRekap').onclick=()=>tab(true);
async function jpeg(file){const b=await createImageBitmap(file),s=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*s;c.height=b.height*s;c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.75).split(',')[1]}
$('ss').onchange=()=>uploaded=null;
const safe=s=>/^[=+\-@]/.test(s)?"'"+s:s;
$('save').onclick=async()=>{
if(busy)return;const f=$('ss').files[0],no=$('no').value.trim(),text=$('out').value;
if(!$('tgl').value||!$('tmp').value.trim()||!agenda().length)return say('Lengkapi tanggal, tempat, dan minimal 1 agenda.');
if(!text.includes(no))return say('Nomor di teks berbeda dengan isian nomor. Samakan dulu.');
busy=$('save').disabled=true;say('Mengarsipkan…');
try{
noEdited=true;if(!await load())return;
if(rows.some(r=>r[1]===no)){say(`Nomor ${no} sudah ada di arsip. Cek di Rekap.`);return}
if(f&&!uploaded){const r=await mcp.callTool('Google Drive','create_file',{title:`Bukti ${no.replace(/\//g,'-')}.jpg`,parentId:FOLDER,contentMimeType:'image/jpeg',base64Content:await jpeg(f),disableConversionToGoogleType:true});uploaded=r.payload.viewUrl}
await mcp.callTool('Google Sheets','append_values',{spreadsheetId:SHEET,range:'A1',values:[[iso(new Date()),no,$('tgl').value,$('jam').value.replace(':','.'),safe($('tmp').value.trim()),safe(agenda().join('; ')),safe($('cat').value.trim()),uploaded||'',text]]});
noEdited=false;uploaded=null;$('ss').value='';['tgl','tmp','a1','a2','a3','cat'].forEach(i=>$(i).value='');edited=false;
await load();say(`Undangan ${no} tersimpan.${f?'':' Screenshot bisa disusulkan lewat Rekap.'}`);
}catch(e){say('Gagal mengarsipkan: '+why(e)+' Cek Rekap, lalu coba lagi.')}
finally{busy=$('save').disabled=false}};
rows=[['','005/UND-W/RT-02/XI/2026']];$('no').value=nextNo();rows=[];render();
const cfg=()=>{try{return JSON.parse(localStorage.rt02||'{}')}catch(e){return{}}};
mcp={callTool:async(_,tool,args)=>{const c=cfg();if(!c.url)throw new Error('Isi URL dan PIN di Pengaturan.');const j=await(await fetch(c.url,{method:'POST',body:JSON.stringify({pin:c.pin,tool,args})})).json();if(j.error)throw new Error(j.error);return{payload:j.data}}};
$('url').value=cfg().url||'';$('pin').value=cfg().pin||'';
$('setSave').onclick=async()=>{localStorage.rt02=JSON.stringify({url:$('url').value.trim(),pin:$('pin').value});if(await load()){say('Tersambung ke arsip.');$('set').open=false}};

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
const links=v=>String(v||'').split(/\s+/).filter(u=>u.startsWith('https://'));
let cur=null,kind='',pics=[],stream=null,pending=null,gps=null,working=false;
const note=t=>$('pmsg').textContent=t;
function openPanel(k,r){if(working)return;kind=k;cur=r;pics=[];$('panel').hidden=false;$('pfoto').hidden=k!=='foto';$('pfile').hidden=k==='foto';
$('pt').textContent={ss:'Screenshot',not:'Notulen',foto:'Foto dokumentasi',absen:'Daftar hadir'}[k]+' undangan '+r[1];$('doc').value='';$('doc').accept=k==='ss'?'image/*':k==='absen'?'.pdf,image/*':'.pdf,.doc,.docx,image/*';$('lok').value=r[4]||'';note('');thumbs();$('panel').scrollIntoView()}
$('close').onclick=()=>{if(!working){$('panel').hidden=true;pics=[]}};
const up=async(title,type,data)=>(await mcp.callTool('Google Drive','create_file',{title,parentId:FOLDER,contentMimeType:type,base64Content:data,disableConversionToGoogleType:true})).payload.viewUrl;
async function setCell(no,col,val){if(!await load())throw new Error('Arsip tidak terbaca.');const i=rows.findIndex(r=>r[1]===no);if(i<0)throw new Error('Nomor tidak ditemukan.');
const v=col==='K'?[...links(rows[i][10]),...val].join('\n'):val;await mcp.callTool('Google Sheets','update_values',{spreadsheetId:SHEET,range:col+(i+2),values:[[v]]});await load()}
async function run(fn){if(working)return;if(!mcp)return note('Google Drive/Sheets belum tersambung.');working=true;note('Mengunggah, jangan tutup halaman…');try{await fn();note('Tersimpan di arsip.')}catch(e){note('Gagal: '+why(e)+' Silakan coba lagi.')}working=false}
$('docUp').onclick=()=>{const f=$('doc').files[0];if(!f)return note('Pilih file dulu.');if(f.size>5e6&&kind!=='ss')return note('File lebih dari 5 MB. Kecilkan dulu.');const no=cur[1],k=kind;
run(async()=>{const img=f.type.startsWith('image/'),ext=img?'jpg':f.name.split('.').pop();const u=await up(`${{ss:'Bukti',not:'Notulen',absen:'Daftar hadir'}[k]} ${no.replace(/\//g,'-')}.${ext}`,img?'image/jpeg':f.type||'application/octet-stream',img?await jpeg(f):await b64(f));await setCell(no,{ss:'H',not:'J',absen:'L'}[k],u);$('doc').value=''})};
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
function canvasOf(src,w,h){const s=Math.min(1,2560/Math.max(w,h)),c=document.createElement('canvas');c.width=w*s;c.height=h*s;c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c}
function stamp(p){const c=canvasOf(p.base,p.base.width,p.base.height);if(!$('mark').checked)return c;const x=c.getContext('2d'),z=Math.round(Math.max(c.width,c.height)/50);
const lines=[p.time?p.time.toLocaleString('id-ID',{dateStyle:'full',timeStyle:'medium'}):'Waktu tidak ada di metadata',$('lok').value.trim(),p.addr,p.pos||(p.live&&$('koor').value.trim()?$('koor').value.trim()+' (manual)':'Koordinat tidak tersedia')].filter(Boolean);
x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,c.height-z*(lines.length*1.4+.8),c.width,z*(lines.length*1.4+.8));x.fillStyle='#fff';x.font=`600 ${z}px sans-serif`;lines.forEach((t,i)=>x.fillText(t,z,c.height-z*((lines.length-1-i)*1.4+.8),c.width-2*z));return c}
const url=c=>c.toDataURL('image/jpeg',.92);
function thumbs(){$('thumbs').replaceChildren(...pics.map((p,i)=>{const f=document.createElement('figure'),m=new Image(),x=document.createElement('button');m.src=url(stamp(p));m.alt='Foto '+(i+1);x.textContent='Hapus';x.className='alt';x.onclick=()=>{if(!working){pics.splice(i,1);thumbs()}};f.append(m,x);return f}));$('fotoUp').textContent=`Unggah ${pics.length} foto`}
['mark','lok','koor'].forEach(i=>$(i).onchange=()=>{pics.forEach(p=>p.url=null);thumbs()});
const fmt=(a,b,acc)=>`${a.toFixed(6)}, ${b.toFixed(6)}${acc?` (±${Math.round(acc)} m)`:''}`;
let addr='';
function locate(){gps=null;addr='';navigator.geolocation?.getCurrentPosition(g=>{const{latitude:lat,longitude:lng,accuracy}=g.coords;gps=fmt(lat,lng,accuracy);mcp.callTool('','alamat',{lat,lng}).then(r=>addr=r.payload.alamat).catch(()=>{})},()=>note('GPS tidak bisa diakses. Isi koordinat manual bila perlu.'),{enableHighAccuracy:true,timeout:15000})}
let timer,face='environment';
function stop(){clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null}
function tick(){$('live').hidden=!$('mark').checked;$('live').textContent=[new Date().toLocaleString('id-ID',{dateStyle:'full',timeStyle:'medium'}),$('lok').value.trim(),addr,gps||($('koor').value.trim()?$('koor').value.trim()+' (manual)':'Mencari koordinat…')].filter(Boolean).join('\n')}
function view(still){$('vf').hidden=$('flip').hidden=still;$('snap').hidden=still;$('shot').hidden=$('retake').hidden=$('use').hidden=!still}
async function openCam(){stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face,width:{ideal:4096},height:{ideal:3072}}});$('vid').srcObject=stream;$('cam').hidden=false;view(false);tick();timer=setInterval(tick,1000);await $('vid').play()}catch(e){stop();$('cam').hidden=true;note(`Kamera gagal dibuka (${e.name}). Izinkan akses kamera di pengaturan situs, lalu coba lagi.`)}}
$('camBtn').onclick=()=>{locate();openCam()};
$('flip').onclick=()=>{face=face==='user'?'environment':'user';openCam()};
$('snap').onclick=()=>{const v=$('vid');if(!v.videoWidth)return;pending={base:canvasOf(v,v.videoWidth,v.videoHeight),time:new Date(),pos:gps,addr,live:true};$('shot').src=url(stamp(pending));view(true)};
$('retake').onclick=()=>view(false);
$('use').onclick=()=>{pics.push(pending);stop();$('cam').hidden=true;thumbs()};
$('camX').onclick=()=>{stop();$('cam').hidden=true};
async function add(files,live){for(const f of files){try{const bm=await createImageBitmap(f);let time=live?new Date():null,pos=live?gps:null;
if(!live&&window.exifr){const m=await exifr.parse(f,{gps:true}).catch(()=>null);if(m){time=m.DateTimeOriginal||null;if(Number.isFinite(m.latitude))pos=fmt(m.latitude,m.longitude)}}
pics.push({base:canvasOf(bm,bm.width,bm.height),time,pos,live})}catch(e){note('Ada foto yang formatnya tidak bisa dibaca.')}}thumbs()}
$('gal').onchange=async e=>{await add([...e.target.files],false);e.target.value=''};

$('fotoUp').onclick=()=>{const no=cur[1];if(!pics.length||links(cur[10]).length+pics.length<2)return note('Dokumentasi wajib minimal 2 foto.');
run(async()=>{for(const [i,p] of pics.entries())if(!p.url)p.url=await up(`Foto ${no.replace(/\//g,'-')} ${Date.now()}-${i+1}.jpg`,'image/jpeg',url(stamp(p)).split(',')[1]);
await setCell(no,'K',pics.map(p=>p.url));cur=rows.find(r=>r[1]===no);pics=[];thumbs()})};
