/* Extrato Fácil — M Machado Contábil
 * ====== CONFIGURAÇÃO DO ESCRITÓRIO — pode editar este bloco ====== */
const CONFIG = {
  escritorio: "M Machado Contábil",
  nome: "Marcos Antonio dos Santos Machado",
  crc: "CRC SP 265642/O-7",
  email: "",      // ex.: "contato@mmachadocontabil.com.br"
  whatsapp: "",   // só números com DDD, ex.: "41999998888"
  nomeObrigatorio: false   // true = o lançamento só fica respondido com o nome do fornecedor/cliente
};
/* Lista padrão de categorias (vale para quem abrir a página pela primeira vez) */
const CATS_DEFAULT = {
  pag: ["Fornecedores / mercadorias","Combustível","Manutenção de veículos","Peças e pneus","Pedágio","Fretes e carretos","Salários e encargos","Pró-labore","Impostos e taxas","Aluguel","Energia, água, telefone e internet","Serviços de terceiros","Honorários contábeis","Tarifas bancárias","Juros e multas","Empréstimos e financiamentos","Seguros","Material de escritório e consumo","Alimentação","Retirada de sócios","Transferência entre contas","Aplicação financeira","Outros pagamentos"],
  rec: ["Venda de mercadorias","Vendas no cartão (maquininha)","Prestação de serviços / fretes","Recebimento de clientes","Rendimento de aplicação","Resgate de aplicação","Empréstimo recebido","Aporte de sócios","Transferência entre contas","Estorno / devolução","Outros recebimentos"]
};
/* ====== fim da configuração ====== */

(function(){
"use strict";
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const RULES=[
  [/recebimento vendas|sumup|pagseguro|pagbank|cielo|getnet|mercado\s*pago|antecipa[çc]/i,"rec",/maquin|cart[ãa]o/i],
  [/TARIFA|TAR\.?\s|CESTA|PACOTE\s+SERV|MANUT.*CONTA/i,"pag","Tarifas bancárias"],
  [/\bIOF\b|DARF|DAS\b|GPS\b|SIMPLES\s+NAC|FGTS|INSS|ICMS|IPVA/i,"pag","Impostos e taxas"],
  [/JUROS|MULTA|MORA/i,"pag","Juros e multas"],
  [/SEM\s*PARAR|CONECTCAR|VELOE|PED[ÁA]GIO|MOVE\s*MAIS/i,"pag","Pedágio"],
  [/POSTO|COMBUST|DIESEL/i,"pag","Combustível"],
  [/RENDIMENTO|REND\.?\s+APLIC|REMUNERA/i,"rec","Rendimento de aplicação"],
  [/RESGATE/i,"rec","Resgate de aplicação"],
  [/APLICA[ÇC][ÃA]O|APLIC\.?\s/i,"pag","Aplicação financeira"],
  [/ESTORNO|DEVOLU/i,"rec","Estorno / devolução"],
  [/SEGURO/i,"pag","Seguros"],
  [/FOLHA|SAL[ÁA]RIO/i,"pag","Salários e encargos"]
];
const BANCOS={1:"Banco do Brasil",3:"Banco da Amazônia",4:"Banco do Nordeste",33:"Santander",41:"Banrisul",70:"BRB",77:"Inter",85:"Ailos",102:"XP",104:"Caixa",133:"Cresol",136:"Unicred",197:"Stone",208:"BTG Pactual",212:"Banco Original",237:"Bradesco",260:"Nubank",290:"PagBank",318:"BMG",323:"Mercado Pago",336:"C6 Bank",341:"Itaú",380:"PicPay",403:"Cora",422:"Safra",623:"Banco Pan",748:"Sicredi",756:"Sicoob"};

const brl=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=()=>"r"+Math.random().toString(36).slice(2,10);
const pad=n=>String(n).padStart(2,"0");
const clone=o=>JSON.parse(JSON.stringify(o));
const digits=s=>String(s||"").replace(/\D/g,"");
const fmtDate=iso=>{if(!iso)return"";const[y,m,d]=iso.split("-");return`${d}/${m}/${y}`};
const tipoOf=r=>r.valor<0?"pag":"rec";
const isDone=r=>!!(r.duvida||(r.nota&&r.cat&&(!CONFIG.nomeObrigatorio||String(r.nome||"").trim())));
const normKey=s=>String(s||"").toUpperCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[0-9]/g,"").replace(/[^A-Z ]/g," ").replace(/\s+/g," ").trim();
function cnpjFmt(c){const d=digits(c);return d.length===14?`${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`:c}
function cnpjOk(c){const d=digits(c).split("").map(Number);if(d.length!==14||/^(\d)\1+$/.test(d.join("")))return false;
  const dv=n=>{const w=n===12?[5,4,3,2,9,8,7,6,5,4,3,2]:[6,5,4,3,2,9,8,7,6,5,4,3,2];const s=w.reduce((a,x,i)=>a+x*d[i],0)%11;return s<2?0:11-s};
  return dv(12)===d[12]&&dv(13)===d[13]}

/* ---------- armazenamento local ---------- */
const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
let PREFS=LS.get("ef-prefs")||{cats:clone(CATS_DEFAULT)};
const savePrefs=()=>LS.set("ef-prefs",PREFS);
if((PREFS.v||1)<2){PREFS.cats=PREFS.cats||clone(CATS_DEFAULT);
  for(const[t,c,re]of[["rec","Vendas no cartão (maquininha)",/maquin|cart[ãa]o/i],["pag","Alimentação",/alimenta/i]]){const l=PREFS.cats[t]||(PREFS.cats[t]=[]);if(!l.some(x=>re.test(x)))l.splice(Math.max(l.length-1,0),0,c)}
  PREFS.v=2;savePrefs()}
let MODE=null;      // "cliente" | "avulso" | "escritorio"
let LOCKED=false;   // empresa com cadastro (nome/CNPJ não editáveis)
let S=null;         // empresa aberta
let saveT=null;
function save(){clearTimeout(saveT);const cur=S;saveT=setTimeout(()=>{if(cur)LS.set("ef-emp-"+cur.empresa.id,cur)},200)}
function flush(){clearTimeout(saveT);if(S)LS.set("ef-emp-"+S.empresa.id,S)}
window.addEventListener("pagehide",flush);

/* ---------- criptografia (cadastro de clientes) ---------- */
const ITER=150000;
const te=new TextEncoder(),td=new TextDecoder();
const b64=u8=>{let s="";for(let i=0;i<u8.length;i++)s+=String.fromCharCode(u8[i]);return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function sha(s){const h=new Uint8Array(await crypto.subtle.digest("SHA-256",te.encode(s)));return[...h].map(b=>b.toString(16).padStart(2,"0")).join("")}
async function keyFrom(secret,salt){const base=await crypto.subtle.importKey("raw",te.encode(secret),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITER,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function enc(obj,secret){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},await keyFrom(secret,salt),te.encode(JSON.stringify(obj))));
  return{s:b64(salt),i:b64(iv),c:b64(ct)}}
async function dec(rec,secret){const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(rec.i)},await keyFrom(secret,unb64(rec.s)),unb64(rec.c));return JSON.parse(td.decode(pt))}
const normCode=c=>String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const fmtCode=c=>normCode(c).replace(/(.{4})(?=.)/g,"$1-");
function newCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint8Array(12));return[...r].map(x=>A[x%A.length]).join("")}

/* ---------- notas fiscais (XML carregado pelo escritório) ---------- */
let NOTAS=[];   // notas da empresa aberta: {k chave, t "E" entrada | "S" saída, n número, d emissão, c CNPJ e x nome da outra parte, v valor, p [[vencimento,valor]], g}
const eqv=(a,b)=>Math.abs(a-b)<0.005;
const addDays=(iso,n)=>{const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const dayDiff=(a,b)=>Math.abs((new Date(a+"T12:00:00Z")-new Date(b+"T12:00:00Z"))/864e5);
const NF_PRAZO=120;   // a nota pode ser paga até 120 dias depois da emissão ou do vencimento, em qualquer mês
const NF_STOP=new Set(["LTDA","EPP","EIRELI","CIA","DOS","DAS","MEI","COM"]);
async function fetchNotas(){try{await loadScript("notas.js?t="+Date.now())}catch(e){}}
async function notasDe(code){const db=window.EF_NOTAS||{},c=normCode(code),rec=db[await sha("ef:"+c)];if(!rec)return[];try{const l=await dec(rec,c);return Array.isArray(l)?l:[]}catch(e){return[]}}
function nfParts(nf){
  const base=nf.p&&nf.p.length?nf.p.map((p,i)=>({key:nf.k+"#"+i,nf,venc:p[0]||nf.d,valor:p[1],parc:nf.p.length>1?`${i+1}/${nf.p.length}`:""})):[];
  if(base.length!==1||!eqv(base[0].valor,nf.v))base.push({key:nf.k+"#T",nf,venc:nf.d,valor:nf.v,parc:""});
  if(nf.b&&!eqv(nf.b,nf.v))base.push({key:nf.k+"#B",nf,venc:nf.d,valor:nf.b,parc:""});   // valor bruto (antes das retenções)
  return base;
}
const nfWhole=k=>/#[TB]$/.test(k);
const nfCanon=nf=>{const p=nfParts(nf).filter(x=>!x.key.endsWith("#B"));return p.length>1?p.filter(x=>!nfWhole(x.key)):p};
function nfFree(p,used){
  if(used.has(p.key))return false;
  if(nfWhole(p.key)){for(const u of used)if(u.startsWith(p.nf.k+"#"))return false;return true}
  return!used.has(p.nf.k+"#T")&&!used.has(p.nf.k+"#B");
}
function nfName(desc,nf){
  const dd=digits(desc);if(nf.c&&nf.c.length>=11&&dd.includes(nf.c))return true;
  const k=" "+normKey(desc)+" ",w=normKey(nf.x).split(" ").filter(t=>t.length>=3&&!NF_STOP.has(t));
  if(!w.length)return false;
  if(w.length===1)return w[0].length>=5&&k.includes(" "+w[0]+" ");
  if(!k.includes(" "+w[0]+" "))return false;
  if(k.includes(" "+w[1]))return true;
  const tail=k.split(" "+w[0]+" ").pop().trim().split(" ")[0]||"";   // segundo termo cortado no extrato
  return tail.length>=3&&w[1].startsWith(tail);
}
const rowKeys=r=>r.nfKey?String(r.nfKey).split("|"):[];
const nfPart=key=>{for(const nf of NOTAS){if(key.startsWith(nf.k+"#")){const p=nfParts(nf).find(p=>p.key===key);if(p)return p}}return null};
function nfUsed(){
  const used=new Set();
  for(const r of S.rows){
    if(r.nfKey){for(const k of rowKeys(r))used.add(k);continue}
    // sem vínculo gravado (ex.: planilha restaurada): reconhece pelo número digitado, inclusive "123, 124"
    const nums=String(r.numNota||"").split(/[,;+]|\be\b/).map(s=>s.split("(")[0].replace(/\D/g,"").replace(/^0+/,"")).filter(Boolean);
    for(const num of nums)for(const nf of NOTAS){
      if(String(nf.n).replace(/^0+/,"")!==num||(nf.t==="E")!==(r.valor<0))continue;
      const p=nfParts(nf).find(p=>eqv(p.valor,Math.abs(r.valor))&&nfFree(p,used));
      if(p){used.add(p.key);break}
      if(nums.length>1&&nfName(r.desc,nf)&&nfFree({key:nf.k+"#T",nf},used)){used.add(nf.k+"#T");break}
    }
  }
  return used;
}
function nfCands(r){
  const t=r.valor<0?"E":"S",a=Math.abs(r.valor),out=[];
  for(const nf of NOTAS){
    if(nf.t!==t)continue;const name=nfName(r.desc,nf);
    for(const p of nfParts(nf)){
      const val=eqv(p.valor,a);if(!val&&!name)continue;
      if(r.data<addDays(nf.d,-5)||r.data>addDays(p.venc>nf.d?p.venc:nf.d,NF_PRAZO))continue;
      out.push({p,name,val,dist:dayDiff(r.data,p.venc)});
    }
  }
  return out;
}
/* nome + valor = encontrada; só valor = aceita apenas se for a única nota possível, perto do vencimento */
function nfBest(r,used,strict){
  const c=nfCands(r).filter(x=>x.val&&nfFree(x.p,used));if(!c.length)return null;
  const strong=c.filter(x=>x.name).sort((a,b)=>a.dist-b.dist);if(strong.length)return strong[0].p;
  if(strict||c.length!==1||c[0].dist>20||Math.abs(r.valor)<50)return null;
  // só pelo valor: tem de ser a única nota e o único lançamento desse valor no período
  const p=c[0].p,lo=addDays(p.nf.d,-5),hi=addDays(p.venc>p.nf.d?p.venc:p.nf.d,NF_PRAZO);
  if(S.rows.filter(o=>!o.nfKey&&(o.valor<0)===(r.valor<0)&&eqv(o.valor,r.valor)&&o.data>=lo&&o.data<=hi).length!==1)return null;
  return p;
}
/* um lançamento pode pagar (ou receber) várias notas do mesmo fornecedor/cliente de uma vez:
   procura o conjunto de notas livres, com o mesmo nome, cuja soma dá exatamente o valor */
function nfCombo(r,used){
  const alvo=Math.round(Math.abs(r.valor)*100),canon=new Set();
  for(const nf of NOTAS)for(const p of nfCanon(nf))canon.add(p.key);
  const c=nfCands(r).filter(x=>x.name&&canon.has(x.p.key)&&nfFree(x.p,used)).sort((a,b)=>a.p.venc.localeCompare(b.p.venc)||a.p.key.localeCompare(b.p.key)).slice(0,16)
    .map(x=>({p:x.p,v:Math.round(x.p.valor*100)})).filter(x=>x.v>0&&x.v<alvo);
  if(c.length<2||c.reduce((a,x)=>a+x.v,0)<alvo)return null;
  const sols=[];
  const go=(i,left,pick)=>{
    if(sols.length>=20)return;
    if(left===0){if(pick.length>=2)sols.push([...pick]);return}
    if(left<0||i>=c.length||pick.length>=8)return;
    pick.push(c[i]);go(i+1,left-c[i].v,pick);pick.pop();go(i+1,left,pick);
  };
  go(0,alvo,[]);
  if(!sols.length)return null;
  const sig=s=>s.map(x=>x.v).sort((a,b)=>a-b).join("+");
  if(sols.some(s=>sig(s)!==sig(sols[0])))return null;   // mais de uma combinação diferente: deixa o cliente escolher
  return sols[0].map(x=>x.p);
}
function nfApply(r,ps,how){
  ps=[].concat(ps);const p=ps[0];
  r.nota="sim";r.numNota=ps.map(x=>x.nf.n+(x.parc?" ("+x.parc+")":"")).join(", ");r.nfKey=ps.map(x=>x.key).join("|");r.duvida=false;
  if(how||!String(r.nome||"").trim())r.nome=tcase(p.nf.x);
  if(!r.cat){
    const t=tipoOf(r),l=PREFS.cats[t]||[],prev=S.rows.find(o=>o!==r&&o.cat&&!o.duvida&&tipoOf(o)===t&&normKey(o.nome)===normKey(r.nome));
    r.cat=prev?prev.cat:t==="pag"?((p.nf.g==="comb"&&l.find(c=>/combust/i.test(c)))||l.find(c=>/fornecedor|mercadoria/i.test(c))||""):"";
  }
  r.auto=how;
}
function nfFill(r,used,strict){
  if(!NOTAS.length||r.nfKey||r.duvida||isNeutra(r)||String(r.numNota||"").trim())return false;
  const p=nfBest(r,used,strict||r.nota==="np");
  if(p){used.add(p.key);nfApply(r,p,nfName(r.desc,p.nf)?"nf":"nfv");return true}
  if(!strict)return false;
  const ps=nfCombo(r,used);if(!ps)return false;
  for(const x of ps)used.add(x.key);nfApply(r,ps,"nf");return true;
}
/* primeiro quem casa por nome e valor; só depois, com o que sobrou, quem casa apenas pelo valor */
function nfPass(list,used){
  const l=[...list].sort((a,b)=>(a.data||"").localeCompare(b.data||""));let n=0;
  for(const strict of[true,false])for(const r of l)if(nfFill(r,used,strict))n++;
  return n;
}
function applyNotas(){
  if(!NOTAS.length||!S)return 0;
  const n=nfPass(S.rows.filter(r=>!isDone(r)),nfUsed());if(n)save();return n;
}
function nfSug(r){
  if(!NOTAS.length||isNeutra(r))return[];const used=nfUsed(),mais=!!r.nfKey;
  return nfCands(r).filter(x=>nfFree(x.p,used)&&!x.p.key.endsWith("#B")&&(!mais||x.name)).sort((a,b)=>(b.val+b.name)-(a.val+a.name)||a.dist-b.dist).slice(0,6).map(x=>x.p);
}
/* leitura do XML: NF-e (completa ou resumo da SEFAZ), NFS-e do padrão nacional, CT-e e eventos de cancelamento */
function parseNFe(text){
  const doc=new DOMParser().parseFromString(text,"application/xml");
  if(doc.getElementsByTagName("parsererror").length)return null;
  const first=(el,n)=>el?el.getElementsByTagNameNS("*",n)[0]||null:null,xt=(el,n)=>{const x=first(el,n);return x?x.textContent.trim():""};
  const ev=first(doc,"infEvento");
  if(ev){
    const chS=xt(ev,"chNFSe");if(chS)return first(ev,"e101101")||first(ev,"e105102")?{cancel:digits(chS)}:{skip:1};
    return/^11011[01]$/.test(xt(ev,"tpEvento"))&&xt(ev,"tpEvento")==="110111"?{cancel:xt(ev,"chNFe")||xt(ev,"chCTe")}:{skip:1};
  }
  const res=doc.documentElement&&doc.documentElement.localName==="resNFe"?doc.documentElement:null;
  if(res){const ch=xt(res,"chNFe");return{res:true,k:ch,n:String(parseInt(ch.slice(25,34),10)||""),d:xt(res,"dhEmi").slice(0,10),tp:xt(res,"tpNF"),v:parseFloat(xt(res,"vNF")),ec:digits(xt(res,"CNPJ")||xt(res,"CPF")),ex:xt(res,"xNome"),dc:"",dx:"",p:[],g:"",den:xt(res,"cSitNFe")!=="1"}}
  const nfs=first(doc,"infNFSe");
  if(nfs){
    const dps=first(nfs,"infDPS"),em=[...nfs.children].find(c=>c.localName==="emit")||first(dps,"prest"),to=first(dps,"toma"),vals=[...nfs.children].find(c=>c.localName==="valores");
    const cs=xt(nfs,"cStat"),v=parseFloat(xt(vals,"vLiq")),b=parseFloat(xt(first(dps,"vServPrest"),"vServ"));
    return{k:(nfs.getAttribute("Id")||"").replace(/\D/g,"")||("nfse-"+xt(em,"CNPJ")+"-"+xt(nfs,"nNFSe")),n:xt(nfs,"nNFSe"),d:(xt(dps,"dhEmi")||xt(dps,"dCompet")||xt(nfs,"dhProc")).slice(0,10),tp:"1",
      v:isFinite(v)?v:b,b:isFinite(b)?b:0,ec:digits(xt(em,"CNPJ")||xt(em,"CPF")),ex:xt(em,"xNome"),dc:to?digits(xt(to,"CNPJ")||xt(to,"CPF")):"",dx:xt(to,"xNome"),p:[],g:"",den:!!cs&&!/^1\d\d$/.test(cs)};
  }
  const cte=first(doc,"infCte");
  if(cte){
    const kd=n=>[...cte.children].find(c=>c.localName===n)||null,ide=kd("ide"),em=kd("emit"),t4=first(ide,"toma4"),t3=first(ide,"toma3");
    const to=t4||(t3?kd({0:"rem",1:"exped",2:"receb",3:"dest"}[xt(t3,"toma")]||"dest"):null),vp=kd("vPrest"),cs=xt(first(doc,"infProt"),"cStat"),v=parseFloat(xt(vp,"vRec")||xt(vp,"vTPrest"));
    if(!ide||!em)return null;
    return{k:(cte.getAttribute("Id")||"").replace(/\D/g,""),n:xt(ide,"nCT"),d:xt(ide,"dhEmi").slice(0,10),tp:"1",v,ec:digits(xt(em,"CNPJ")),ex:xt(em,"xNome"),dc:to?digits(xt(to,"CNPJ")||xt(to,"CPF")):"",dx:xt(to,"xNome"),p:[],g:"",den:!!cs&&cs!=="100"};
  }
  const inf=first(doc,"infNFe");if(!inf)return null;
  const kid=n=>[...inf.children].find(c=>c.localName===n)||null,ide=kid("ide"),emit=kid("emit"),dest=kid("dest"),tot=kid("total"),cobr=kid("cobr");
  if(!ide||!emit)return null;
  const cStat=xt(first(doc,"infProt"),"cStat");
  const p=cobr?[...cobr.getElementsByTagNameNS("*","dup")].map(x=>[xt(x,"dVenc").slice(0,10),parseFloat(xt(x,"vDup"))]).filter(x=>isFinite(x[1])&&x[1]>0):[];
  return{k:(inf.getAttribute("Id")||"").replace(/\D/g,"")||(xt(emit,"CNPJ")+"-"+xt(ide,"serie")+"-"+xt(ide,"nNF")),n:xt(ide,"nNF"),d:(xt(ide,"dhEmi")||xt(ide,"dEmi")).slice(0,10),tp:xt(ide,"tpNF"),
    v:parseFloat(xt(tot,"vNF")),ec:digits(xt(emit,"CNPJ")||xt(emit,"CPF")),ex:xt(emit,"xNome"),dc:dest?digits(xt(dest,"CNPJ")||xt(dest,"CPF")):"",dx:xt(dest,"xNome"),
    p,g:/^271[01]/.test(xt(inf,"NCM"))?"comb":"",den:!!cStat&&!/^(100|150)$/.test(cStat)};
}

/* ---------- telas ---------- */
function show(v){for(const id of["v-gate","v-login","v-office","v-app"])$("#"+id).hidden=id!==v;if(v!=="v-app"){$("#dock").hidden=true;$("#toast").hidden=true}window.scrollTo(0,0)}
function renderModebar(){
  const m=$("#modebar");
  if(MODE==="escritorio"){
    m.innerHTML=`<span>Área do escritório</span>${S?'<button type="button" id="mb-list">← Lista de clientes</button>':""}<button type="button" id="mb-out" class="btn-ghost">Sair</button>`;
    const l=$("#mb-list");if(l)l.onclick=()=>{flush();S=null;renderOffice();show("v-office");renderModebar()};
    $("#mb-out").onclick=()=>{flush();S=null;OFF=null;MODE=null;history.replaceState(null,"",location.pathname);m.innerHTML="";show("v-gate")};
  }else if(MODE==="cliente"&&S){m.innerHTML=`<span>Acesso exclusivo de <b>${esc(S.empresa.fantasia||S.empresa.nome)}</b></span>`}
  else m.innerHTML="";
}
function renderContador(){
  const c=CONFIG;
  $("#foot-nome").textContent=`${c.escritorio} · ${c.nome} · ${c.crc}`;
  const parts=[];
  if(c.email)parts.push(`<span>E-mail: <code>${esc(c.email)}</code></span>`);
  if(c.whatsapp){const w=digits(c.whatsapp);parts.push(`<span>WhatsApp: <a href="https://wa.me/55${w}" target="_blank" rel="noopener">${esc(c.whatsapp)}</a></span>`)}
  if(parts.length){$("#contato").hidden=false;$("#contato").innerHTML=`<span><b>Envie para ${esc(c.escritorio)}</b></span>`+parts.join("")}
}

/* ---------- entrada do cliente ---------- */
function gateMsg(t){const g=$("#gate-msg");g.hidden=!t;g.textContent=t||""}
async function enterCode(raw){
  const code=normCode(raw);
  if(code.length<8){gateMsg("Digite o código completo, como aparece no link enviado pelo contador.");show("v-gate");return}
  const db=window.EF_CLIENTES||{};
  const rec=db[await sha("ef:"+code)];
  if(!rec){gateMsg("Código de acesso não encontrado. Confira o link enviado pelo seu contador.");show("v-gate");return}
  try{const info=await dec(rec,code);await fetchNotas();NOTAS=await notasDe(code);MODE="cliente";openEmpresa(info,true)}
  catch(e){gateMsg("Não foi possível abrir o cadastro com este código.");show("v-gate")}
}
$("#gate-form").addEventListener("submit",e=>{e.preventDefault();enterCode($("#gate-code").value)});
$("#gate-avulso").addEventListener("click",()=>{NOTAS=[];MODE="avulso";openEmpresa({id:"avulso"},false)});

/* ---------- escritório ---------- */
let OFF=null; // {senha, clientes:[{id,nome,fantasia,cnpj,cidade,codigo}], dirty}
$("#go-office").addEventListener("click",()=>{if(MODE==="escritorio"){flush();S=null;renderOffice();show("v-office");renderModebar();return}$("#login-msg").hidden=true;show("v-login");$("#login-pw").focus()});
$("#login-back").addEventListener("click",()=>show(S?"v-app":"v-gate"));
$("#login-form").addEventListener("submit",async e=>{
  e.preventDefault();const pw=$("#login-pw").value;const msg=$("#login-msg");
  if(!window.EF_ESCRITORIO){msg.hidden=false;msg.textContent="Arquivo clientes.js não encontrado. Ele precisa estar na mesma pasta do index.html.";return}
  msg.hidden=false;msg.className="status";msg.textContent="Verificando…";
  try{const data=await dec(window.EF_ESCRITORIO,pw);flush();OFF={senha:pw,clientes:data.clientes||[],dirty:false,dirtyN:false,notas:{}};await fetchNotas();for(const c of OFF.clientes){const l=await notasDe(c.codigo);if(l.length)OFF.notas[c.id]=l}MODE="escritorio";S=null;$("#login-pw").value="";msg.hidden=true;renderOffice();show("v-office");renderModebar()}
  catch(err){msg.className="status warn";msg.textContent="Senha incorreta."}
});
function linkFor(c){return location.origin+location.pathname+"#acesso="+fmtCode(c.codigo)}
function offMsg(h,kind){const m=$("#off-msg");m.hidden=!h;m.className="status"+(kind?" "+kind:"");m.innerHTML=h||""}
function renderOffice(){
  const list=[...OFF.clientes].sort((a,b)=>a.nome.localeCompare(b.nome));
  $("#off-list").innerHTML=`<tr><th>Empresa</th><th>CNPJ</th><th>Cidade</th><th>Lançamentos neste computador</th><th>Notas (XML)</th><th></th></tr>`+
    (list.length?list.map(c=>{const d=LS.get("ef-emp-"+c.id);const n=d&&d.rows?d.rows.length:0;
      return`<tr data-id="${c.id}"><td><b>${esc(c.nome)}</b>${c.fantasia?`<br><span class="hint">${esc(c.fantasia)}</span>`:""}</td><td class="mono">${esc(cnpjFmt(c.cnpj))}</td><td>${esc(c.cidade||"")}</td><td class="mono">${n||"—"}</td><td class="mono">${(()=>{const l=OFF.notas[c.id]||[];return l.length?`${l.filter(x=>x.t==="E").length} ent. / ${l.filter(x=>x.t==="S").length} saída`:"—"})()}</td>
      <td class="acts"><button type="button" data-a="abrir">Abrir</button> <button type="button" data-a="link">Copiar link</button> <button type="button" data-a="codigo" title="Invalida o link antigo">Novo código</button>${(OFF.notas[c.id]||[]).length?` <button type="button" data-a="nfclear">Limpar notas</button>`:""} <button type="button" data-a="del" class="btn-danger">Excluir</button></td></tr>`}).join("")
    :`<tr><td colspan="6" class="hint">Nenhum cliente cadastrado.</td></tr>`);
  const d=$("#off-dirty");d.hidden=!OFF.dirty&&!OFF.dirtyN;d.innerHTML=[OFF.dirty?"Há alterações no cadastro que ainda não estão no GitHub. Clique em <b>Baixar clientes.js</b> e substitua o arquivo no repositório.":"",OFF.dirtyN?"Há notas fiscais que ainda não estão no GitHub. Clique em <b>Baixar notas.js</b> e envie o arquivo ao repositório.":""].filter(Boolean).join("<br>");
}
$("#off-list").addEventListener("click",async e=>{
  const b=e.target.closest("button[data-a]");if(!b)return;const id=b.closest("tr").dataset.id;const c=OFF.clientes.find(x=>x.id===id);if(!c)return;
  const a=b.dataset.a;
  if(a==="abrir"){const{codigo,...info}=c;NOTAS=OFF.notas[c.id]||[];openEmpresa(info,true)}
  else if(a==="nfclear"){if(!b.dataset.confirm){b.dataset.confirm="1";b.textContent="Confirmar";setTimeout(()=>{if(b.isConnected){delete b.dataset.confirm;b.textContent="Limpar notas"}},4000);return}
    delete OFF.notas[c.id];OFF.dirtyN=true;renderOffice();offMsg(`Notas de <b>${esc(c.nome)}</b> removidas.`,"ok")}
  else if(a==="link"){const l=linkFor(c);try{await navigator.clipboard.writeText(l);offMsg(`Link de <b>${esc(c.fantasia||c.nome)}</b> copiado: <code>${esc(l)}</code>`,"ok")}catch(err){offMsg(`Link de <b>${esc(c.fantasia||c.nome)}</b>: <code>${esc(l)}</code>`)}}
  else if(a==="codigo"){if(!b.dataset.confirm){b.dataset.confirm="1";b.textContent="Confirmar";setTimeout(()=>{if(b.isConnected){delete b.dataset.confirm;b.textContent="Novo código"}},4000);return}
    c.codigo=newCode();OFF.dirty=true;if((OFF.notas[c.id]||[]).length)OFF.dirtyN=true;renderOffice();offMsg(`Novo código gerado para <b>${esc(c.nome)}</b>. O link antigo para de funcionar depois que o clientes.js for atualizado.`,"ok")}
  else if(a==="del"){if(!b.dataset.confirm){b.dataset.confirm="1";b.textContent="Confirmar exclusão";setTimeout(()=>{if(b.isConnected){delete b.dataset.confirm;b.textContent="Excluir"}},4000);return}
    OFF.clientes=OFF.clientes.filter(x=>x!==c);OFF.dirty=true;if(OFF.notas[c.id]){delete OFF.notas[c.id];OFF.dirtyN=true}renderOffice();offMsg(`${esc(c.nome)} removido do cadastro.`,"ok")}
});
$("#cad-form").addEventListener("submit",e=>{
  e.preventDefault();
  const nome=$("#cad-nome").value.trim(),fant=$("#cad-fant").value.trim(),cnpj=digits($("#cad-cnpj").value),cid=$("#cad-cid").value.trim();
  if(!nome){offMsg("Informe a razão social.","warn");return}
  if(!cnpjOk(cnpj)){offMsg("CNPJ inválido. Confira os números.","warn");return}
  if(OFF.clientes.some(x=>x.id===cnpj)){offMsg("Este CNPJ já está cadastrado.","warn");return}
  OFF.clientes.push({id:cnpj,nome,fantasia:fant,cnpj:cnpjFmt(cnpj),cidade:cid,codigo:newCode()});OFF.dirty=true;
  e.target.reset();renderOffice();offMsg(`<b>${esc(nome)}</b> cadastrado. Baixe o clientes.js e envie ao GitHub para o link funcionar.`,"ok");
});
$("#cad-pdf").addEventListener("change",async e=>{
  const f=e.target.files[0];e.target.value="";if(!f)return;
  try{
    const texts=await pdfLines(f);const all=texts.join("\n");
    if(all.replace(/\s/g,"").length<30){offMsg("Este cartão CNPJ é uma imagem (escaneado). Preencha os campos à mão.","warn");return}
    const m=all.match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/);if(m)$("#cad-cnpj").value=m[0];
    const after=lbl=>{const i=texts.findIndex(t=>t.toUpperCase().includes(lbl));if(i<0)return"";for(let j=i+1;j<Math.min(i+3,texts.length);j++){const t=texts[j].trim();if(t)return t}return""};
    const nome=after("NOME EMPRESARIAL");if(nome)$("#cad-nome").value=nome.replace(/\s{2,}.*/,"");
    const fan=after("NOME DE FANTASIA");if(fan){const v=fan.replace(/\s{2,}\S+$/,"").replace(/\*+/g,"").trim();$("#cad-fant").value=v}
    const cepLine=texts.find(t=>/^\s*\d{2}\.\d{3}-\d{3}\b/.test(t));
    if(cepLine){const parts=cepLine.trim().split(/\s{2,}/);if(parts.length>=4)$("#cad-cid").value=`${parts[parts.length-2]} / ${parts[parts.length-1]}`}
    offMsg("Dados lidos do cartão CNPJ. Confira e clique em Cadastrar.","ok");
  }catch(err){offMsg("Não foi possível ler este PDF. Preencha à mão.","warn")}
});
function download(name,data,type){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
$("#off-export").addEventListener("click",async()=>{
  offMsg("Gerando arquivo…");
  const cl={};
  for(const c of OFF.clientes){const{codigo,...info}=c;cl[await sha("ef:"+normCode(codigo))]=await enc(info,normCode(codigo))}
  const esc_=await enc({clientes:OFF.clientes},OFF.senha);
  const js=`/* Extrato Fácil — cadastro de clientes (criptografado).\n   Gerado em ${new Date().toLocaleString("pt-BR")} pela Área do escritório. Não edite à mão. */\nwindow.EF_ESCRITORIO=${JSON.stringify(esc_)};\nwindow.EF_CLIENTES=${JSON.stringify(cl,null,0)};\n`;
  download("clientes.js",js,"text/javascript");
  OFF.dirty=false;renderOffice();offMsg("clientes.js baixado. No GitHub, substitua o arquivo clientes.js por este (Add file → Upload files).","ok");
});
$("#pw-form").addEventListener("submit",e=>{
  e.preventDefault();const p=$("#pw-new").value;
  if(p.length<10){offMsg("A nova senha precisa ter pelo menos 10 caracteres.","warn");return}
  OFF.senha=p;OFF.dirty=true;$("#pw-new").value="";renderOffice();offMsg("Senha trocada nesta sessão. Baixe o clientes.js e envie ao GitHub para a nova senha valer.","ok");
});

/* ---------- notas fiscais: carga na Área do escritório ---------- */
function nfMsg(h,kind){const m=$("#nf-msg");m.hidden=!h;m.className="status"+(kind?" "+kind:"");m.innerHTML=h||""}
async function loadXmlFiles(files){
  const xs=[...files].filter(f=>/\.xml$/i.test(f.name));
  if(!xs.length){nfMsg("Nenhum arquivo .xml encontrado na seleção.","warn");return}
  nfMsg(`Lendo ${xs.length} arquivo${xs.length>1?"s":""}…`);
  const byCnpj={};for(const c of OFF.clientes)byCnpj[c.id]=c;
  const cancel=new Set(),novos=[],stat={};let outros=0,inval=0;
  for(const f of xs){
    let o=null;try{o=parseNFe(await readText(f))}catch(e){}
    if(!o){inval++;continue}
    if(o.cancel){cancel.add(o.cancel);continue}
    if(o.skip||o.den||!isFinite(o.v)||!o.d){inval++;continue}
    const path=String(f.webkitRelativePath||f.name).replace(/\\/g,"/");
    if(o.res){   // resumo da SEFAZ: não traz o destinatário; vale a pasta com o CNPJ da empresa
      const pc=(path.match(/(?:^|\/)(\d{14})(?=\/)/)||[])[1];
      if(/\/descartad/i.test(path)||!pc||!byCnpj[pc]||o.ec===pc){outros++;continue}
      novos.push([byCnpj[pc],{k:o.k,t:"E",n:o.n,d:o.d,c:o.ec,x:o.ex,v:o.v,p:[],g:"",r:1}]);continue;
    }
    const cd=byCnpj[o.dc],ce=byCnpj[o.ec],nf=(t,c,x)=>{const z={k:o.k,t,n:o.n,d:o.d,c,x,v:o.v,p:o.p,g:t==="E"?o.g:""};if(o.b&&!eqv(o.b,o.v))z.b=o.b;return z};
    if(cd&&o.ec!==o.dc)novos.push([cd,nf("E",o.ec,o.ex)]);
    else if(ce&&o.tp!=="0")novos.push([ce,nf("S",o.dc,o.dx)]);
    else outros++;
  }
  for(const[c,nf]of novos){
    if(cancel.has(nf.k))continue;
    const l=OFF.notas[c.id]||(OFF.notas[c.id]=[]),i=l.findIndex(x=>x.k===nf.k),st=stat[c.id]||(stat[c.id]={c,E:0,S:0,rep:0});
    if(i>=0){if(!nf.r||l[i].r)l[i]=nf;st.rep++}else{l.push(nf);st[nf.t]++}
  }
  let canc=0;for(const id in OFF.notas){const n=OFF.notas[id].length;OFF.notas[id]=OFF.notas[id].filter(x=>!cancel.has(x.k));canc+=n-OFF.notas[id].length}
  const parts=Object.values(stat).map(s=>`<b>${esc(s.c.fantasia||s.c.nome)}</b>: ${s.E} de entrada, ${s.S} de saída${s.rep?`, ${s.rep} já carregada${s.rep>1?"s":""}`:""}`);
  if(parts.length||canc)OFF.dirtyN=true;
  renderOffice();
  nfMsg((parts.length?parts.join(" · "):"Nenhuma nota de cliente cadastrado nesta seleção.")+(canc?` · ${canc} cancelada${canc>1?"s":""} removida${canc>1?"s":""}`:"")+(outros?` · ${outros} de CNPJ não cadastrado (ignorada${outros>1?"s":""})`:"")+(inval?` · ${inval} arquivo${inval>1?"s":""} que não ${inval>1?"são":"é"} nota autorizada (eventos, canceladas, outros)`:"")+(parts.length?". Para o cliente ver, clique em <b>Baixar notas.js</b> e envie ao GitHub. Em <b>Abrir</b> você já confere o resultado.":""),parts.length?"ok":"warn");
}
for(const id of["nf-dir","nf-files"])$("#"+id).addEventListener("change",async e=>{const fs=[...e.target.files];e.target.value="";try{await loadXmlFiles(fs)}catch(err){console.error(err);nfMsg("Não foi possível ler os arquivos: "+esc(err.message||err),"warn")}});
$("#off-export-nf").addEventListener("click",async()=>{
  offMsg("Gerando arquivo…");
  const lim=addDays(new Date().toISOString().slice(0,10),-430),db={};let n=0;
  for(const c of OFF.clientes){const l=(OFF.notas[c.id]||[]).filter(x=>x.d>=lim);if(!l.length)continue;n+=l.length;db[await sha("ef:"+normCode(c.codigo))]=await enc(l,normCode(c.codigo))}
  download("notas.js",`/* Extrato Fácil — notas fiscais dos clientes (criptografado, cada empresa só abre as próprias).\n   Gerado em ${new Date().toLocaleString("pt-BR")} pela Área do escritório. Não edite à mão. */\nwindow.EF_NOTAS=${JSON.stringify(db)};\n`,"text/javascript");
  OFF.dirtyN=false;renderOffice();offMsg(`notas.js baixado com ${n} nota${n!==1?"s":""}. No GitHub, substitua o arquivo notas.js por este (Add file → Upload files).`,"ok");
});

/* ---------- abrir empresa ---------- */
function migrate(d){
  // contas com o mesmo nome viram uma só
  const seen={};
  for(const c of[...d.contas]){const k=String(c.nome||"").trim().toLowerCase();const keep=seen[k];
    if(keep){if(!keep.chave&&c.chave)keep.chave=c.chave;for(const r of d.rows)if(r.conta===c.id)r.conta=keep.id;d.contas=d.contas.filter(x=>x!==c)}else seen[k]=c}
  // "sem nota" em aplicação, tarifa, imposto, transferência etc. passa a ser "não precisa de nota"
  if((d.v||1)<2){for(const r of d.rows)if(r.nota==="nao"&&SEMNOTA.test(r.cat||""))r.nota="np";d.v=2}
}
function openEmpresa(info,locked){
  flush();
  let d=LS.get("ef-emp-"+info.id);
  if(!d||!Array.isArray(d.rows))d={empresa:{competencia:""},contas:[],rows:[]};
  if(!Array.isArray(d.contas))d.contas=[];
  d.empresa=Object.assign({nome:"",fantasia:"",cnpj:"",cidade:"",competencia:""},d.empresa||{},info);
  migrate(d);S=d;LOCKED=locked;filter="todos";q="";fconta="";CUR=null;OPEN.clear();$("#q").value="";
  $("#status").hidden=true;$("#map").hidden=true;$("#exp-warn").hidden=true;
  const nfN=applyNotas();
  show("v-app");renderModebar();renderEmpresa();renderCats();renderContas();renderNames();renderList();
  if(nfN)showStatus(`${nfN} lançamento${nfN>1?"s":""} já veio com a nota fiscal encontrada pelo escritório.`,"ok");
}

/* ---------- empresa ---------- */
function renderEmpresa(){
  const e=S.empresa;
  if(LOCKED){
    $("#emp-view").innerHTML=`<div class="emp-id"><strong>${esc(e.nome)}</strong>${e.fantasia?`<span>${esc(e.fantasia)}</span>`:""}<span class="mono">CNPJ ${esc(cnpjFmt(e.cnpj))}${e.cidade?" · "+esc(e.cidade):""}</span></div>`;
  }else{
    $("#emp-view").innerHTML=`<div class="emp-edit"><label><span class="lbl">Empresa (razão social)</span><input id="emp-nome" value="${esc(e.nome)}" autocomplete="organization"></label><label><span class="lbl">CNPJ</span><input id="emp-cnpj" value="${esc(e.cnpj)}" inputmode="numeric" placeholder="00.000.000/0000-00"></label></div>`;
    $("#emp-nome").addEventListener("input",ev=>{S.empresa.nome=ev.target.value;save();renderSummary()});
    $("#emp-cnpj").addEventListener("input",ev=>{S.empresa.cnpj=ev.target.value;save();renderSummary()});
  }
  renderMeses();
}
$("#emp-comp").addEventListener("change",e=>{S.empresa.competencia=e.target.value;CUR=null;OPEN.clear();save();renderList()});

/* ---------- categorias ---------- */
function renderCats(){
  for(const t of["pag","rec"])
    $("#cs-"+t).innerHTML=PREFS.cats[t].map((c,i)=>`<span class="cchip">${esc(c)}<button type="button" data-t="${t}" data-i="${i}" aria-label="Remover ${esc(c)}">×</button></span>`).join("")||'<span class="hint">Nenhuma categoria.</span>';
}
$$("#cs-pag,#cs-rec").forEach(cs=>cs.addEventListener("click",e=>{const b=e.target.closest("button[data-t]");if(!b)return;PREFS.cats[b.dataset.t].splice(+b.dataset.i,1);savePrefs();renderCats();renderList()}));
$$(".addcat").forEach(f=>f.addEventListener("submit",e=>{e.preventDefault();const t=f.dataset.t,inp=f.querySelector("input"),n=inp.value.trim();if(!n)return;
  if(!PREFS.cats[t].some(c=>c.toLowerCase()===n.toLowerCase()))PREFS.cats[t].push(n);inp.value="";savePrefs();renderCats();renderList();inp.focus()}));
const cReset=$("#c-reset");
cReset.addEventListener("click",()=>{if(!cReset.dataset.confirm){cReset.dataset.confirm="1";cReset.textContent="Confirmar: voltar à lista padrão";setTimeout(()=>{delete cReset.dataset.confirm;cReset.textContent="Restaurar lista padrão"},4000);return}
  delete cReset.dataset.confirm;cReset.textContent="Restaurar lista padrão";PREFS.cats=clone(CATS_DEFAULT);savePrefs();renderCats();renderList()});

/* ---------- contas bancárias ---------- */
const contaNome=id=>{const c=S.contas.find(c=>c.id===id);return c?c.nome:""};
function addConta(nome,chave){const c={id:"c"+Math.random().toString(36).slice(2,9),nome,chave:chave||""};S.contas.push(c);save();renderContas();return c}
function renderContas(){
  const cnt={};for(const r of S.rows)cnt[r.conta]=(cnt[r.conta]||0)+1;
  $("#contas").innerHTML=S.contas.length?S.contas.map(c=>`<span class="cchip"><button type="button" class="ren" data-ren="${c.id}" title="Renomear">${esc(c.nome)}</button>${cnt[c.id]?`<span class="hint" style="margin-left:6px">${cnt[c.id]}</span>`:""}<button type="button" data-del="${c.id}" aria-label="Remover ${esc(c.nome)}">×</button></span>`).join(""):'<span class="hint">Nenhuma conta ainda.</span>';
  const opts=S.contas.map(c=>`<option value="${c.id}">${esc(c.nome)}</option>`).join("");
  const imp=$("#imp-conta"),prev=imp.value;
  imp.innerHTML=(S.contas.length?opts:'<option value="">Conta principal (criada ao importar)</option>')+'<option value="__new__">+ Outra conta…</option>';
  if(S.contas.some(c=>c.id===prev))imp.value=prev;
  $("#n-conta").innerHTML=S.contas.length?opts:'<option value="">Conta principal</option>';
  const f=$("#f-conta");f.innerHTML=`<option value="">Todas as contas</option>`+opts;f.value=fconta;f.hidden=S.contas.length<2;
}
$("#contas").addEventListener("click",e=>{
  const r=e.target.closest("[data-ren]"),d=e.target.closest("[data-del]");
  if(r){const c=S.contas.find(x=>x.id===r.dataset.ren);const n=(prompt("Nome da conta:",c.nome)||"").trim();if(n){c.nome=n;save();renderContas();renderList()}}
  if(d){const id=d.dataset.del;const n=S.rows.filter(x=>x.conta===id).length;
    if(n){showStatus(`Esta conta tem ${n} lançamento${n>1?"s":""}. Apague os lançamentos dela antes de remover a conta.`,"warn");return}
    S.contas=S.contas.filter(x=>x.id!==id);save();renderContas()}
});
$("#conta-form").addEventListener("submit",e=>{e.preventDefault();const n=$("#conta-nome").value.trim();if(!n)return;const c=addConta(n);$("#conta-nome").value="";$("#imp-conta").value=c.id});
$("#imp-conta").addEventListener("change",e=>{if(e.target.value==="__new__"){const n=(prompt("Banco / agência / conta:")||"").trim();if(n){const c=addConta(n);e.target.value=c.id}else renderContas()}});
function importConta(){let v=$("#imp-conta").value;if(v&&v!=="__new__"&&S.contas.some(c=>c.id===v))return v;
  if(S.contas.length)return S.contas[0].id;return addConta("Conta principal").id}

/* ---------- lista de lançamentos ---------- */
let filter="todos",q="",fconta="",CUR=null;const OPEN=new Set();
/* movimentação interna: não é receita nem despesa */
const NEUTRA=/aplica[çc]|resgate|transfer[êe]ncia entre contas/i;
/* categorias em que não se pergunta pela nota fiscal */
const SEMNOTA=/tarifa|imposto|juros|multa|aplica[çc]|resgate|rendimento|transfer[êe]ncia entre contas|empr[ée]stimo|financiamento|sal[áa]rio|pr[óo]-?labore|retirada|aporte/i;
const isNeutra=r=>NEUTRA.test(r.cat||"");
const NOTA_TXT={sim:"com nota",nao:"sem nota",np:"não precisa de nota"};
const MES_NOME=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const mesLabel=c=>c?`${MES_NOME[+c.slice(5,7)-1]||c.slice(5,7)} de ${c.slice(0,4)}`:"Todos os meses";
function M(){const c=S.empresa.competencia;return c?S.rows.filter(r=>(r.data||"").startsWith(c)):S.rows}
function renderMeses(){
  const cnt={};for(const r of S.rows){const k=(r.data||"").slice(0,7);if(k)cnt[k]=(cnt[k]||0)+1}
  const ms=Object.keys(cnt).sort().reverse();let c=S.empresa.competencia||"";
  if(ms.length&&c&&!cnt[c]){c=ms[0];S.empresa.competencia=c;save()}
  const sel=$("#emp-comp");
  sel.innerHTML=ms.length?ms.map(m=>`<option value="${m}">${mesLabel(m)} (${cnt[m]})</option>`).join("")+(ms.length>1?`<option value="">Todos os meses (${S.rows.length})</option>`:"")
    :`<option value="${esc(c)}">${c?mesLabel(c):"Definido ao importar o extrato"}</option>`;
  sel.value=c;if(sel.value!==c){sel.selectedIndex=0;S.empresa.competencia=sel.value}
}
function catOptions(r){
  const list=PREFS.cats[tipoOf(r)]||[];
  let h=`<option value="">Outra…</option>`;
  if(r.cat&&!list.includes(r.cat))h+=`<option selected>${esc(r.cat)}</option>`;
  for(const c of list)h+=`<option${c===r.cat?" selected":""}>${esc(c)}</option>`;
  return h+`<option value="__new__">+ Nova categoria…</option>`;
}
function topCats(r){
  const t=tipoOf(r),list=PREFS.cats[t]||[],cnt={};
  for(const o of S.rows)if(o.cat&&tipoOf(o)===t)cnt[o.cat]=(cnt[o.cat]||0)+1;
  const used=Object.keys(cnt).filter(c=>list.includes(c)).sort((a,b)=>cnt[b]-cnt[a]);
  return[...new Set([r.cat,...used,...list].filter(Boolean))].slice(0,5);
}
const keyWords=r=>normKey(r.desc).split(" ").filter(Boolean).length;
function iguais(r){const k=normKey(r.desc),t=tipoOf(r);if(!k)return[];return M().filter(o=>o!==r&&tipoOf(o)===t&&normKey(o.desc)===k&&!isDone(o))}
const valHTML=r=>{const t=tipoOf(r);return`<span class="r-val ${isNeutra(r)?"neu":t==="pag"?"neg":"pos"}">${t==="pag"?"− ":"+ "}${brl.format(Math.abs(r.valor))}</span>`};
const contaTxt=r=>S.contas.length>1?" · "+esc(contaNome(r.conta)):"";
function cardHTML(r,pos,tot){
  const t=tipoOf(r),done=isDone(r);
  return `<article class="row card" data-id="${r.id}" data-state="${done?"ok":"pend"}">
  ${pos?`<div class="r-step">Pergunta ${pos} de ${tot}</div>`:""}
  <div class="r-top"><div class="r-main"><div class="r-desc">${esc(r.desc)}</div>
    <div class="r-sub">${fmtDate(r.data)}${contaTxt(r)} · ${t==="pag"?"dinheiro que saiu":"dinheiro que entrou"} <button type="button" class="btn-link" data-act="tipo" title="Use se o extrato veio com o sinal trocado">inverter</button></div></div>${valHTML(r)}</div>
  <div class="q"><span class="q-t">${t==="pag"?"Esse pagamento foi de quê?":"Esse recebimento foi de quê?"}</span><div class="opts">
    ${topCats(r).map(c=>`<button type="button" class="opt" data-act="cat" data-v="${esc(c)}" aria-pressed="${r.cat===c}">${esc(c)}</button>`).join("")}
    <select id="cat-${r.id}" data-k="cat" aria-label="Outra categoria">${catOptions(r)}</select></div></div>
  ${(()=>{const sg=nfSug(r),ks=rowKeys(r).map(nfPart).filter(Boolean);return sg.length?`<div class="q"><span class="q-t">${ks.length?"Somar outra nota a este lançamento":"Notas fiscais que podem ser deste lançamento"} <span class="opt-l">(toque para usar; pode ser mais de uma)</span></span>${ks.length?`<span class="opt-l">Notas marcadas: ${brl.format(ks.reduce((a,p)=>a+p.valor,0))} de ${brl.format(Math.abs(r.valor))}</span>`:""}<div class="opts">${sg.map(p=>`<button type="button" class="opt" data-act="nf" data-v="${esc(p.key)}">NF ${esc(p.nf.n)}${p.parc?" parc. "+p.parc:""} · ${esc(tcase(p.nf.x).slice(0,30))} · ${brl.format(p.valor)}</button>`).join("")}</div></div>`:""})()}
  <label class="q"><span class="q-t">${t==="pag"?"Quem recebeu?":"Quem pagou?"}${CONFIG.nomeObrigatorio?"":' <span class="opt-l">(se souber)</span>'}</span><input id="nome-${r.id}" data-k="nome" list="dl-nomes" value="${esc(r.nome)}" placeholder="${t==="pag"?"Nome do fornecedor":"Nome do cliente"}"></label>
  <div class="q"><span class="q-t">${t==="pag"?"Você tem a nota fiscal desse pagamento?":"Você emitiu nota fiscal para esse recebimento?"}</span><div class="opts">
    ${[["sim","Sim"],["nao","Não"],["np","Não precisa"]].map(([v,l])=>`<button type="button" class="opt" data-act="nota" data-v="${v}" aria-pressed="${r.nota===v}">${l}</button>`).join("")}</div>
    ${r.nota==="sim"?`<label class="q-num"><span>Nº da nota <span class="opt-l">(se tiver à mão)</span></span><input id="num-${r.id}" data-k="numNota" value="${esc(r.numNota)}" inputmode="numeric"></label>`:""}</div>
  <label class="q"><span class="q-t">Observação <span class="opt-l">(opcional)</span></span><input id="obs-${r.id}" data-k="obs" value="${esc(r.obs)}"></label>
  <div class="r-foot"><span><button type="button" class="btn-link" data-act="duvida">Não sei, perguntar ao contador</button><button type="button" class="btn-link btn-danger" data-act="del">Excluir</button></span>${done?`<button type="button" class="btn-primary" data-act="close">Concluir</button>`:""}</div>
  </article>`;
}
function lineHTML(r){
  const tag=r.duvida?'<span class="tag warn">o escritório confirma com você</span>':r.auto==="memo"?'<span class="tag memo">igual ao mês anterior</span>':r.auto==="nf"?'<span class="tag memo">nota fiscal encontrada</span>':r.auto==="nfv"?'<span class="tag memo">nota encontrada pelo valor</span>':r.auto==="regra"?'<span class="tag">preenchido sozinho</span>':r.auto==="igual"?'<span class="tag">repetido</span>':"";
  return `<div class="row line" data-id="${r.id}" data-state="ok"><div class="l-name">${esc(r.nome||r.desc)}${tag}</div>${valHTML(r)}
  <div class="l-info">${fmtDate(r.data)} · ${r.duvida?"Marcado como dúvida":esc(r.cat)+" · "+(NOTA_TXT[r.nota]||"")}${r.nome?" · "+esc(r.desc):""}${contaTxt(r)}</div><button type="button" class="btn-link" data-act="open">Alterar</button></div>`;
}
function waitHTML(r){
  return `<div class="row line wait" data-id="${r.id}" data-state="pend"><div class="l-name">${esc(r.desc)}</div>${valHTML(r)}
  <div class="l-info">${fmtDate(r.data)} · aguardando resposta${contaTxt(r)}</div><button type="button" class="btn-link" data-act="focus">Responder</button></div>`;
}
function visible(){
  const qq=normKey(q);
  return M().map((r,i)=>[r,i]).filter(([r])=>{
    if(fconta&&r.conta!==fconta)return false;
    if(filter==="pend"&&isDone(r))return false;
    if(filter==="pag"&&tipoOf(r)!=="pag")return false;
    if(filter==="rec"&&tipoOf(r)!=="rec")return false;
    if(filter==="sn"&&r.nota!=="nao")return false;
    if(qq&&!normKey(r.desc+" "+r.nome+" "+r.cat+" "+r.obs).includes(qq))return false;
    return true;
  }).sort((a,b)=>(a[0].data||"").localeCompare(b[0].data||"")||a[1]-b[1]).map(x=>x[0]);
}
function curRow(pend){return pend.find(r=>r.id===CUR)||pend[0]||null}
function renderList(){
  if(!S)return;
  const has=S.rows.length>0;
  $("#p-cls").hidden=!has;$("#p-exp").hidden=!has;$("#cat-panel").hidden=!has;$("#dock").hidden=!has;
  $("#drop-t").textContent=has?"Adicionar outro extrato":"Escolha o extrato do banco deste mês";
  $("#more-contas").open=$("#more-contas").open||S.contas.length>1;
  renderMeses();
  const v=visible(),pend=v.filter(r=>!isDone(r)),done=v.filter(isDone),allPend=M().filter(r=>!isDone(r)),cur=curRow(pend);
  $("#rows").innerHTML=pend.length?pend.map(r=>r===cur?cardHTML(r,allPend.indexOf(r)+1,allPend.length):waitHTML(r)).join("")
    :`<div class="empty">${allPend.length?"Nenhum pendente neste filtro.":M().length?"Tudo respondido. Agora é só enviar ao contador.":"Nenhum lançamento neste mês."}</div>`;
  $("#rows-done").innerHTML=done.map(r=>OPEN.has(r.id)?cardHTML(r):lineHTML(r)).join("");
  $("#done-box").hidden=!done.length;
  $("#n-pend").textContent=pend.length?`${pend.length} para responder`:"";
  $("#n-done").textContent=`${done.length} lançamento${done.length!==1?"s":""}`;
  renderStats();
}
function totais(rows){
  const real=rows.filter(r=>!isNeutra(r)),neu=rows.filter(isNeutra),sum=(l,f)=>l.filter(f).reduce((a,r)=>a+Math.abs(r.valor),0);
  const sn=real.filter(r=>r.nota==="nao");
  return{ent:sum(real,r=>r.valor>0),sai:sum(real,r=>r.valor<0),
    apl:sum(neu,r=>/aplica/i.test(r.cat)&&!/resgate/i.test(r.cat)),res:sum(neu,r=>/resgate/i.test(r.cat)),
    trE:sum(neu,r=>/transfer/i.test(r.cat)&&r.valor>0),trS:sum(neu,r=>/transfer/i.test(r.cat)&&r.valor<0),
    mov:sum(neu,()=>true),nMov:neu.length,sn:sum(sn,()=>true),nSn:sn.length,
    extE:sum(rows,r=>r.valor>0),extS:sum(rows,r=>r.valor<0)};
}
function renderStats(){
  const rows=M(),done=rows.filter(isDone).length,left=rows.length-done,T=totais(rows);
  $("#k-prog").textContent=`${done} de ${rows.length}`;
  $("#k-bar").style.width=rows.length?(done/rows.length*100)+"%":"0";
  $("#k-in").textContent=brl.format(T.ent);$("#k-out").textContent=brl.format(T.sai);
  $("#k-mov").textContent=`${brl.format(T.mov)} (${T.nMov})`;
  $("#k-sn").textContent=`${brl.format(T.sn)} (${T.nSn})`;
  const snAll=rows.filter(r=>r.nota==="nao").length;
  const counts={todos:rows.length,pend:left,pag:rows.filter(r=>r.valor<0).length,rec:rows.filter(r=>r.valor>0).length,sn:snAll};
  const names={todos:"Todos",pend:"Pendentes",pag:"Saídas",rec:"Entradas",sn:"Sem nota"};
  $("#chips").innerHTML=Object.keys(names).map(k=>`<button type="button" class="chip" data-f="${k}" aria-pressed="${filter===k}">${names[k]}<b>${counts[k]}</b></button>`).join("");
  const auto=rows.filter(r=>r.auto&&isDone(r)).length;
  $("#hello").innerHTML=`<b>${mesLabel(S.empresa.competencia)} · ${rows.length} lançamento${rows.length!==1?"s":""}</b><span>${auto?`${auto} já vieram preenchidos. `:""}${left?`Falta${left>1?"m":""} <b>${left}</b> para responder.`:rows.length?"Está tudo respondido.":""}</span>`;
  $("#prog-t").innerHTML=left?`<b>Falta${left>1?"m":""} ${left}</b> <span class="hint">· salvo automaticamente</span>`:`<b>Tudo pronto!</b> <span class="hint">${rows.length} de ${rows.length} lançamentos</span>`;
  $("#prog-b").style.width=rows.length?(done/rows.length*100)+"%":"0";
  $("#dock").classList.toggle("ready",!left&&rows.length>0);
  $("#dock-btn").textContent=left?"Próximo":"Enviar";
  renderSummary();
}
function renderNames(){const set=new Set(S.rows.map(r=>String(r.nome||"").trim()).filter(Boolean));$("#dl-nomes").innerHTML=[...set].sort().map(n=>`<option value="${esc(n)}">`).join("")}
function findRow(el){const a=el.closest(".row");return a?S.rows.find(r=>r.id===a.dataset.id):null}
const rowEl=r=>document.querySelector(`#lists [data-id="${r.id}"]`);
function goNext(){const p=visible().filter(r=>!isDone(r)),c=curRow(p),el=c?rowEl(c):$("#p-exp");if(el)el.scrollIntoView({block:c?"nearest":"start",behavior:"smooth"})}
const snap=r=>({numNota:r.numNota,nfKey:r.nfKey||"",cat:r.cat,nota:r.nota,nome:r.nome,duvida:!!r.duvida,auto:r.auto||"",done:isDone(r)});
const unsnap=(r,s)=>{r.numNota=s.numNota;if(s.nfKey)r.nfKey=s.nfKey;else delete r.nfKey;r.cat=s.cat;r.nota=s.nota;r.nome=s.nome;r.duvida=s.duvida;r.auto=s.auto};
function settle(r,before){
  const done=isDone(r);let spread=[];
  if(done&&!before.done&&!r.duvida){
    for(const o of iguais(r)){spread.push([o,snap(o)]);if(!o.cat)o.cat=r.cat;if(!o.nota)o.nota=r.nota;if(!String(o.nome||"").trim()&&r.nome&&keyWords(r)>=3)o.nome=r.nome;if(isDone(o))o.auto="igual"}
  }
  const closes=done&&!before.done&&(r.nota!=="sim"||r.duvida);
  if(closes){OPEN.delete(r.id);if(CUR===r.id)CUR=null}else if(done)OPEN.add(r.id);
  save();renderNames();renderList();
  if(done&&!before.done){
    const n=spread.filter(([o])=>isDone(o)).length;
    toast((r.duvida?"Marcado como dúvida.":"Respondido.")+(n?` Repetido em ${n} igual${n>1?"is":""}.`:""),()=>{unsnap(r,before);for(const[o,s]of spread)unsnap(o,s);OPEN.delete(r.id);CUR=r.id;save();renderList();const el=rowEl(r);if(el)el.scrollIntoView({block:"center",behavior:"smooth"})});
  }
  if(closes)goNext();
}
function setCat(r,c){const b=snap(r);r.cat=c;r.duvida=false;r.auto="";if(SEMNOTA.test(c)&&(!r.nota||r.nota==="nao"&&!b.done))r.nota="np";settle(r,b)}
$("#chips").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;filter=b.dataset.f;renderList()});
$("#q").addEventListener("input",e=>{q=e.target.value;renderList()});
$("#f-conta").addEventListener("change",e=>{fconta=e.target.value;renderList()});
const rowsEl=$("#lists");
rowsEl.addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;const r=findRow(b);if(!r)return;const act=b.dataset.act;
  if(act==="nota"){const s=snap(r);r.nota=r.nota===b.dataset.v?"":b.dataset.v;r.duvida=false;r.auto="";if(r.nota!=="sim"&&r.nfKey){delete r.nfKey;r.numNota=""}settle(r,s)}
  else if(act==="nf"){const p=nfPart(b.dataset.v);if(!p)return;const s=snap(r);nfApply(r,[...rowKeys(r).map(nfPart).filter(Boolean),p],"");settle(r,s)}
  else if(act==="cat"){setCat(r,b.dataset.v)}
  else if(act==="duvida"){const s=snap(r);r.duvida=true;settle(r,Object.assign(s,{done:false}))}
  else if(act==="tipo"){r.valor=-r.valor;if(r.cat&&!(PREFS.cats[tipoOf(r)]||[]).includes(r.cat))r.cat="";if(isDone(r))OPEN.add(r.id);else CUR=r.id;save();renderList()}
  else if(act==="close"){OPEN.delete(r.id);if(CUR===r.id)CUR=null;save();renderList();goNext()}
  else if(act==="open"){OPEN.add(r.id);if(r.duvida){r.duvida=false;if(!isDone(r)){OPEN.delete(r.id);CUR=r.id}save()}renderList();const el=rowEl(r);if(el)el.scrollIntoView({block:"center",behavior:"smooth"})}
  else if(act==="focus"){CUR=r.id;renderList();const el=rowEl(r);if(el)el.scrollIntoView({block:"center",behavior:"smooth"})}
  else if(act==="del"){if(b.dataset.confirm){S.rows=S.rows.filter(x=>x!==r);OPEN.delete(r.id);save();renderContas();renderList();return}
    b.dataset.confirm="1";b.textContent="Confirmar exclusão";setTimeout(()=>{if(b.isConnected){delete b.dataset.confirm;b.textContent="Excluir"}},3500)}
});
rowsEl.addEventListener("input",e=>{
  const k=e.target.dataset.k;if(!k||k==="cat")return;const r=findRow(e.target);if(!r)return;
  r[k]=e.target.value;if(k==="nome")r.auto="";save();
});
rowsEl.addEventListener("change",e=>{
  const k=e.target.dataset.k;const r=findRow(e.target);if(!r)return;
  if(k==="cat"){
    if(e.target.value==="__new__"){const n=(prompt("Nome da nova categoria de "+(tipoOf(r)==="pag"?"pagamento":"recebimento")+":")||"").trim();
      if(n){const l=PREFS.cats[tipoOf(r)];if(!l.includes(n))l.push(n);savePrefs();renderCats();setCat(r,n)}else renderList();return}
    if(e.target.value)setCat(r,e.target.value);return}
  if(k==="nome"){renderNames();if(CONFIG.nomeObrigatorio)renderList()}
});
function showStatus(msg,kind){const s=$("#status");s.hidden=false;s.className="status"+(kind?" "+kind:"");s.innerHTML=msg}
let toastT=null,undoFn=null;
function toast(m,undo){const t=$("#toast");$("#toast-t").textContent=m;undoFn=undo||null;$("#toast-u").hidden=!undo;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},undo?7000:3500)}
$("#toast-u").addEventListener("click",()=>{$("#toast").hidden=true;const f=undoFn;undoFn=null;if(f)f()});
$("#dock-btn").addEventListener("click",()=>{const p=M().filter(r=>!isDone(r));if(p.length){if(!visible().includes(curRow(p))){filter="todos";q="";fconta="";$("#q").value="";renderList()}}goNext()});

/* ---------- inclusão de lançamentos ---------- */
function propria(desc){
  const k=normKey(desc),n=normKey(S.empresa.nome),c=digits(S.empresa.cnpj);if(!k)return false;
  const p3=n.split(" ").slice(0,3).join(" "),ref=p3.length>=12?p3:n;
  return(ref.length>=8&&k.includes(ref))||(c.length===14&&digits(desc).includes(c))||/MESMA TITULARIDADE|CONTA DA PROPRIA EMPRESA/.test(k);
}
const MINI=new Set(["de","da","do","dos","das","e"]);
const tcase=s=>s.toLowerCase().split(" ").map((w,i)=>/^(ltda|me|epp|sa|s\.a\.?|eireli|mei)$/.test(w)?w.toUpperCase():(i&&MINI.has(w))?w:w.length<=2?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)).join(" ");
function autoName(r){
  const d=String(r.desc||"").replace(/^\d{2}\/\d{2} \d{2}:\d{2} (?:\d{11,14} )?/,"");let m,n="";
  if((m=d.match(/^(.+?) · (?:Transfer[êe]ncia|Pix|D[ée]bito|Cr[ée]dito|Pagamento)\b/i))&&!/^recebimento vendas/i.test(m[1]))n=m[1];
  else if((m=d.match(/^(?:Pix|Transfer[êe]ncia|TED|DOC|Compra)[^-]*- (?:\d{2}\/\d{2} \d{2}:\d{2} )?(?:\d{3} \d{4} )?(?:\d{11,14} )?(.+)$/i)))n=m[1];
  else if((m=d.match(/^(.+?) · (?:Pix|Transfer[êe]ncia|Compra)/i)))n=m[1];
  else if((m=d.match(/\bPIX\s+(?:ENVIADO|RECEBIDO|TRANSF\w*|QR\s*CODE)\s*(?:-|PARA|DE)?\s*([A-Za-zÀ-ÿ&.' ]{4,})/i)))n=m[1];
  else if((m=d.match(/\b(?:TED|DOC)\s+(?:ENVIADA?|RECEBIDA?)\s+([A-Za-zÀ-ÿ&.' ]{4,})/i)))n=m[1];
  else if((m=d.match(/\b(?:PAGAMENTO|PAGTO|PGTO)\.?\s+(?:DE\s+)?(?:BOLETO|T[ÍI]TULO)\s+([A-Za-zÀ-ÿ&.' ]{4,})/i)))n=m[1];
  if(propria(d))return"Mesma titularidade";
  n=n.replace(/\s+/g," ").trim();
  if(n.length<4||/^(pix|transfer|recebid|enviad)/i.test(n))return"";
  return tcase(n);
}
function suggest(r){
  if(r.cat)return;const t=tipoOf(r);
  if(propria(r.desc)&&(PREFS.cats[t]||[]).includes("Transferência entre contas")){r.cat="Transferência entre contas";if(!r.nome)r.nome="Mesma titularidade";r.auto="regra";return}
  for(const[re,rt,c]of RULES){if(t!==rt||!re.test(r.desc))continue;const cat=c instanceof RegExp?(PREFS.cats[t]||[]).find(x=>c.test(x)):(PREFS.cats[t]||[]).includes(c)?c:"";if(cat){r.cat=cat;r.auto="regra";return}}
}
function memoria(){const m={};for(const r of S.rows){if(!r.cat||r.duvida)continue;const k=tipoOf(r)+"|"+normKey(r.desc);(m[k]=m[k]||[]).push(r)}return m}
function learn(row,mem){
  const k=normKey(row.desc),l=k&&mem[tipoOf(row)+"|"+k];if(!l)return false;
  const mode=f=>{const c={};for(const r of l){const v=String(r[f]||"").trim();if(v)c[v]=(c[v]||0)+1}return Object.entries(c).sort((a,b)=>b[1]-a[1])};
  const cat=mode("cat"),nota=mode("nota"),nome=mode("nome");
  if(!cat.length)return false;
  row.cat=cat[0][0];if(nota.length)row.nota=nota[0][0];
  if(nome.length===1&&k.split(" ").length>=3)row.nome=nome[0][0];
  row.auto="memo";return true;
}
function prefill(row,mem){
  if(!row.cat&&!row.nota){if(!(mem&&learn(row,mem)))suggest(row)}
  if(!String(row.nome||"").trim())row.nome=autoName(row);
  if(row.cat&&!row.nota&&SEMNOTA.test(row.cat))row.nota="np";
}
const rowKey=r=>r.fitid?("F"+r.conta+"|"+r.fitid):(r.conta+"|"+r.data+"|"+Number(r.valor).toFixed(2)+"|"+normKey(r.desc));
function addRows(list,keepComp){
  // repetido = já existia antes desta importação (lançamentos iguais no mesmo dia dentro do mesmo extrato são mantidos)
  const have={};for(const r of S.rows){const k=rowKey(r);have[k]=(have[k]||0)+1}
  const mem=memoria(),meses={},novas=[];let add=0,dup=0;
  for(const r of list){
    if(!r.data||!isFinite(r.valor)||r.valor===0)continue;
    const k=rowKey(r);if(have[k]>0){have[k]--;dup++;continue}
    const row=Object.assign({id:uid(),nota:"",numNota:"",cat:"",nome:"",obs:""},r);prefill(row,mem);S.rows.push(row);novas.push(row);add++;
    const m=row.data.slice(0,7);meses[m]=(meses[m]||0)+1;
  }
  if(NOTAS.length&&novas.length)nfPass(novas,nfUsed());
  if(add&&!keepComp){const best=Object.keys(meses).sort((a,b)=>meses[b]-meses[a]||b.localeCompare(a))[0];if(best)S.empresa.competencia=best}
  save();filter="todos";CUR=null;renderNames();renderContas();renderList();
  return{add,dup};
}
/* extrato reimportado com descrição melhor: atualiza os lançamentos que tinham ficado só como "Saída"/"Entrada" */
function upgradeDesc(list){
  const used=new Set(),rest=[];let n=0;
  for(const r of list){
    const o=S.rows.find(x=>!used.has(x)&&x.conta===r.conta&&x.data===r.data&&Math.abs(x.valor-r.valor)<0.005&&/^(Sa[ií]da|Entrada)(\s|$)/i.test(x.desc)&&!/ · /.test(x.desc));
    if(o){used.add(o);o.desc=r.desc;if(!String(o.nome||"").trim())o.nome=autoName(o);if(!o.cat)suggest(o);n++}else rest.push(r);
  }
  return{rest,n};
}
function findConta(info){
  const acc=(info.chave||"").split("|").pop(),d=digits(acc);
  let c=S.contas.find(x=>x.chave&&x.chave===info.chave)||S.contas.find(x=>x.nome===info.nome)||(d.length>=5?S.contas.find(x=>digits(x.nome).includes(d)):null);
  if(!c)c=addConta(info.nome,info.chave);else if(!c.chave){c.chave=info.chave;save()}
  return c;
}

/* ---------- leitura de arquivos ---------- */
async function readText(file){const buf=await file.arrayBuffer();try{return new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(e){return new TextDecoder("windows-1252").decode(buf)}}
function parseNum(v){
  if(typeof v==="number")return v;let s=String(v??"").trim();if(!s)return NaN;let neg=false;
  if(/^\(.*\)$/.test(s)){neg=true;s=s.slice(1,-1)}if(/-/.test(s))neg=true;if(/\bD\s*$/i.test(s))neg=true;
  s=s.replace(/R\$|\s|[+-]|[DC]$/gi,"");const lc=s.lastIndexOf(","),ld=s.lastIndexOf(".");
  if(lc>-1&&ld>-1){s=lc>ld?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"")}
  else if(lc>-1){s=s.replace(/\./g,"").replace(",",".")}
  else if(ld>-1&&/^\d{1,3}(\.\d{3})+$/.test(s)){s=s.replace(/\./g,"")}
  const n=parseFloat(s);return isNaN(n)?NaN:(neg?-Math.abs(n):n);
}
function validISO(y,m,d){y=+y;m=+m;d=+d;if(y<100)y+=2000;if(m<1||m>12||d<1||d>31||y<1990||y>2100)return"";return`${y}-${pad(m)}-${pad(d)}`}
function parseDate(v,yF){
  if(typeof v==="number"&&v>20000&&v<90000){const p=XLSX.SSF.parse_date_code(v);return p?validISO(p.y,p.m,p.d):""}
  if(v instanceof Date&&!isNaN(v))return validISO(v.getFullYear(),v.getMonth()+1,v.getDate());
  const s=String(v??"").trim();let m;
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})/)))return validISO(m[1],m[2],m[3]);
  if((m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?/)))return validISO(m[3]||yF,m[2],m[1]);
  return"";
}
const fallbackYear=()=>{const c=S.empresa.competencia;return c?+c.slice(0,4):new Date().getFullYear()};

/* OFX */
function parseOFX(text){
  const tag=(b,n)=>{const m=b.match(new RegExp("<"+n+">([^<\\r\\n]*)","i"));return m?m[1].trim():""};
  const bank=tag(text,"BANKID"),branch=tag(text,"BRANCHID"),acct=tag(text,"ACCTID"),org=tag(text,"ORG");
  const bn=BANCOS[parseInt(bank,10)]||org||(bank?"Banco "+bank:"Banco");
  const nome=[bn,branch?"ag. "+branch:"",acct?"c/c "+acct:""].filter(Boolean).join(" · ");
  const rows=[];
  for(const part of text.split(/<STMTTRN>/i).slice(1)){
    const b=part.split(/<\/STMTTRN>/i)[0];const dt=tag(b,"DTPOSTED").slice(0,8);
    const data=dt.length===8?validISO(dt.slice(0,4),dt.slice(4,6),dt.slice(6,8)):"";
    const valor=parseFloat(tag(b,"TRNAMT").replace(",","."));
    const desc=[...new Set([tag(b,"MEMO"),tag(b,"NAME")].filter(Boolean))].join(" · ")||tag(b,"TRNTYPE");
    rows.push({data,valor:Math.round(valor*100)/100,desc,fitid:tag(b,"FITID")});
  }
  return{conta:{nome,chave:(bank||org)+"|"+acct},rows};
}

/* PDF */
function loadScript(src){return new Promise((ok,err)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>err(new Error("Falha ao carregar "+src));document.head.appendChild(s)})}
let pdfReady=null,xlsxReady=null;
function ensureXLSX(){
  if(window.XLSX)return Promise.resolve();
  if(!xlsxReady)xlsxReady=(async()=>{for(const u of["https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"]){try{await loadScript(u);if(window.XLSX)return}catch(e){}}
    xlsxReady=null;throw new Error("não foi possível carregar o leitor de planilhas. Verifique a internet e recarregue a página (Ctrl+F5).")})();
  return xlsxReady;
}
const PDF_SRC=[["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"],
  ["https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js","https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"],
  ["assets/lib/pdf.min.js","assets/lib/pdf.worker.min.js"]];
function loadPdfJs(){
  if(!pdfReady)pdfReady=(async()=>{
    for(const[lib,worker]of PDF_SRC){
      try{if(!window.pdfjsLib)await loadScript(lib);if(!window.pdfjsWorker)await loadScript(worker);if(window.pdfjsLib&&window.pdfjsWorker)return}catch(e){console.warn(e.message)}
    }
    pdfReady=null;throw new Error("não foi possível carregar o leitor de PDF. Verifique a internet e recarregue a página (Ctrl+F5).");
  })();
  return pdfReady;
}
let lastPdfRaw=null;
async function pdfLines(file){
  await loadPdfJs();
  const pdf=await window.pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  const lines=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await (await pdf.getPage(p)).getTextContent();
    const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({x:i.transform[4],y:i.transform[5],w:i.width,h:i.height,s:i.str}));
    items.sort((a,b)=>b.y-a.y||a.x-b.x);let cur=null;
    for(const it of items){if(!cur||Math.abs(cur.y-it.y)>3){cur={page:p,y:it.y,items:[]};lines.push(cur)}cur.items.push(it)}
  }
  for(const l of lines){l.items.sort((a,b)=>a.x-b.x);let t="",end=null;for(const it of l.items){if(end!==null&&it.x-end>1)t+=it.x-end>12?"   ":" ";t+=it.s;end=it.x+it.w}l.text=t.replace(/\s+$/,"")}
  lastPdfRaw=lines;
  return lines.map(l=>l.text);
}
/* Extratos em colunas com valor "1.234,56 (+)" / "(-)" e histórico em várias linhas (ex.: Banco do Brasil).
   Cada lançamento é ancorado na linha do valor; as linhas do histórico vão para o valor mais próximo. */
function parseColumnsPDF(raw,yF){
  const VAL=/(\d{1,3}(?:\.\d{3})*,\d{2})\s*\(\s*([+-])\s*\)/;
  if(raw.filter(l=>VAL.test(l.text)).length<3)return null;
  const hdr=raw.find(l=>/Hist[oó]rico/i.test(l.text)&&/Valor/i.test(l.text));
  const histX=hdr?(hdr.items.find(i=>/Hist[oó]rico/i.test(i.s))||{x:0}).x-6:0;
  const out=[];
  const pages=[...new Set(raw.map(l=>l.page))];
  for(const pg of pages){
    const L=raw.filter(l=>l.page===pg);
    const ph=L.find(l=>/Hist[oó]rico/i.test(l.text)&&/Valor/i.test(l.text));
    const topY=ph?ph.y:Infinity;
    const body=L.filter(l=>l.y<topY-2);
    const anchors=body.filter(l=>VAL.test(l.text)).map(l=>({l,y:l.y,parts:[],date:""}));
    if(!anchors.length)continue;
    const near=y=>{let b=null,d=1e9;for(const a of anchors){const k=Math.abs(a.y-y);if(k<d){d=k;b=a}}return d<=13?b:null};
    for(const l of body){
      const a=near(l.y);if(!a)continue;
      for(const it of l.items){
        const t=it.s.trim();if(!t)continue;
        const dm=t.match(/^(\d{2})\/(\d{2})\/(\d{2,4})$/);
        if(dm&&it.x<histX){if(l.y>=a.y-1&&!a.date)a.date=dm[0];continue}
        if(VAL.test(t)&&l===a.l)continue;
        if(it.x>=histX)a.parts.push({y:l.y,x:it.x,t:t.replace(VAL,"").trim()});
      }
    }
    for(const a of anchors){
      const m=a.l.text.match(VAL);
      if(!a.date){const above=body.filter(l=>l.y>a.y&&l.y-a.y<13&&/^\d{2}\/\d{2}\/\d{2,4}/.test(l.text.trim()));if(above.length)a.date=above[0].text.trim().split(/\s/)[0]}
      const dd=(a.date||"").match(/(\d{2})\/(\d{2})\/(\d{2,4})/);const data=dd?validISO(dd[3].length===4?dd[3]:yF,dd[2],dd[1]):"";
      const desc=a.parts.sort((p,q)=>q.y-p.y||p.x-q.x).map(p=>p.t).filter(Boolean).join(" - ").replace(/\s{2,}/g," ").trim();
      if(!data||!desc||/^\s*(saldo|s\s*a\s*l\s*d\s*o)\b|\bsaldo\s+(anterior|do\s+dia|final|atual|dispon[ií]vel|bloqueado|total)\b/i.test(desc))continue;
      out.push({data,valor:(m[2]==="-"?-1:1)*parseNum(m[1]),desc});
    }
  }
  return out;
}
const MONEY=/(^|\s)([-+])?\s?(?:R\$\s?)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+,\d{2})(?:\s?([-+]|[DC])(?=\s|$|\*))?/g;
const DEB=/\b(PAG|PGTO|PAGTO|PAGAMENTO|DEB|D[EÉ]BITO|TARIFA|TAR|SAQUE|ENVIAD[OA]?|ENVIO|COMPRA|IOF|JUROS|APLIC|EMITID[OA])/i;
const CRED=/\b(RECEB|RECEBID[OA]|CRED|CR[EÉ]DITO|DEP[OÓ]SITO|RESGATE|RENDIMENTO|ESTORNO|DEVOLU)/i;
const MESES={janeiro:1,fevereiro:2,"março":3,marco:3,abril:4,maio:5,junho:6,julho:7,agosto:8,setembro:9,outubro:10,novembro:11,dezembro:12,jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12};
function lineDate(line,yF){
  let m=line.match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?(?=\s|$)/);
  if(m){const d=validISO(m[3]||yF,m[2],m[1]);if(d)return{date:d,len:m[0].length}}
  m=line.match(/^(\d{1,2})\s+de\s+([A-Za-zÀ-ÿ]+)\s+de\s+(\d{4})/i)||line.match(/^(\d{1,2})[\s\/\-]+([A-Za-zÀ-ÿ]{3,9})\.?(?:[\s\/\-]+(\d{2,4}))?(?=\s|$)/i);
  if(m){const mo=MESES[m[2].toLowerCase()];if(mo){const d=validISO(m[3]||yF,mo,m[1]);if(d)return{date:d,len:m[0].length}}}
  return null;
}
function moneyTokens(line){const vals=[];let m;MONEY.lastIndex=0;while((m=MONEY.exec(line)))vals.push({sign:m[2]||"",num:m[3],suf:m[4]||"",raw:m[0]});return vals}
function docCnpj(all){const m=all.match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/g);return m?[...new Set(m.map(digits))]:[]}
function pdfConta(all){
  const flat=all.replace(/\s+/g," ");
  const ag=flat.match(/Ag[êe]ncia\s*:?\s*([\d][\d.\-]*)/i),cc=flat.match(/Conta(?:\s+Corrente)?\s*:?\s*([\d][\d.\-]{3,})/i);
  if(!cc)return null;
  let banco="";const up=flat.toUpperCase();
  if(/BANCO DO BRASIL|\bBB (RENDE|GIRO|SEGURO|CONS[OÓ]RCIO|CR[EÉ]DITO)|OUROCARD/.test(up))banco="Banco do Brasil";
  else{let best=0;for(const n of Object.values(BANCOS)){const k=(up.match(new RegExp("(^|[^A-Z0-9])"+n.toUpperCase().replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?![A-Z0-9])","g"))||[]).length;if(k>best){best=k;banco=n}}}
  return{nome:[banco||"Banco",ag?"ag. "+ag[1]:"","c/c "+cc[1]].filter(Boolean).join(" · "),chave:"pdf|"+digits(cc[1])};
}
/* Extratos em blocos: DATA | TIPO | DESCRIÇÃO | VALOR | SALDO | CONTRAPARTE, com o nome em várias linhas
   acima e abaixo da linha do valor (ex.: Stone / Ton). Cada bloco é separado por um espaço vertical maior. */
function parseBlocksPDF(raw,all){
  const isH=l=>/DESCRI[ÇC][ÃA]O/i.test(l.text)&&/CONTRAPARTE/i.test(l.text)&&/VALOR/i.test(l.text);
  if(!raw.some(isH))return null;
  const isA=l=>/^\d{2}\/\d{2}\/\d{2,4}\s+(Sa[ií]da|Entrada)\b/i.test(l.text.trim());
  const out=[];
  for(const pg of[...new Set(raw.map(l=>l.page))]){
    const L=raw.filter(l=>l.page===pg),h=L.find(isH);if(!h)continue;
    const hx=re=>{const i=h.items.find(i=>re.test(i.s));return i?i.x:null};
    const xD=hx(/DESCRI/i),xV=hx(/VALOR/i),xS=hx(/SALDO/i),xC=hx(/CONTRAPARTE/i);
    if(xD==null||xV==null||xC==null||!(xD<xV&&xV<xC))return null;
    const body=L.filter(l=>l.y<h.y-2).sort((a,b)=>b.y-a.y);
    const anchors=body.filter(isA);if(!anchors.length)continue;
    const gaps=[];for(let i=1;i<body.length;i++)gaps.push(body[i-1].y-body[i].y);
    const hs=body.flatMap(l=>l.items.map(i=>i.h||0)).filter(h=>h>3).sort((a,b)=>a-b),lim=hs.length?hs[Math.floor(hs.length/2)]*1.7:18;
    const blocks=[];let cur=[];body.forEach((l,i)=>{if(i&&gaps[i-1]>lim){blocks.push(cur);cur=[]}cur.push(l)});blocks.push(cur);
    const groups=new Map(anchors.map(a=>[a,[]]));
    for(const b of blocks){const as=b.filter(isA);if(!as.length)continue;
      for(const l of b){let best=as[0];for(const a of as)if(Math.abs(a.y-l.y)<Math.abs(best.y-l.y))best=a;groups.get(best).push(l)}}
    for(const[a,ls]of groups){
      const m=a.text.trim().match(/^(\d{2})\/(\d{2})\/(\d{2,4})\s+(Sa[ií]da|Entrada)/i);
      const data=validISO(m[3],m[2],m[1]);
      const vm=a.items.filter(i=>i.x>=xV-8&&i.x<(xS!=null?xS:xC)-8).map(i=>i.s).join(" ").match(/(\d{1,3}(?:\.\d{3})*,\d{2})/);
      if(!data||!vm)continue;
      const clean=s=>s.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\ue000-\uf8ff]/g," ").replace(/\s+/g," ").trim();
      const col=(lo,hi)=>ls.map(l=>({y:l.y,t:clean(l.items.filter(i=>i.x>=lo&&i.x<hi).map(i=>i.s).join(" "))})).filter(p=>p.t).sort((p,q)=>q.y-p.y).map(p=>p.t);
      const d=col(xD-8,xV-8),c=col(xC-8,1e9);
      const desc=(d.length>1?d.slice(0,-1).join(" ")+" · "+d[d.length-1]:d.join(" ")).replace(/\s{2,}/g," ").trim();
      out.push({data,valor:(/^s/i.test(m[4])?-1:1)*parseNum(vm[1]),desc:desc||m[4],contra:c.join(" ").replace(/\s{2,}/g," ").trim()});
    }
  }
  if(!out.length)return null;
  const f=all.replace(/\s+/g," "),cm=f.match(/Ag[êe]ncia\s+Conta\s+(.+?)\s+(\d{3,5})\s+(\d[\d.\-]{4,})/i);
  out.conta=cm?{nome:`${/stone/i.test(cm[1])?"Stone":cm[1].split(" ").slice(0,2).join(" ")} · ag. ${cm[2]} · c/c ${cm[3]}`,chave:"pdf|"+digits(cm[3])}:pdfConta(all);
  out.cnpjDoc=docCnpj(all);out.blocks=true;
  return out;
}
function bancoCurto(s){
  const u=" "+normKey(s)+" ";if(/ NU PAGAMENTOS /.test(u))return"Nubank";
  for(const n of Object.values(BANCOS)){const k=normKey(n);if(k.length>=3&&u.includes(" "+k+" "))return n}
  return"";
}
async function parsePDF(file){
  const texts=await pdfLines(file);const all=texts.join("\n");
  if(all.replace(/\s/g,"").length<30)throw new Error("Este PDF não tem texto legível (provavelmente é uma imagem escaneada). Peça ao banco o extrato em OFX ou Excel.");
  const ym=all.match(/\b\d{2}\/\d{2}\/(20\d{2})\b/)||all.match(/\bde\s+(20\d{2})\b/);const yF=ym?+ym[1]:fallbackYear();
  const blk=parseBlocksPDF(lastPdfRaw||[],all);if(blk)return blk;
  const cols=parseColumnsPDF(lastPdfRaw||[],yF);
  if(cols&&cols.length){cols.conta=pdfConta(all);cols.cnpjDoc=docCnpj(all);return cols}
  // Como o banco indica saída? Sinal de menos (ex.: -R$ 200,00) ou letras D/C.
  let minus=0,dc=0;for(const t of texts)for(const v of moneyTokens(t)){if(v.sign==="-"||v.suf==="-")minus++;if(/^[DC]$/i.test(v.suf))dc++}
  const unsignedIsCredit=minus>0&&dc===0;
  const out=[];let lastDate="",pendDesc="";
  for(const raw of texts){
    let line=raw.trim();let date="";
    const ld=lineDate(line,yF);if(ld){date=ld.date;line=line.slice(ld.len).trim()}
    const vals=moneyTokens(line);
    let desc=line;for(const v of vals)desc=desc.replace(v.raw.trim(),"");
    desc=desc.replace(/["“”]/g,"").replace(/\s{2,}/g," ").replace(/^[\s\-|*:]+|[\s\-|*:]+$/g,"").trim();
    if(date&&!vals.length){lastDate=date;pendDesc=desc;continue}
    if(!vals.length)continue;
    if(!date){if(!lastDate)continue;date=lastDate}else lastDate=date;
    if(!desc&&pendDesc)desc=pendDesc;pendDesc="";
    if(!desc||/^\s*(saldo|s\s*a\s*l\s*d\s*o)\b|\bsaldo\s+(anterior|do\s+dia|final|atual|dispon[ií]vel|bloqueado|total)\b/i.test(desc)||/^\s*(total|limite)\b/i.test(desc))continue;
    const v=vals[0];const n=parseNum(v.num);let sign=0;
    if(v.sign==="-"||v.suf==="-"||/^D$/i.test(v.suf))sign=-1;else if(v.sign==="+"||v.suf==="+"||/^C$/i.test(v.suf))sign=1;
    if(!sign)sign=unsignedIsCredit?1:DEB.test(desc)?-1:CRED.test(desc)?1:-1;
    out.push({data:date,valor:sign*Math.abs(n),desc});
  }
  out.conta=pdfConta(all);out.cnpjDoc=docCnpj(all);
  return out;
}

/* Planilha / CSV */
let mapCtx=null;
const KW={data:/^(data|dt\.?|date)\b|data\s+(do\s+)?(lan|mov)/i,desc:/hist[oó]rico|descri|lan[cç]amento|memo|detalhe|estabelec/i,valor:/^valor(\s*\(r\$\))?$|^valor\s+(do\s+)?lan|montante|quantia|^amount$/i,deb:/d[eé]bito|sa[ií]da/i,cred:/cr[eé]dito|entrada/i,dc:/^(d\/c|c\/d|natureza|tipo)$/i};
async function parseSheet(file){
  await ensureXLSX();
  const ext=file.name.split(".").pop().toLowerCase();let wb;
  if(ext==="csv"||ext==="txt"){const text=await readText(file);const first=text.split(/\r?\n/).slice(0,10).join("\n");const cnt=c=>first.split(c).length;
    const FS=[";","\t",","].sort((a,b)=>cnt(b)-cnt(a))[0];wb=XLSX.read(text,{type:"string",raw:true,FS})}
  else wb=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:"array"});
  if(wb.SheetNames.includes("Lançamentos")){const aoa=XLSX.utils.sheet_to_json(wb.Sheets["Lançamentos"],{header:1,raw:true,defval:""});if(aoa[0]&&aoa[0].includes("Possui nota?"))return restore(wb,aoa)}
  let best=null;for(const n of wb.SheetNames){const a=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""});if(!best||a.length>best.length)best=a}
  const aoa=(best||[]).filter(r=>r.some(c=>String(c).trim()!==""));if(!aoa.length)throw new Error("A planilha está vazia.");
  let hi=-1;
  for(let i=0;i<Math.min(40,aoa.length);i++){const cells=aoa[i].map(c=>String(c).trim());if(cells.some(c=>KW.data.test(c))&&cells.filter(c=>Object.values(KW).some(re=>re.test(c))).length>=2){hi=i;break}}
  const width=Math.max(...aoa.slice(0,60).map(r=>r.length));
  const heads=[];for(let c=0;c<width;c++){const h=hi>=0?String(aoa[hi][c]??"").trim():"";heads.push(h||("Coluna "+XLSX.utils.encode_col(c)))}
  const data=aoa.slice(hi+1);
  const pick=re=>{const i=heads.findIndex(h=>re.test(h));return i<0?"":String(i)};
  const sel={data:pick(KW.data),desc:pick(KW.desc),valor:pick(KW.valor),deb:pick(KW.deb),cred:pick(KW.cred),dc:pick(KW.dc)};
  if(sel.valor!==""){sel.deb="";sel.cred=""}
  if(sel.data===""){for(let c=0;c<width;c++){if(data.slice(0,8).filter(r=>parseDate(r[c],2000)).length>=3){sel.data=String(c);break}}}
  mapCtx={heads,data,file:file.name,conta:pdfConta(aoa.slice(0,Math.max(hi,0)+1).concat(aoa.slice(0,12)).map(r=>r.join(" ")).join(" "))};
  const opts=`<option value="">(nenhuma)</option>`+heads.map((h,i)=>`<option value="${i}">${esc(h)}</option>`).join("");
  const ids={data:"m-data",desc:"m-desc",valor:"m-valor",deb:"m-deb",cred:"m-cred",dc:"m-dc"};
  for(const k in ids){const s=$("#"+ids[k]);s.innerHTML=opts;s.value=sel[k]}
  $("#map-title").innerHTML=`<b>${esc(file.name)}</b>: confira quais colunas correspondem a data, descrição e valor. Use "Valor (único)" quando houver uma só coluna com sinal, ou "Débito" e "Crédito" quando forem separadas.`;
  $("#map-prev").innerHTML=`<tr>${heads.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>`+data.slice(0,6).map(r=>`<tr>${heads.map((_,i)=>`<td>${esc(r[i])}</td>`).join("")}</tr>`).join("");
  $("#map").hidden=false;showStatus("Planilha carregada. Confirme as colunas abaixo.");
  return new Promise(res=>{mapCtx.done=res});
}
$("#map-cancel").addEventListener("click",()=>{$("#map").hidden=true;if(mapCtx&&mapCtx.done)mapCtx.done(null);mapCtx=null;$("#status").hidden=true});
$("#map-ok").addEventListener("click",()=>{
  if(!mapCtx)return;const g=id=>$("#"+id).value===""?-1:+$("#"+id).value;
  const c={data:g("m-data"),desc:g("m-desc"),valor:g("m-valor"),deb:g("m-deb"),cred:g("m-cred"),dc:g("m-dc")};
  if(c.data<0||(c.valor<0&&c.deb<0&&c.cred<0)){showStatus("Escolha pelo menos a coluna de Data e a de Valor (ou Débito/Crédito).","warn");return}
  const yF=fallbackYear(),out=[];
  for(const r of mapCtx.data){
    const data=parseDate(r[c.data],yF);if(!data)continue;let valor;
    if(c.valor>=0)valor=parseNum(r[c.valor]);
    else{const d=c.deb>=0?parseNum(r[c.deb]):NaN,cr=c.cred>=0?parseNum(r[c.cred]):NaN;
      if(isFinite(cr)&&cr!==0)valor=Math.abs(cr);else if(isFinite(d)&&d!==0)valor=-Math.abs(d);else continue}
    if(!isFinite(valor))continue;
    if(c.dc>=0){const n=String(r[c.dc]).trim().toUpperCase();if(n.startsWith("D"))valor=-Math.abs(valor);else if(n.startsWith("C"))valor=Math.abs(valor)}
    const desc=c.desc>=0?String(r[c.desc]).trim():"";if(/saldo/i.test(desc))continue;
    out.push({data,valor:Math.round(valor*100)/100,desc:desc||"(sem descrição)"});
  }
  out.conta=mapCtx.conta;$("#map").hidden=true;const done=mapCtx.done;mapCtx=null;done(out);
});
function restore(wb,aoa){
  if(wb.Sheets["Empresa"]){
    const e=XLSX.utils.sheet_to_json(wb.Sheets["Empresa"],{header:1,raw:false,defval:""});
    const get=k=>{const row=e.find(x=>x[0]===k);return row?String(row[1]):""};
    const cn=digits(get("CNPJ"));
    if(LOCKED&&cn&&cn!==digits(S.empresa.cnpj))throw new Error("Esta planilha é de outra empresa (CNPJ diferente). Ela não foi importada.");
    if(!LOCKED){S.empresa.nome=S.empresa.nome||get("Empresa");S.empresa.cnpj=S.empresa.cnpj||get("CNPJ")}
    const comp=get("Competência").match(/(\d{2})\/(\d{4})/);if(comp)S.empresa.competencia=`${comp[2]}-${comp[1]}`;
    renderEmpresa();
  }
  const h=aoa[0].map(String),ix=n=>h.indexOf(n);
  const I={data:ix("Data"),desc:ix("Descrição do extrato"),valor:ix("Valor"),nota:ix("Possui nota?"),num:ix("Nº da nota"),cat:ix("Categoria"),nome:ix("Fornecedor / Cliente"),obs:ix("Observação"),conta:ix("Conta")};
  const out=[],antiga=ix("Movimentação interna")<0;
  for(const r of aoa.slice(1)){
    const data=parseDate(r[I.data],fallbackYear()),valor=parseNum(r[I.valor]);if(!data||!isFinite(valor))continue;
    const nt=String(r[I.nota]||"").toLowerCase();const cnome=String(I.conta>=0?r[I.conta]:"").trim()||"Conta principal";
    let ct=S.contas.find(c=>c.nome===cnome);if(!ct)ct=addConta(cnome);
    out.push({data,valor,desc:String(r[I.desc]||""),nota:nt.startsWith("s")?"sim":/aplica|precisa/.test(nt)?"np":nt.startsWith("n")?"nao":"",duvida:/d[úu]vida/i.test(String(r[ix("Situação")]||"")),numNota:String(r[I.num]??""),cat:String(r[I.cat]||""),nome:String(r[I.nome]||""),obs:String(r[I.obs]||""),conta:ct.id});
    const z=out[out.length-1];if(antiga&&z.nota==="nao"&&SEMNOTA.test(z.cat))z.nota="np";
  }
  out.restored=true;return out;
}

async function handleFiles(files){
  for(const f of files){
    const ext=f.name.split(".").pop().toLowerCase();
    try{
      let list,note="",up=0;
      if(ext==="ofx"||ext==="qfx"){const o=parseOFX(await readText(f));const c=findConta(o.conta);o.rows.forEach(r=>r.conta=c.id);list=o.rows;note=` Conta: ${esc(c.nome)}.`}
      else if(ext==="pdf"){showStatus(`Lendo ${esc(f.name)}…`);list=await parsePDF(f);let cid;
        if(list.conta){cid=findConta(list.conta).id}else cid=importConta();
        list.forEach(r=>{r.conta=cid;if(r.contra&&propria(r.desc)){const b=bancoCurto(r.contra);r.desc=`Conta da própria empresa${b?" ("+b+")":""} · ${r.desc.split(" · ").pop()}`}delete r.contra});
        note=` Conta: ${esc(contaNome(cid))}. Leitura de PDF: confira datas e valores${list.blocks?"":"; se um lançamento vier como saída sendo entrada (ou o contrário), use \"inverter\""}.`;
        if(list.blocks){const meta={cnpjDoc:list.cnpjDoc},u=upgradeDesc(list);up=u.n;list=Object.assign(u.rest,meta)}
        if(LOCKED&&list.cnpjDoc&&list.cnpjDoc.length&&!list.cnpjDoc.includes(digits(S.empresa.cnpj)))note+=" <b>Atenção:</b> o CNPJ que aparece neste extrato não é o desta empresa. Confira se o arquivo é o correto.";}
      else if(["xlsx","xls","xlsm","ods","csv","txt"].includes(ext)){list=await parseSheet(f);if(!list)continue;
        if(list.restored)note=" Classificação anterior restaurada.";else{let cid;if(list.conta){cid=findConta(list.conta).id}else cid=importConta();list.forEach(r=>r.conta=cid);note=` Conta: ${esc(contaNome(cid))}.`}}
      else{showStatus(`Formato não reconhecido: ${esc(f.name)}. Use OFX, Excel, CSV ou PDF.`,"warn");continue}
      if(up){note+=` ${up} lançamento${up>1?"s":""} que estava${up>1?"m":""} sem descrição agora mostra${up>1?"m":""} o nome completo.`;save();renderNames();renderList()}
      if(!list.length&&!up){showStatus(`Nenhum lançamento encontrado em ${esc(f.name)}.`,"warn");continue}
      const{add,dup}=addRows(list,!!list.restored);
      showStatus(`<b>${esc(f.name)}</b>: ${!add&&up?"nenhum lançamento novo":add+" lançamento"+(add!==1?"s":"")+" importado"+(add!==1?"s":"")}${dup?`, ${dup} repetido${dup>1?"s":""} ignorado${dup>1?"s":""}`:""}.${note}`,ext==="pdf"?"warn":"ok");
    }catch(err){console.error(err);showStatus(`Não foi possível ler ${esc(f.name)}: ${esc(err.message||err)}`,"warn")}
  }
}
$("#file").addEventListener("change",e=>{handleFiles([...e.target.files]);e.target.value=""});
const drop=$("#drop");
["dragenter","dragover"].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add("over")}));
["dragleave","drop"].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove("over")}));
drop.addEventListener("drop",e=>{if(e.dataTransfer.files.length)handleFiles([...e.dataTransfer.files])});

$("#n-add").addEventListener("click",()=>{
  const data=$("#n-data").value,desc=$("#n-desc").value.trim();let v=parseNum($("#n-valor").value);
  if(!data||!desc||!isFinite(v)||!v){showStatus("Para adicionar, preencha data, descrição e valor.","warn");return}
  v=Math.abs(v)*($("#n-tipo").value==="pag"?-1:1);const cid=$("#n-conta").value||importConta();
  addRows([{data,desc,valor:v,conta:cid}]);$("#n-desc").value="";$("#n-valor").value="";showStatus("Lançamento adicionado.","ok");
});
const clr=$("#btn-clear");
clr.addEventListener("click",()=>{
  const txt="Apagar lançamentos deste mês";
  if(!clr.dataset.confirm){clr.dataset.confirm="1";clr.textContent=`Confirmar: apagar ${M().length} lançamento(s) de ${mesLabel(S.empresa.competencia).toLowerCase()}`;setTimeout(()=>{delete clr.dataset.confirm;clr.textContent=txt},4000);return}
  delete clr.dataset.confirm;clr.textContent=txt;const del=new Set(M());S.rows=S.rows.filter(r=>!del.has(r));S.empresa.competencia="";OPEN.clear();CUR=null;
  const ms=S.rows.map(r=>(r.data||"").slice(0,7)).sort();if(ms.length)S.empresa.competencia=ms[ms.length-1];
  save();renderNames();renderContas();renderList();$("#status").hidden=true;
});

/* ---------- resumo e exportação ---------- */
const compLabel=()=>{const c=S.empresa.competencia;return c?`${c.slice(5,7)}/${c.slice(0,4)}`:""};
function summaryText(){
  const rows=M(),done=rows.filter(isDone).length,duv=rows.filter(r=>r.duvida).length,T=totais(rows);
  const L=[`Extrato Fácil – ${S.empresa.nome||"Empresa"}${S.empresa.cnpj?" ("+cnpjFmt(S.empresa.cnpj)+")":""}`,`Mês: ${compLabel()||"todos"}`];
  const cs=S.contas.filter(c=>rows.some(r=>r.conta===c.id));if(cs.length)L.push(`Contas: ${cs.map(c=>c.nome).join("; ")}`);
  L.push(`Lançamentos: ${rows.length} (${done} respondidos, ${rows.length-done} pendentes${duv?`, ${duv} com dúvida`:""})`,
    `Recebimentos: ${brl.format(T.ent)}`,`Pagamentos: ${brl.format(T.sai)}`);
  if(T.nMov)L.push(`Fora da conta acima (não é receita nem despesa): aplicações ${brl.format(T.apl)}, resgates ${brl.format(T.res)}, transferências entre contas ${brl.format(T.trS+T.trE)}`);
  L.push(`Sem nota fiscal: ${T.nSn} lançamento(s), ${brl.format(T.sn)}`);
  return L.join("\n");
}
function renderSummary(){
  $("#sumtxt").textContent=summaryText();
  const rows=M(),pend=rows.filter(r=>!isDone(r)).length,duv=rows.filter(r=>r.duvida).length;
  $("#p-exp").classList.toggle("ready",!pend&&rows.length>0);
  $("#h-exp-t").textContent=pend||!rows.length?"Enviar ao contador":"Tudo pronto! Agora é só enviar";
  $("#exp-p").textContent=pend?`Ainda falta${pend>1?"m":""} ${pend} resposta${pend>1?"s":""}. Você pode enviar assim mesmo: os pendentes vão em uma aba separada e o escritório confirma com você.`
    :`A planilha de ${mesLabel(S.empresa.competencia).toLowerCase()} leva os lançamentos identificados, os resumos e a lista do que está sem nota.`+(duv?` ${duv} ficou${duv>1?"ram":""} como dúvida, e o escritório confirma com você.`:"");
  $("#exp-after").hidden=!!pend||!rows.length;
}
$("#btn-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(summaryText());showExp("Resumo copiado.","ok")}catch(e){const r=document.createRange();r.selectNodeContents($("#sumtxt"));const s=getSelection();s.removeAllRanges();s.addRange(r);showExp("Texto selecionado. Use Ctrl+C para copiar.","")}});
function showExp(msg,kind){const w=$("#exp-warn");w.hidden=false;w.className="status"+(kind?" "+kind:"");w.innerHTML=msg}
const serial=iso=>{const[y,m,d]=iso.split("-").map(Number);return(Date.UTC(y,m-1,d)-Date.UTC(1899,11,30))/86400000};
function buildWorkbook(){
  const wb=XLSX.utils.book_new();const rows=[...M()].sort((a,b)=>(a.data||"").localeCompare(b.data||""));
  const H=["Data","Descrição do extrato","Tipo","Valor","Possui nota?","Nº da nota","Categoria","Fornecedor / Cliente","Observação","Situação","Conta","Movimentação interna","Nota no XML (escritório)"];
  const usedNF=NOTAS.length?nfUsed():new Set(),xml=new Map();
  if(NOTAS.length)for(const r of[...S.rows].sort((a,b)=>(a.data||"").localeCompare(b.data||""))){
    if(r.nfKey){const ps=rowKeys(r).map(nfPart).filter(Boolean);if(ps.length)xml.set(r,ps)}
    else if(!isNeutra(r)){const p=nfBest(r,usedNF,true),ps=p?[p]:nfCombo(r,usedNF);if(ps){for(const x of ps)usedNF.add(x.key);xml.set(r,ps)}}}
  const sit=r=>r.duvida?"Dúvida":isDone(r)?"Classificado":"Pendente";
  const line=r=>[serial(r.data),r.desc,tipoOf(r)==="pag"?"Pagamento":"Recebimento",r.valor,r.nota==="sim"?"Sim":r.nota==="nao"?"Não":r.nota==="np"?"Não se aplica":"",r.numNota,r.cat,r.nome,r.obs,sit(r),contaNome(r.conta),isNeutra(r)?"Sim":"",xml.has(r)?xml.get(r).map(p=>p.nf.n+(p.parc?" ("+p.parc+")":"")).join(", "):""];
  const sheet=(list,name)=>{const ws=XLSX.utils.aoa_to_sheet([H,...list.map(line)]);
    for(let i=1;i<=list.length;i++){const a=ws["A"+(i+1)];if(a)a.z="dd/mm/yyyy";const v=ws["D"+(i+1)];if(v)v.z="#,##0.00;[Red]-#,##0.00"}
    ws["!cols"]=[12,46,13,14,13,12,30,32,30,13,30,14,16].map(w=>({wch:w}));ws["!autofilter"]={ref:"A1:M"+(list.length+1)};XLSX.utils.book_append_sheet(wb,ws,name)};
  sheet(rows,"Lançamentos");
  const g={};
  for(const r of rows){const t=isNeutra(r)?"mov":tipoOf(r),c=(r.cat||"(sem categoria)")+(t==="mov"?(r.valor>0?" (entrada)":" (saída)"):"");const k=t+"|"+c;g[k]=g[k]||{t,c,n:0,tot:0,cn:0,sn:0,pd:0};const o=g[k];o.n++;o.tot+=Math.abs(r.valor);if(r.nota==="sim")o.cn+=Math.abs(r.valor);else if(r.nota==="nao")o.sn+=Math.abs(r.valor);else if(!r.nota)o.pd+=Math.abs(r.valor)}
  const res=[["Tipo","Categoria","Qtde","Total","Com nota","Sem nota","Nota não informada"]];
  const TN={rec:["Recebimento","Total recebimentos"],pag:["Pagamento","Total pagamentos"],mov:["Movimentação interna","Total movimentação interna"]};
  for(const t of["rec","pag","mov"]){const list=Object.values(g).filter(o=>o.t===t).sort((a,b)=>b.tot-a.tot);
    if(t==="mov"&&list.length)res.push(["Aplicações, resgates e transferências entre contas da própria empresa: não entram nos totais de recebimentos e pagamentos."]);
    for(const o of list)res.push([TN[t][0],o.c,o.n,o.tot,o.cn,o.sn,o.pd]);
    if(list.length)res.push([TN[t][1],"",list.reduce((a,o)=>a+o.n,0),list.reduce((a,o)=>a+o.tot,0),list.reduce((a,o)=>a+o.cn,0),list.reduce((a,o)=>a+o.sn,0),list.reduce((a,o)=>a+o.pd,0)]);res.push([])}
  const wr=XLSX.utils.aoa_to_sheet(res);for(const addr in wr){if(addr[0]==="!")continue;if(/^[D-G]\d+$/.test(addr)&&typeof wr[addr].v==="number")wr[addr].z="#,##0.00"}
  wr["!cols"]=[24,40,8,15,15,15,18].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,wr,"Resumo por categoria");
  const rc=[["Conta","Lançamentos","Entradas no extrato","Saídas no extrato","Saldo do período","Recebimentos (sem aplicações e transferências)","Pagamentos (sem aplicações e transferências)","Pendentes"]];
  for(const c of S.contas){const l=rows.filter(r=>r.conta===c.id);if(!l.length)continue;const t=totais(l);rc.push([c.nome,l.length,t.extE,t.extS,t.extE-t.extS,t.ent,t.sai,l.filter(r=>!isDone(r)).length])}
  const wc=XLSX.utils.aoa_to_sheet(rc);for(const addr in wc){if(/^[C-G]\d+$/.test(addr)&&typeof wc[addr].v==="number")wc[addr].z="#,##0.00;[Red]-#,##0.00"}
  wc["!cols"]=[40,12,18,18,16,26,26,10].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,wc,"Resumo por banco");
  sheet(rows.filter(r=>r.nota==="nao"),"Sem nota");
  const pend=rows.filter(r=>!isDone(r)||r.duvida);if(pend.length)sheet(pend,"Pendentes");
  if(NOTAS.length){
    const comp=S.empresa.competencia,nl=[["Tipo","Nº da nota","Emissão","Fornecedor / Cliente","CNPJ","Valor da nota","Parcela","Vencimento","Valor da parcela"]];
    for(const nf of[...NOTAS].sort((a,b)=>a.d.localeCompare(b.d)))for(const p of nfCanon(nf)){
      if(usedNF.has(p.key)||usedNF.has(nf.k+"#T"))continue;
      if(comp&&!nf.d.startsWith(comp)&&!String(p.venc).startsWith(comp))continue;
      nl.push([nf.t==="E"?"Entrada":"Saída",nf.n,serial(nf.d),nf.x,cnpjFmt(nf.c),nf.v,p.parc,p.venc?serial(p.venc):"",p.valor]);
    }
    const wn=XLSX.utils.aoa_to_sheet(nl);for(let i=2;i<=nl.length;i++){for(const c of["C","H"]){const x=wn[c+i];if(x&&typeof x.v==="number")x.z="dd/mm/yyyy"}for(const c of["F","I"]){const x=wn[c+i];if(x)x.z="#,##0.00"}}
    wn["!cols"]=[9,12,12,40,20,14,9,12,14].map(w=>({wch:w}));XLSX.utils.book_append_sheet(wb,wn,"Notas sem lançamento");
  }
  const T=totais(rows);
  const e=XLSX.utils.aoa_to_sheet([["Empresa",S.empresa.nome],["Nome fantasia",S.empresa.fantasia||""],["CNPJ",cnpjFmt(S.empresa.cnpj)],["Contas bancárias",S.contas.filter(c=>rows.some(r=>r.conta===c.id)).map(c=>c.nome).join("; ")],["Competência",compLabel()||"Todos os meses"],["Contador",`${CONFIG.escritorio} – ${CONFIG.nome} – ${CONFIG.crc}`],["Gerado em",new Date().toLocaleString("pt-BR")],["Lançamentos",rows.length],["Classificados",rows.filter(r=>isDone(r)&&!r.duvida).length],["Pendentes",rows.filter(r=>!isDone(r)).length],["Com dúvida",rows.filter(r=>r.duvida).length],
    [],["Recebimentos",T.ent],["Pagamentos",T.sai],["Aplicações",T.apl],["Resgates de aplicação",T.res],["Transferências entre contas (saídas)",T.trS],["Transferências entre contas (entradas)",T.trE],["Sem nota fiscal",T.sn]]);
  for(let i=13;i<=19;i++){const c=e["B"+i];if(c&&typeof c.v==="number")c.z="#,##0.00"}
  e["!cols"]=[{wch:36},{wch:60}];XLSX.utils.book_append_sheet(wb,e,"Empresa");
  return wb;
}
const XLSX_MIME="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
function fileName(){
  const slug=(S.empresa.fantasia||S.empresa.nome||"empresa").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z0-9]+/g,"_").replace(/^_|_$/g,"").slice(0,40);
  const comp=S.empresa.competencia?S.empresa.competencia.replace("-","_"):"";
  return`ExtratoFacil_${slug}${comp?"_"+comp:""}.xlsx`;
}
async function makeFile(){
  if(!M().length){showExp("Não há lançamentos neste mês para enviar.","warn");return null}
  try{await ensureXLSX()}catch(e){showExp(esc(e.message),"warn");return null}
  return new File([XLSX.write(buildWorkbook(),{bookType:"xlsx",type:"array"})],fileName(),{type:XLSX_MIME});
}
const msgEnvio=()=>`Olá! Segue a planilha do Extrato Fácil de ${S.empresa.fantasia||S.empresa.nome||"minha empresa"}, ${mesLabel(S.empresa.competencia).toLowerCase()}.`;
let canShareFiles=false;try{canShareFiles=!!(navigator.canShare&&navigator.canShare({files:[new File(["x"],"a.xlsx",{type:XLSX_MIME})]}))}catch(e){}
function renderSendBtns(){
  $("#btn-share").hidden=!canShareFiles;
  $("#btn-wa").hidden=canShareFiles||!digits(CONFIG.whatsapp);
  $("#btn-mail").hidden=canShareFiles||!CONFIG.email;
  $("#btn-export").className=(canShareFiles||digits(CONFIG.whatsapp)||CONFIG.email)?"":"btn-primary";
}
$("#btn-export").addEventListener("click",async()=>{const f=await makeFile();if(!f)return;download(f.name,f,XLSX_MIME);showExp("Planilha baixada. Agora é só enviar ao contador.","ok")});
$("#btn-share").addEventListener("click",async()=>{const f=await makeFile();if(!f)return;
  try{await navigator.share({files:[f],title:"Extrato Fácil",text:msgEnvio()});showExp("Planilha enviada para o aplicativo escolhido.","ok")}
  catch(e){if(e&&e.name==="AbortError")return;download(f.name,f,XLSX_MIME);showExp("Não foi possível abrir o compartilhamento. A planilha foi baixada: anexe o arquivo na mensagem ao contador.","warn")}});
$("#btn-wa").addEventListener("click",async()=>{const f=await makeFile();if(!f)return;download(f.name,f,XLSX_MIME);
  window.open(`https://wa.me/55${digits(CONFIG.whatsapp)}?text=${encodeURIComponent(msgEnvio())}`,"_blank","noopener");
  showExp(`A planilha <b>${esc(f.name)}</b> foi baixada e o WhatsApp do escritório foi aberto. Anexe o arquivo na conversa (clipe → Documento).`,"ok")});
$("#btn-mail").addEventListener("click",async()=>{const f=await makeFile();if(!f)return;download(f.name,f,XLSX_MIME);
  location.href=`mailto:${CONFIG.email}?subject=${encodeURIComponent("Extrato Fácil – "+(S.empresa.fantasia||S.empresa.nome||"")+" – "+compLabel())}&body=${encodeURIComponent(msgEnvio()+"\n\n(Anexe o arquivo "+f.name+" que acabou de ser baixado.)")}`;
  showExp(`A planilha <b>${esc(f.name)}</b> foi baixada. Anexe o arquivo no e-mail que abriu.`,"ok")});

/* ---------- início ---------- */
renderContador();renderSendBtns();
(function start(){
  const h=location.hash.slice(1);
  if(!window.isSecureContext||!window.crypto||!crypto.subtle){gateMsg("Abra esta página pelo endereço https:// do site (GitHub Pages).");show("v-gate");return}
  const p=new URLSearchParams(h);
  if(p.get("acesso")){enterCode(p.get("acesso"));return}
  if(h==="escritorio"){show("v-login");return}
  show("v-gate");
})();
window.addEventListener("hashchange",()=>{const p=new URLSearchParams(location.hash.slice(1));if(p.get("acesso")){flush();enterCode(p.get("acesso"))}});
})();
