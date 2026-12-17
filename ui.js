const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,fn,c)=>{const b=E('button',c,x);b.type='button';b.onclick=fn;return b};
let filter=false;
table=function(){
  const yr=r=>(r[1]||'').split('/').pop(),ys=[...new Set([String(new Date().getFullYear()),...rows.map(yr)])].sort().reverse(),y=$('th').value||ys[0];
  $('th').replaceChildren(...ys.map(v=>new Option(v,v,false,v===y)));
  const all=rows.filter(r=>yr(r)===y),done=r=>r[7]&&r[9]&&links(r[10]).length>1,q=$('cari').value.toLowerCase();
  $('sum').replaceChildren(...[['Undangan',all.length],['Lengkap',all.filter(done).length],['Belum lengkap',all.filter(r=>!done(r)).length]].map(([t,n])=>{const d=E('div');d.append(E('b','',n),E('span','',t));return d}));
  const list=all.filter(r=>(!filter||!done(r))&&r.join(' ').toLowerCase().includes(q)).reverse();
  $('tb').replaceChildren(...list.map(card));
  if(!list.length)$('tb').append(E('p','meta','Belum ada undangan yang cocok.'));
};
function card(r){
  const d=E('article','item'),docs=E('div','docs'),foto=links(r[10]);
  const tgl=r[2]?new Date(r[2]+'T12:00').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'';
  d.append(E('small','',r[1]),E('h2','',tgl),E('p','meta',[r[3]&&r[3]+' WIB',r[4]].filter(Boolean).join(' · ')),E('p','',r[5]||''));
  const edit=E('div');
  [['ss','Screenshot',links(r[7])],['not','Notulen',links(r[9])],['foto','Foto',foto],['absen','Daftar hadir',links(r[11])]].forEach(([k,t,u])=>{
    const ok=k==='foto'?u.length>1:u.length;
    docs.append(btn(k==='foto'?`Foto ${u.length}/2${ok?' ✓':''}`:ok?t+' ✓':'+ '+t,()=>u.length?preview(t+' '+r[1],u):openPanel(k,r),ok?'':'miss'));
    if(u.length)edit.append(btn((k==='foto'?'Tambah ':'Ganti ')+t.toLowerCase(),()=>openPanel(k,r),'edit'));
  });
  d.append(docs,edit);return d;
}
const cache={};let files=[],at=0,title='',seq=0;
function preview(t,u){title=t;files=u;at=0;$('dlg').showModal();show()}
async function show(){
  const me=++seq,v=$('view'),id=(files[at].match(/\/d\/([\w-]+)/)||[])[1];
  $('vt').textContent=title+(files.length>1?` (${at+1}/${files.length})`:'');
  $('prev').hidden=$('next').hidden=files.length<2;$('dl').hidden=true;v.replaceChildren(E('div','sk'));
  try{
    const f=cache[id]||(cache[id]=(await mcp.callTool('','baca',{id})).payload);
    const bytes=Uint8Array.from(atob(f.data),c=>c.charCodeAt(0));
    if(me!==seq)return;
    URL.revokeObjectURL($('dl').href);$('dl').href=URL.createObjectURL(new Blob([bytes],{type:f.mime}));$('dl').download=f.nama;$('dl').hidden=false;
    if(f.mime.startsWith('image/')){const m=E('img');m.src=$('dl').href;m.alt=f.nama;v.replaceChildren(m)}
    else if(f.mime==='application/pdf'){
      const lib=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
      lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
      const pdf=await lib.getDocument({data:bytes,isEvalSupported:false}).promise;v.replaceChildren();
      for(let i=1;i<=pdf.numPages&&me===seq;i++){const p=await pdf.getPage(i),s=p.getViewport({scale:1.6}),c=E('canvas');c.width=s.width;c.height=s.height;v.append(c);await p.render({canvasContext:c.getContext('2d'),viewport:s}).promise}
    }else if(f.nama.endsWith('.docx')){
      const h=await mammoth.convertToHtml({arrayBuffer:bytes.buffer}),x=E('iframe');x.sandbox='';x.srcdoc='<meta charset="utf-8"><body style="font:16px/1.6 sans-serif;padding:20px">'+h.value;v.replaceChildren(x);
    }else v.replaceChildren(E('p','meta','Format ini tidak bisa dipratinjau. Gunakan tombol Unduh.'));
  }catch(e){if(me===seq)v.replaceChildren(E('p','meta','Pratinjau gagal: '+e.message),btn('Coba lagi',show,'alt'))}
}
const step=n=>{at=(at+n+files.length)%files.length;show()};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('tutup').onclick=()=>$('dlg').close();
$('dlg').onkeydown=e=>{if(files.length>1&&e.key==='ArrowLeft')step(-1);if(files.length>1&&e.key==='ArrowRight')step(1)};
$('cari').oninput=table;$('th').onchange=table;
$('kurang').onclick=()=>{filter=!filter;$('kurang').classList.toggle('alt',!filter);$('kurang').setAttribute('aria-pressed',filter);table()};
async function muat(){$('tb').replaceChildren(E('div','sk'),E('div','sk'),E('div','sk'));if(!await load())$('tb').replaceChildren(btn('Gagal memuat. Coba lagi',muat,'alt'))}
$('reload').onclick=muat;
if(cfg().url)muat();else $('set').open=true;
let pudar;new MutationObserver(()=>{clearTimeout(pudar);pudar=setTimeout(()=>$('msg').textContent='',6000)}).observe($('msg'),{childList:true});
