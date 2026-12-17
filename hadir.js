(()=>{
document.querySelector('header~main>nav, main>nav').append(btn('Kehadiran',()=>buka(),'alt'));
const tabH=document.querySelector('main>nav').lastChild;tabH.id='tabHadir';
const sec=E('section');sec.id='hadir';sec.hidden=true;document.querySelector('main').append(sec);
sec.innerHTML=`<div class="box"><h3>Periode</h3><div class="row"><label>Dari<input type="date" id="dari"></label><label>Sampai<input type="date" id="sampai"></label><label>Sekretaris penanda tangan<select id="sek"><option>Nur Dwi Priyambodo</option><option>Ferdiansyah Arief W</option></select></label></div><div class="row"><button id="pdf">Ekspor laporan PDF</button></div></div>
<div id="stat"></div><div class="box"><h3>Perbandingan, tren, dan kesimpulan</h3><div id="analisis" class="scroll"></div></div><div class="box"><h3>Grafik kehadiran per rapat</h3><div id="grafik"></div></div>
<div class="box"><h3>Ceklis kehadiran</h3><select id="rapat" aria-label="Pilih rapat"></select><div id="ceklis"></div><div class="row"><button id="simpanH">Simpan kehadiran</button><button id="unggahH" class="alt">Unggah daftar hadir</button></div></div>
<div class="box"><h3>Rekap per warga</h3><div class="scroll" id="perWarga"></div></div>
<div class="box"><h3>Data warga</h3><textarea id="baru" rows="3" placeholder="Satu warga per baris: Nama, Blok"></textarea><div class="row"><button id="tambah">Tambah warga</button></div><div id="daftar"></div></div>`;
const print=E('div');print.id='laporan';document.body.append(print);
let W=[],H=[],pilih={},sibuk=false;
const api=async(tool,args)=>(await mcp.callTool('',tool,args||{})).payload;
const tgl=s=>s?new Date(s+'T12:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'';
const aktif=()=>W.filter(w=>w[3]!=='0').sort((a,b)=>a[1].localeCompare(b[1]));
const periode=()=>rows.filter(r=>r[2]&&(!$('dari').value||r[2]>=$('dari').value)&&(!$('sampai').value||r[2]<=$('sampai').value)).sort((a,b)=>a[2].localeCompare(b[2]));
const hitung=list=>{const n={H:0,I:0,A:0};list.forEach(h=>n[h[2]]++);const t=n.H+n.I+n.A;return{...n,t,p:t?Math.round(n.H/t*100):0}};
const tabel=(head,body)=>{const t=E('table');[head,...body].forEach((r,i)=>{const tr=E('tr');r.forEach(c=>tr.append(E(i?'td':'th','',c)));t.append(tr)});return t};
async function aman(fn,ok){if(sibuk)return;sibuk=true;sec.classList.add('muat');try{await fn();if(ok)say(ok)}catch(e){say('Gagal: '+e.message)}sibuk=false;sec.classList.remove('muat')}
async function ambil(){const d=await api('hadir_data');W=d.warga;H=d.hadir}
function buka(){$('buat').hidden=$('rekap').hidden=true;sec.hidden=false;tabH.className='';$('tabBuat').className=$('tabRekap').className='alt';
aman(async()=>{await load();await ambil();gambar()})}
['tabBuat','tabRekap'].forEach(i=>$(i).addEventListener('click',()=>{sec.hidden=true;tabH.className='alt'}));
const PENGURUS={'heru mugiarso':'Penasihat','bambang sutedjo':'Penasihat','sodikin manaf':'Ketua RT','nur dwi priyambodo':'Sekretaris 1','ferdiansyah arief w':'Sekretaris 2','syaifur rokhman':'Bendahara 1','sunu arif hidayat':'Bendahara 2','haryanto':'Seksi Simpan Pinjam','kasto':'Seksi Simpan Pinjam','sigit winarno':'Seksi Pembangunan','moga':'Seksi Pembangunan','viktor':'Seksi Pembangunan','budiyanto':'Seksi Sosial','alfi':'Seksi Sosial','eko sapuan':'Seksi Keamanan','agus':'Seksi Keamanan','tiar':'Seksi Keamanan','kusno':'Seksi Pemuda & Olahraga','cantona':'Seksi Pemuda & Olahraga'};
const jab=w=>w[4]==='-'?'':w[4]||PENGURUS[w[1].trim().toLowerCase()]||'';
const banding=D=>[['Seluruh warga',D],['Pengurus',D.filter(h=>W.some(w=>w[0]===h[1]&&jab(w)))],['Non-pengurus',D.filter(h=>W.some(w=>w[0]===h[1]&&!jab(w)))]].map(([t,l])=>[t,hitung(l)]);
function tren(){
  const kini=new Date();
  const [a,b]=[1,0].map(m=>{const d=new Date(kini.getFullYear(),kini.getMonth()-m,1),k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,ids=new Set(rows.filter(r=>(r[2]||'').startsWith(k)).map(r=>r[1]));return{nama:d.toLocaleDateString('id-ID',{month:'long',year:'numeric'}),...hitung(H.filter(h=>ids.has(h[0])))}});
  const s=x=>x.t?`${x.nama}: ${x.p}% hadir`:`${x.nama}: belum ada data`;
  const beda=b.p-a.p;return `${s(a)}. ${s(b)}.`+(a.t&&b.t?` ${beda>0?'Naik':beda<0?'Turun':'Tetap'}${beda?' '+Math.abs(beda)+' poin':''}.`:'');
}
function catatan(D,P){
  return aktif().map(w=>{
    const s=P.map(r=>(D.find(h=>h[0]===r[1]&&h[1]===w[0])||[])[2]).filter(Boolean);
    const n=hitung(s.map(k=>[0,0,k]));let run=0,maks=0;s.forEach(k=>{run=k==='A'?run+1:0;maks=Math.max(maks,run)});
    const akhirH=s.length-1-s.map(k=>k==='H').lastIndexOf(false);
    let t='Belum ada catatan';
    if(n.t){
      if(n.H===n.t)t=`Selalu hadir (${n.H} dari ${n.t})`;
      else{t=`Hadir ${n.H}, izin ${n.I}, tanpa keterangan ${n.A} dari ${n.t} rapat`;
        if(run>=2)t+=`; ${run} kali berturut-turut tanpa keterangan hingga rapat terakhir`;
        else if(maks>=2&&akhirH>=2)t+=`; sempat ${maks} kali berturut-turut tanpa keterangan, kemudian hadir ${akhirH} kali berturut-turut`}
    }
    return{nama:w[1],jab:jab(w)||'Non-pengurus',pola:s.map((k,i)=>`${i+1}:${{H:'Hadir',I:'Izin',A:'Tanpa ket.'}[k]}`).join(', ')||'-',t,...n};
  });
}
function rutin(C){const c=C.filter(x=>x.t>1&&x.H);if(!c.length)return'Belum cukup data untuk menentukan warga paling rutin.';
  const maks=Math.max(...c.map(x=>x.p)),top=c.filter(x=>x.p===maks),h=Math.max(...top.map(x=>x.H));return `Paling rutin hadir: ${top.filter(x=>x.H===h).map(x=>x.nama).join(', ')} (${maks}%, ${h} kali).`}
function analisis(D,P,el){
  const C=catatan(D,P);
  el.replaceChildren(E('p','',tren()),E('p','',rutin(C)),tabel(['Kelompok','Hadir','Izin','Tanpa ket.','% hadir'],banding(D).map(([t,x])=>[t,x.H,x.I,x.A,x.t?x.p+'%':'-'])),
  tabel(['Nama','Jabatan','Pola (urutan rapat)','Kesimpulan'],C.map(x=>[x.nama,x.jab,x.pola,x.t])));
}
function gambar(){
  const P=periode(),nomor=new Set(P.map(r=>r[1])),D=H.filter(h=>nomor.has(h[0]));
  const per=P.map(r=>({r,...hitung(D.filter(h=>h[0]===r[1]))})),ada=per.filter(x=>x.t);
  $('stat').replaceChildren(...[['Rapat dalam periode',P.length],['Rata-rata hadir',(ada.length?Math.round(ada.reduce((s,x)=>s+x.p,0)/ada.length):0)+'%'],['Warga aktif',aktif().length],['Belum diceklis',P.length-ada.length]].map(([t,n])=>{const d=E('div');d.append(E('b','',n),E('span','',t));return d}));
  $('grafik').replaceChildren(...ada.map(x=>{const d=E('div','bar'),t=E('i'),f=E('em');f.style.width=x.p+'%';t.append(f);d.append(E('span','',tgl(x.r[2])),t,E('b','',`${x.p}% (${x.H}/${x.t})`));return d}));
  if(!ada.length)$('grafik').append(E('p','meta','Belum ada kehadiran pada periode ini.'));
  $('grafik').prepend(...banding(D).filter(([,x])=>x.t).map(([t,x])=>{const d=E('div','bar'),g=E('i','tumpuk');['H','I','A'].forEach(k=>{const f=E('em',k);f.style.width=x[k]/x.t*100+'%';g.append(f)});d.append(E('span','',t),g,E('b','',`${x.H} hadir, ${x.t-x.H} tidak`));return d}),E('p','meta','Hijau: hadir. Kuning: izin. Merah: tanpa keterangan.'));
  analisis(D,P,$('analisis'));
  const old=$('rapat').value;$('rapat').replaceChildren(...[...rows].reverse().map(r=>new Option(`${tgl(r[2])} (${r[1]})`,r[1],false,r[1]===old)));
  $('perWarga').replaceChildren(tabel(['Nama','Blok','Jabatan','Hadir','Izin','Tanpa ket.','Persentase'],aktif().map(w=>{const n=hitung(D.filter(h=>h[1]===w[0]));return[w[1],w[2],jab(w)||'Non-pengurus',n.H,n.I,n.A,n.t?n.p+'%':'-']})));
  $('daftar').replaceChildren(...aktif().map(w=>{const d=E('div','warga');d.append(E('span','',[w[1],w[2],jab(w)||'Non-pengurus'].filter(Boolean).join(', ')),btn('Ubah',()=>{const n=prompt('Nama warga',w[1]);if(!n)return;const b=prompt('Blok',w[2]);if(b===null)return;const j=prompt('Jabatan pengurus (isi tanda - bila bukan pengurus)',jab(w)||'-');if(j===null)return;simpanW([[w[0],n,b,'1',j.trim()||'-']])},'edit'),btn('Hapus',()=>{if(confirm(`Hapus ${w[1]} dari daftar? Riwayat kehadirannya tetap tersimpan.`))simpanW([[w[0],w[1],w[2],'0',w[4]||'']])},'edit'));return d}));
  ceklis();
}
function ceklis(){
  const no=$('rapat').value,lama=H.filter(h=>h[0]===no);pilih={};
  $('ceklis').replaceChildren(...aktif().map(w=>{const d=E('div','warga'),g=E('div','seg');pilih[w[0]]=(lama.find(h=>h[1]===w[0])||[])[2];
  [['H','Hadir'],['I','Izin'],['A','Tanpa ket.']].forEach(([k,t])=>{const b=btn(t,()=>{pilih[w[0]]=k;[...g.children].forEach(c=>c.setAttribute('aria-pressed',c===b))});b.setAttribute('aria-pressed',pilih[w[0]]===k);g.append(b)});
  d.append(E('span','',[w[1],w[2]].filter(Boolean).join(', ')),g);return d}));
  if(!aktif().length)$('ceklis').append(E('p','meta','Tambahkan data warga di bagian bawah terlebih dahulu.'));
}
const simpanW=list=>aman(async()=>{await api('warga_simpan',{list});await ambil();gambar()},'Data warga tersimpan.');
$('tambah').onclick=()=>{const list=$('baru').value.split('\n').map(s=>s.split(',')).filter(a=>a[0].trim()).map((a,i)=>['W'+Date.now()+'-'+i,a[0].trim(),(a[1]||'').trim(),'1',(a[2]||'').trim()]);if(list.length)simpanW(list).then(()=>$('baru').value='')};
$('simpanH').onclick=()=>{const no=$('rapat').value,list=Object.entries(pilih).filter(([,s])=>s);if(!no||!list.length)return say('Pilih status minimal satu warga.');
aman(async()=>{await api('hadir_simpan',{nomor:no,list});await ambil();gambar()},`Kehadiran tersimpan (${list.length} dari ${aktif().length} warga).`)};
$('unggahH').onclick=()=>{const r=rows.find(r=>r[1]===$('rapat').value);if(r){$('rekap').hidden=false;sec.hidden=true;tabH.className='alt';$('tabRekap').className='';openPanel('absen',r)}};
$('rapat').onchange=ceklis;$('dari').onchange=$('sampai').onchange=gambar;
$('pdf').onclick=()=>{
  const P=periode(),ids=new Set(P.map(r=>r[1])),D=H.filter(h=>ids.has(h[0]));if(!D.length)return say('Belum ada data kehadiran pada periode ini.');
  const nama=id=>(W.find(w=>w[0]===id)||[,'?'])[1],n=hitung(D);
  print.innerHTML=`<div class="kop"><img src="logo.png" alt="" onerror="this.remove()"><div><b>PEMERINTAH KOTA SEMARANG</b><b>KECAMATAN TEMBALANG</b><b>KELURAHAN METESEH</b><b>PENGURUS RUKUN TETANGGA 02 RUKUN WARGA 11</b><small>Sekretariat: Jl. Bukit Kelapa Sawit V No. AG 17, Kel. Meteseh, Kec. Tembalang, Kota Semarang 50271 │ +62 811-277-554</small></div></div><h2>LAPORAN KEHADIRAN RAPAT WARGA</h2><p class="c"></p><p class="ring"></p><h4>A. Rekapitulasi per warga</h4><div id="pa"></div><h4>B. Rincian per rapat</h4><div id="pb"></div><h4>C. Analisis kehadiran</h4><div id="pc"></div><div class="ttd"><div>Mengetahui,<br>Ketua RT 02<br><br><br><br><u>Sodikin Manaf</u></div><div>Semarang, ${new Date().toLocaleDateString('id-ID',{dateStyle:'long'})}<br>Sekretaris<br><br><br><br><u></u></div></div>`;
  print.querySelector('.ttd div+div u').textContent=$('sek').value;
  print.querySelector('.c').textContent=`Periode ${tgl($('dari').value||P[0].at(2))} sampai ${tgl($('sampai').value||P.at(-1)[2])}`;
  print.querySelector('.ring').textContent=`Jumlah rapat: ${P.length}. Tingkat kehadiran: ${n.p}% (${n.H} hadir, ${n.I} izin, ${n.A} tidak hadir).`;
  const ikut=W.filter(w=>D.some(h=>h[1]===w[0])).sort((a,b)=>a[1].localeCompare(b[1]));
  print.querySelector('#pa').append(tabel(['No','Nama','Blok','Hadir','Izin','Tidak','%'],ikut.map((w,i)=>{const x=hitung(D.filter(h=>h[1]===w[0]));return[i+1,w[1],w[2],x.H,x.I,x.A,x.p+'%']})));
  print.querySelector('#pb').append(tabel(['Tanggal dan nomor','Agenda','Hadir','Izin','Tidak hadir'],P.map(r=>[`${tgl(r[2])} ${r[1]}`,r[5],...['H','I','A'].map(k=>D.filter(h=>h[0]===r[1]&&h[2]===k).map(h=>nama(h[1])).join(', ')||'-')])));
  analisis(D,P,print.querySelector('#pc'));
  window.print();
};
})();
