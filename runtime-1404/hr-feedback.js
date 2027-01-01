/* 14.04 UI: after an explicitly reported failure, reopen the entry screen and activate its existing START control.
   No change to the underlying operation. Success stops the UI retry; cancel is always available. */
(function(){
 var key="hr-host14-failure-return",doc=document.documentElement;
 function removePending(){try{window.sessionStorage.removeItem(key);}catch(e){}}
 function markPending(){try{window.sessionStorage.setItem(key,String(+new Date()));return true;}catch(e){return false;}}
 function readPending(){try{return window.sessionStorage.getItem(key);}catch(e){return null;}}
 var en=document.getElementById("hr-feedback-en"),ar=document.getElementById("hr-feedback-ar");
 // Entry screen: only a fresh marker from a confirmed failed outcome permits automatic START.
 if(!en||!ar){
  var pending=readPending(),stamp=Number(pending);
  if(!pending||!isFinite(stamp)||stamp<=0||(+new Date())-stamp>60000||stamp>(+new Date())){
   removePending();return;
  }
  var entry=document.getElementById("hr-auto-entry"),message=document.getElementById("hr-auto-entry-message");
  var cancelEntry=document.getElementById("hr-auto-entry-cancel"),container=document.getElementById("btn-container");
  if(!entry||!container){removePending();return;}
  var poll=null,finished=false;
  function endEntry(text){
   if(finished)return;finished=true;removePending();
   if(poll!==null){clearInterval(poll);poll=null;}
   if(text){message.textContent=text;if(cancelEntry)cancelEntry.hidden=true;}
   else entry.hidden=true;
  }
  if(cancelEntry)cancelEntry.addEventListener("click",function(){endEntry("Auto Start cancelled · تم إلغاء التشغيل التلقائي");});
  container.addEventListener("click",function(){endEntry("");},true);
  entry.hidden=false;
  function check(){
   if(finished)return;
   if((+new Date())-stamp>60000){endEntry("START not ready · اضغط START عند توفره");return;}
   var btn=container.querySelector('button[data-payload="goldhen"]');
   if(!btn||btn.disabled||typeof btn.click!=="function"||btn.offsetWidth===0||btn.offsetHeight===0)return;
   endEntry(""); // Consume the one-use marker before activating the visible button.
   btn.click();
  }
  poll=setInterval(check,250);check();
  return;
 }
 var box=document.getElementById("hr-restart-note"),noteEn=document.getElementById("hr-restart-en"),noteAr=document.getElementById("hr-restart-ar"),cancel=document.getElementById("hr-restart-cancel"),back=document.getElementById("hr-restart-back");
 var timer=null,remaining=0,cancelled=false,returning=false;
 function set(state,a,b){doc.setAttribute("data-hr-state",state);en.textContent=a;ar.textContent=b;}
 function state(){
  var result=document.getElementById("result"),body=document.body;
  if((result&&result.className==="ok") || body.className==="done")return "success";
  if((result&&result.className==="bad") || body.className==="fail")return "failed";
  return "running";
 }
 function stop(hide){
  if(timer!==null){clearInterval(timer);timer=null;}
  if(hide&&box)box.hidden=true;
 }
 function notifyStopped(a,b){
  stop(false);removePending();cancelled=true;
  if(box)box.hidden=false;
  if(noteEn)noteEn.textContent=a;
  if(noteAr)noteAr.textContent=b;
  if(cancel)cancel.hidden=true;
  if(back)back.hidden=false;
 }
 function showCount(){
  if(noteEn)noteEn.textContent="Auto Start in "+remaining+" s…";
  if(noteAr)noteAr.textContent="إعادة المحاولة تلقائيًا خلال "+remaining+" ثوانٍ…";
 }
 function countdown(){
  if(returning||cancelled||timer!==null||!box)return;
  remaining=5;box.hidden=false;
  if(cancel)cancel.hidden=false;
  if(back)back.hidden=true;
  showCount();
  timer=setInterval(function(){
   if(state()!=="failed"){stop(true);removePending();return;}
   remaining--;
   if(remaining<=0){
    stop(false);
    if(!markPending()){notifyStopped("Auto Start unavailable","التشغيل التلقائي غير متاح");return;}
    returning=true;
    window.location.replace("index.html");return;
   }
   showCount();
  },1000);
 }
 if(cancel)cancel.addEventListener("click",function(){notifyStopped("Auto Start cancelled","تم إلغاء إعادة المحاولة التلقائية");});
 if(back)back.addEventListener("click",function(){removePending();stop(true);window.location.replace("index.html");});
 function render(){
  var current=state();
  if(current==="success"){
    stop(true);removePending();set("success","Jailbreak Successful ✓","تمت العملية بنجاح");return;
  }
  if(current==="failed"){
    set("failed","Jailbreak Failed","فشلت العملية");countdown();return;
  }
  stop(true);
  if(document.body.className==="log"){set("running","Jailbreak in progress…","الجلبريك قيد التنفيذ…");return;}
  set("running","Preparing…","جارٍ التحضير…");
 }
 render();
 if(window.MutationObserver){
  var watch=new MutationObserver(render);
  watch.observe(document.body,{attributes:true,attributeFilter:["class"]});
  var result=document.getElementById("result");
  if(result)watch.observe(result,{attributes:true,attributeFilter:["class"],childList:true,subtree:true,characterData:true});
 } else setInterval(render,1000);
})();
