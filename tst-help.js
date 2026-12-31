// TST 공통 도우미 (12-04 대표 "구입완료하면 팝업 · 자료실 안내 · 자주 묻는 질문 챗봇 · 내 손 1도 안 들어가게")
// 1) 개통(결제 확인)된 고객이 로그인해 있으면 '설치 준비됐습니다' 안내창을 한 번 띄운다 (자료실로 바로).
// 2) 모든 페이지 오른쪽 아래 [도움] 버튼 → 자주 묻는 질문 챗봇. 답 못 찾으면 카톡·텔레그램으로.
// shortcut: 지금 챗봇은 낱말 맞추기(돈 안 듦). Claude 키를 넣고 서버 함수 ai 를 올리면 answer() 끝에서 그쪽으로 넘기면 된다.
(function(){
var SB="https://tvmkfqmdpudtijxpejmc.supabase.co",KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR2bWtmcW1kcHVkdGlqeHBlam1jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5MjIxMjksImV4cCI6MjExMTQ5ODEyOX0.0h7z_wK_XwEo2mtexqQ3-RKpPyNQtQQ38YW1Lgj2wqk"; // 공개 키(권한은 DB 규칙)
var KAKAO="https://pf.kakao.com/_qnbeX/chat",TG="https://t.me/turtle_system_ea_bot";
var page=(location.pathname.split("/").pop()||"index").replace(".html","");

var css=document.createElement("style");css.textContent=
"@media(max-width:760px){.th-b{height:38px!important;padding:0 12px!important;right:12px!important;font-size:13px!important}.th-f input{font-size:16px!important}.th-q button{padding:9px 12px}}"+
".th-b{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:7px;height:44px;padding:0 16px;border:0;border-radius:22px;background:#131722;color:#fff;font-weight:600;font-size:14px;line-height:1;font-family:inherit;box-shadow:0 6px 20px rgba(19,23,34,.25);cursor:pointer}"+
".th-b i{font-style:normal;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#f5c518;color:#131722;font-weight:800}"+
".th-p{position:fixed;right:18px;bottom:72px;z-index:61;width:min(380px,calc(100vw - 24px));max-height:min(560px,calc(100vh - 100px));display:flex;flex-direction:column;background:#fff;border:1px solid #e0e3eb;border-radius:12px;box-shadow:0 16px 40px rgba(19,23,34,.22);font-family:inherit;overflow:hidden}"+
".th-p header{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:#131722;color:#fff;font-weight:700;font-size:14.5px}.th-p header button{background:none;border:0;color:#b2b5be;font-size:20px;cursor:pointer}"+
".th-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.55;color:#131722}"+
".th-m{max-width:88%;padding:9px 12px;border-radius:10px;background:#f0f3fa;white-space:pre-line}.th-m.me{align-self:flex-end;background:#131722;color:#fff}.th-m a{color:#2962ff;font-weight:600}"+
".th-q{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px}.th-q button{border:1px solid #d1d4dc;background:#fff;border-radius:16px;padding:6px 10px;font-weight:500;font-size:12.5px;font-family:inherit;color:#131722;cursor:pointer}.th-q button:hover{border-color:#131722}"+
".th-f{display:flex;border-top:1px solid #e0e3eb}.th-f input{flex:1;border:0;padding:12px;font-size:14px;font-family:inherit;outline:0}.th-f button{border:0;background:#f5c518;padding:0 16px;font-weight:700;font-family:inherit;cursor:pointer}"+
".th-w{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(19,23,34,.55);padding:16px}"+
".th-c{width:min(460px,100%);background:#fff;border-radius:14px;overflow:hidden;font-family:inherit;color:#131722;box-shadow:0 24px 60px rgba(0,0,0,.3)}"+
".th-c .top{display:block;height:auto;position:static;border:0;background:#131722;color:#fff;padding:20px 22px}.th-c .top small{display:block;color:#f5c518;font-weight:700;font-size:12px;letter-spacing:.04em}.th-c .top h3{margin:6px 0 0;font-size:21px}"+
".th-c ol{margin:0;padding:18px 22px 6px 42px;font-size:14.5px;line-height:1.7}.th-c ol li{margin-bottom:6px}.th-c ol b{font-weight:700}"+
".th-c p{margin:0;padding:4px 22px 0;font-size:13px;color:#6a6d78}.th-c .act{display:flex;gap:8px;padding:16px 22px 20px}"+
".th-c .act a,.th-c .act button{flex:1;height:46px;display:grid;place-items:center;border-radius:8px;font-weight:700;font-size:15px;font-family:inherit;text-decoration:none;cursor:pointer}"+
".th-c .go{background:#f5c518;color:#131722;border:0}.th-c .later{background:#fff;color:#131722;border:1px solid #d1d4dc}";
document.head.appendChild(css);

function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstElementChild}
function lift(){var s=document.getElementById("sbar")||(innerWidth<=760&&document.getElementById("ask"));return s?s.offsetHeight+8:0} // my.html 아래 상태 줄 피하기

// ── 자주 묻는 질문 (사실만. 매매 추천·수익 이야기 없음) ──
var FAQ=[
 {q:"설치 파일은 어디서 받나요?",k:["자료실","다운","받","파일","어디","설치묶음","설치 파일","zip"],
  a:"<a href='files.html'>자료실</a>에서 받습니다.\n① 자료실에 주문할 때 쓴 계정(카카오·구글)으로 로그인\n② 결제가 확인되면 파일 목록이 열립니다\n③ [받기]를 누르면 바로 내려받아집니다(링크는 30분 동안 열림)"},
 {q:"설치는 어떻게 하나요?",k:["설치","까는","깔","install","순서","방법","세팅","셋팅"],
  a:"10~15분이면 됩니다.\n① MT5 를 켜고 계좌로 로그인해 둡니다(켜 둔 채로)\n② 자료실에서 받은 압축 파일을 C:\\ 에 풉니다\n③ C:\\TST\\TST_install.cmd 를 더블클릭해서 열고 계좌번호를 한 번 넣습니다\n④ 나머지는 알아서 됩니다 — MT5 연결, 자동 시작, 바탕화면 바로가기까지\n⑤ 열린 TST 패널의 QR 을 폰으로 찍으면 폰 연결 끝"},
 {q:"업데이트는 제가 해야 하나요?",k:["업데이트","새 판","새판","버전","갱신","고치","수정"],
  a:"아니요. 아무것도 안 누르셔도 됩니다.\nPC 가 켜져 있으면 TST 가 새 판을 알아서 받아 바꿉니다. 바꾼 뒤 이상이 있으면 스스로 이전 판으로 되돌립니다."},
 {q:"폰으로는 어떻게 보나요?",k:["폰","핸드폰","휴대폰","모바일","알림","알람","앱","qr"],
  a:"① PC 의 TST 패널에 뜬 QR 을 폰 카메라로 찍습니다\n② 같은 카카오 계정으로 로그인하면 연결 끝\n③ <a href='install.html'>앱 설치</a>를 하면 홈 화면에서 바로 열리고, 진입·청산 알림도 받습니다\n폰에서 '새 진입만 끄기' · '다 정리' 버튼도 쓸 수 있습니다."},
 {q:"패널이 안 열려요 (연결 거부)",k:["안 열","안열","연결","거부","127","안 돼","안돼","안됨","오류","에러","꺼졌","멈춤","먹통"],
  a:"① PC 를 한 번 다시 켜 보세요. TST 는 켜질 때 알아서 같이 켜집니다\n② MT5 가 켜져 있고 로그인돼 있는지 확인\n③ 그래도 안 되면 패널의 [상태 복사]를 눌러 카톡·텔레그램으로 보내 주세요. 대표가 원격 없이 서버에서 바로 봅니다."},
 {q:"결제하고 나면 어떻게 되나요?",k:["결제","구입","구매","개통","입금","주문","신청"],
  a:"결제가 확인되면 계정이 '개통'됩니다.\n그러면 홈에 '설치 준비됐습니다' 안내창이 뜨고, <a href='files.html'>자료실</a>에 내 파일이 올라옵니다. 따로 연락 기다리실 필요 없습니다."},
 {q:"AS 는 어떻게 되나요?",k:["as","a/s","에이에스","고장","수리","규칙 바꾸","변경"],
  a:"확인받은 규칙대로 안 움직이는 오류 = 기간·횟수 제한 없이 무료.\n납품 뒤 규칙을 바꿔 다시 만드는 것 = 2회 무료, 3회째부터 견적.\n<a href='app.html#as'>AS 신청</a>에서 접수하세요."},
 {q:"수익이 보장되나요?",k:["수익","보장","승률","얼마","벌","추천","종목 추천","전략 추천"],
  a:"아니요. TST 는 매매 방법이나 종목을 추천하지 않고 수익을 보장하지 않습니다.\n본인이 정한 규칙을 손절·익절까지 기계가 정확히 지키게 만들어 드릴 뿐입니다. 해외선물·CFD 는 원금보다 더 잃을 수 있습니다."},
 {q:"PC 를 꺼도 되나요?",k:["꺼","끄","컴퓨터","pc","절전","재부팅"],
  a:"PC 가 꺼져 있으면 자동매매도 멈춥니다(열린 포지션의 손절·익절은 브로커 서버에 걸려 있습니다).\n다시 켜면 TST 는 알아서 다시 켜집니다. 절전 모드는 꺼 두시는 게 좋습니다."}
];
function norm(s){return String(s).toLowerCase().replace(/\s+/g," ")}
function answer(t){var s=norm(t),best=null,sc=0;
 FAQ.forEach(function(f){var n=0;f.k.forEach(function(k){if(s.indexOf(k)>=0)n+=k.length});if(n>sc){sc=n;best=f}});
 if(best)return best.a;
 return "그 질문은 바로 답을 드리기 어렵습니다.\n<a href='"+KAKAO+"' target='_blank' rel='noopener'>카카오톡</a> 또는 <a href='"+TG+"' target='_blank' rel='noopener'>텔레그램</a>으로 보내 주시면 대표가 직접 답합니다.";
}

var btn=el('<button class="th-b" type="button" aria-label="도움말 열기"><i>?</i>도움</button>'),pan=null;
function openPanel(first){
 if(pan){pan.hidden=!pan.hidden;if(!pan.hidden)pan.querySelector("input").focus();return}
 pan=el('<div class="th-p" role="dialog" aria-label="자주 묻는 질문"><header>TST 도우미<button type="button" aria-label="닫기">×</button></header><div class="th-log"></div><div class="th-q"></div><form class="th-f"><input placeholder="궁금한 것을 적어 주세요" aria-label="질문"><button>보내기</button></form></div>');
 pan.style.bottom=(72+lift())+"px";document.body.appendChild(pan);
 var log=pan.querySelector(".th-log");
 function say(h,me){var m=el('<div class="th-m'+(me?' me':'')+'"></div>');if(me)m.textContent=h;else m.innerHTML=h;log.appendChild(m);log.scrollTop=log.scrollHeight}
 var hist=[];
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 function link(s){return esc(s).replace(/https?:\/\/[^\s<)]+/g,function(u){return "<a href='"+u+"' target='_blank' rel='noopener'>"+u+"</a>"}).replace(/(?<![\/\w'])(files|install|plans|app|my)\.html(#[a-z]+)?/g,function(u){return "<a href='"+u+"'>"+u+"</a>"})}
 function ask(t){if(!t.trim())return;say(t,true);hist.push({role:"user",content:t});
  var w=el('<div class="th-m">…</div>');log.appendChild(w);log.scrollTop=log.scrollHeight;
  // LLM(클라우드플레어 무료) 먼저, 안 되면(깃허브 주소·무료량 초과) 낱말 맞추기 답
  fetch("/api/help",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:hist.slice(-6)})})
  .then(function(r){return r.ok?r.json():null}).then(function(j){if(!j||!j.answer)throw 0;hist.push({role:"assistant",content:j.answer});w.innerHTML=link(j.answer)})
  .catch(function(){var a=answer(t);hist.push({role:"assistant",content:a.replace(/<[^>]+>/g,"")});w.innerHTML=a})
  .then(function(){log.scrollTop=log.scrollHeight})}
 say("안녕하세요, TST 도우미입니다. 아래에서 고르시거나 그냥 적어 주세요.");
 pan.querySelector(".th-q").innerHTML=FAQ.slice(0,6).map(function(f,i){return '<button type="button" data-i="'+i+'">'+f.q+'</button>'}).join("");
 pan.querySelector(".th-q").onclick=function(e){var b=e.target.closest("button");if(b)ask(FAQ[b.dataset.i].q)};
 pan.querySelector("header button").onclick=function(){pan.hidden=true};
 pan.querySelector("form").onsubmit=function(e){e.preventDefault();var i=pan.querySelector("input");ask(i.value);i.value=""};
 if(first)ask(first);
}
btn.onclick=function(){openPanel()};
function mount(){btn.style.bottom=(18+lift())+"px";document.body.appendChild(btn)}

// ── 구입 완료(개통) 안내창 ──
function welcome(){
 if(page==="files"||page==="admin")return;
 var t;try{t=JSON.parse(localStorage.getItem("sb-tvmkfqmdpudtijxpejmc-auth-token")||"null")}catch(_){return}
 if(!t||!t.access_token||!t.user||(t.expires_at&&t.expires_at*1000<Date.now()))return;
 var seen="tst-welcome-"+t.user.id;try{if(localStorage.getItem(seen))return}catch(_){}
 fetch(SB+"/rest/v1/rpc/my_access",{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+t.access_token},body:"{}"})
 .then(function(r){return r.ok?r.json():null}).then(function(a){
  if(!a||!a.activated)return;
  var w=el('<div class="th-w" role="dialog" aria-modal="true" aria-label="설치 준비 안내"><div class="th-c">'+
   '<div class="top"><small>결제 확인 완료</small><h3>설치 준비됐습니다</h3></div>'+
   '<ol><li><b>자료실</b>에서 설치 파일 받기 — 아래 노란 버튼</li>'+
   '<li>MT5 켜고 로그인한 채로, 받은 파일을 <b>C:\\</b> 에 압축 풀기</li>'+
   '<li><b>C:\\TST\\TST_install.cmd</b> 더블클릭해서 열고 계좌번호 한 번 입력 — 나머지는 알아서 됩니다</li>'+
   '<li>뜨는 TST 패널의 QR 을 폰으로 찍으면 끝</li></ol>'+
   '<p>업데이트는 PC 가 알아서 받습니다. 막히면 오른쪽 아래 [도움] 또는 카톡으로.</p>'+
   '<div class="act"><button type="button" class="later">나중에</button><a class="go" href="files.html">자료실 가기</a></div></div></div>');
  function done(){try{localStorage.setItem(seen,"1")}catch(_){}w.remove()}
  w.querySelector(".later").onclick=done;w.querySelector(".go").onclick=done;
  w.onclick=function(e){if(e.target===w)w.remove()};
  document.body.appendChild(w);
 }).catch(function(){});
}

// 앱(홈 화면에 설치)으로 열면 브라우저 뒤로가기가 없다 (12-04 대표 "칼럼 들어가면 뒤로가기 없고 X 누르면 다 닫힘") → 홈 말고 모든 페이지에 [← 뒤로] [홈]
function backbar(){
 if(page==="index"||page==="v2-home"||page==="admin")return;
 var s=document.createElement("style");s.textContent=".th-n{position:fixed;left:18px;z-index:60;display:flex;height:44px;border-radius:22px;background:#fff;border:1px solid #d1d4dc;box-shadow:0 6px 20px rgba(19,23,34,.14);overflow:hidden;font-family:inherit}.th-n a,.th-n button{display:flex;align-items:center;gap:6px;padding:0 15px;border:0;background:none;color:#131722;font-weight:600;font-size:14px;line-height:1;font-family:inherit;text-decoration:none;cursor:pointer}.th-n button{border-right:1px solid #e0e3eb}.th-n a:hover,.th-n button:hover{background:#f0f3fa}@media print{.th-n,.th-b{display:none}}@media(max-width:760px){.th-b{height:38px;padding:0 12px;right:12px;font-size:13px}.th-n{height:38px;left:12px}.th-n a,.th-n button{padding:0 12px;font-size:13px}}";document.head.appendChild(s);
 var n=el('<nav class="th-n" aria-label="이동"><button type="button">← 뒤로</button><a href="./">홈</a></nav>');
 var inSite=document.referrer&&document.referrer.indexOf(location.origin)===0;
 n.querySelector("button").onclick=function(){if(inSite&&history.length>1)history.back();else location.href="./"};
 n.style.bottom=(18+lift())+"px";document.body.appendChild(n);
}
function start(){mount();backbar();welcome()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(start,300)});else setTimeout(start,300);
window.TSTHelp={open:openPanel};
})();
