"use client";
import {useCallback,useEffect,useRef,useState} from "react";

export type ACEvent={at:string;type:string;detail:string;severity:"minor"|"major"};
export const AC_MAX_MAJOR=3;

/**
 * Anti-cheating monitor for live interview phases.
 * Blocks paste / drop / copy / right-click / devtools shortcuts, records
 * tab switches, window blur and fullscreen exits, flags instant large
 * text inserts, and keeps a timestamped event log for the decision packet.
 * 3 major violations = integrity fail (the caller terminates the loop).
 * Honest limit: a browser cannot see a second device or another person
 * off-camera — those stay outside any web proctor's reach.
 */
export function useAntiCheat(active:boolean){
 const [events,setEvents]=useState<ACEvent[]>([]);
 const [isFullscreen,setIsFullscreen]=useState(false);
 const wasFullscreen=useRef(false);
 const record=useCallback((type:string,detail:string,severity:"minor"|"major")=>{
  setEvents(ev=>[...ev.slice(-199),{at:new Date().toISOString(),type,detail,severity}]);
 },[]);
 const reset=useCallback(()=>setEvents([]),[]);
 useEffect(()=>{
  if(!active)return;
  const onVis=()=>{if(document.hidden)record("tab-switch","Interview tab hidden / switched away","major");};
  const onBlur=()=>record("window-blur","Interview window lost focus","minor");
  const onFs=()=>{const fs=!!document.fullscreenElement;setIsFullscreen(fs);
   if(fs)wasFullscreen.current=true;
   else if(wasFullscreen.current)record("fullscreen-exit","Exited fullscreen during the interview","major");};
  const block=(type:string,detail:string,sev:"minor"|"major")=>(e:Event)=>{e.preventDefault();record(type,detail,sev);};
  const onPaste=block("paste-blocked","Paste attempt blocked — answers must be typed or spoken","major");
  const onDrop=block("drop-blocked","Drag-and-drop text blocked","major");
  const onCopy=block("copy-blocked","Copy blocked during the interview","minor");
  const onCut=block("cut-blocked","Cut blocked during the interview","minor");
  const onCtx=block("right-click-blocked","Right-click blocked during the interview","minor");
  const onKey=(e:KeyboardEvent)=>{
   const k=e.key.toLowerCase();
   if(e.key==="F12"||((e.ctrlKey||e.metaKey)&&e.shiftKey&&["i","j","c"].includes(k))){
    e.preventDefault();record("devtools-attempt","Developer-tools shortcut blocked","major");}
   else if((e.ctrlKey||e.metaKey)&&["u","s","p"].includes(k)){
    e.preventDefault();record("shortcut-blocked",`Ctrl/Cmd+${k.toUpperCase()} blocked during the interview`,"minor");}
   else if(e.key==="PrintScreen")record("screenshot-key","Print Screen key pressed","minor");
  };
  const onOffline=()=>record("offline","Connection lost during the interview","minor");
  document.addEventListener("visibilitychange",onVis);
  window.addEventListener("blur",onBlur);
  document.addEventListener("fullscreenchange",onFs);
  document.addEventListener("paste",onPaste,true);
  document.addEventListener("drop",onDrop,true);
  document.addEventListener("copy",onCopy,true);
  document.addEventListener("cut",onCut,true);
  document.addEventListener("contextmenu",onCtx,true);
  document.addEventListener("keydown",onKey,true);
  window.addEventListener("offline",onOffline);
  return()=>{
   document.removeEventListener("visibilitychange",onVis);
   window.removeEventListener("blur",onBlur);
   document.removeEventListener("fullscreenchange",onFs);
   document.removeEventListener("paste",onPaste,true);
   document.removeEventListener("drop",onDrop,true);
   document.removeEventListener("copy",onCopy,true);
   document.removeEventListener("cut",onCut,true);
   document.removeEventListener("contextmenu",onCtx,true);
   document.removeEventListener("keydown",onKey,true);
   window.removeEventListener("offline",onOffline);
  };
 },[active,record]);
 /** Flag a large instant insert (script/autofill injection). Voice input bypasses onChange, so it is not flagged. */
 const checkInsert=useCallback((prev:string,next:string)=>{
  const added=next.length-prev.length;
  if(added>60)record("instant-insert",`${added} characters appeared instantly — flagged as injected text`,"major");
 },[record]);
 const major=events.filter(e=>e.severity==="major").length;
 const minor=events.length-major;
 const score=Math.max(0,100-major*25-minor*5);
 const status=major>=AC_MAX_MAJOR?"Integrity fail":major>0||minor>2?"Flagged for review":"Clean";
 return {events,setEvents,major,minor,score,status,isFullscreen,record,reset,checkInsert,
  failed:major>=AC_MAX_MAJOR};
}

export function acPacketLines(ac:ReturnType<typeof useAntiCheat>){
 const lines=[`Anti-cheating: integrity ${ac.score}/100 · status ${ac.status} · ${ac.major} major / ${ac.minor} minor violations (limit ${AC_MAX_MAJOR} major)`];
 if(ac.events.length){lines.push("Integrity event log:");
  for(const e of ac.events)lines.push(`- ${e.at} [${e.severity}] ${e.type}: ${e.detail}`);}
 else lines.push("Integrity event log: no violations recorded.");
 return lines.join("\n");
}

export function IntegrityPanel({ac}:{ac:ReturnType<typeof useAntiCheat>}){
 const last=ac.events[ac.events.length-1];
 return <div role="status" style={{border:"1px solid "+(ac.major?"#fecaca":"#e2e8f0"),background:ac.major?"#fef2f2":"#fbfdff",borderRadius:11,padding:"12px 16px",margin:"14px 0"}}>
  <b>Anti-cheating active</b> · Integrity {ac.score}/100 · {ac.status} · Major violations {ac.major}/{AC_MAX_MAJOR}
  <p className="muted" style={{margin:"4px 0 0"}}>Paste, drop, copy and devtools are blocked. Tab switches and fullscreen exits are recorded — {AC_MAX_MAJOR} major violations end the interview as an integrity fail.
  {last?` Last event: ${last.detail}.`:" No violations so far."}</p>
  {!ac.isFullscreen&&<button className="ghost" onClick={()=>{document.documentElement.requestFullscreen?.().catch(()=>{});}}>Enter fullscreen (recommended)</button>}
 </div>;
}

/** Optional consent-based camera proctoring. Nothing is recorded or uploaded;
 *  where the browser supports FaceDetector, absence / multiple faces are flagged. */
export function CameraProctor({active,onEvent}:{active:boolean;onEvent:(t:string,d:string,s:"minor"|"major")=>void}){
 const videoRef=useRef<HTMLVideoElement|null>(null);
 const streamRef=useRef<MediaStream|null>(null);
 const [on,setOn]=useState(false);const [note,setNote]=useState("");
 const noFace=useRef(0);const lastMulti=useRef(0);
 const stop=useCallback(()=>{streamRef.current?.getTracks().forEach(t=>t.stop());streamRef.current=null;setOn(false);},[]);
 useEffect(()=>{if(!active&&on)stop();},[active,on,stop]);
 useEffect(()=>()=>stop(),[stop]);
 async function enable(){
  try{
   const s=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
   streamRef.current=s;setOn(true);
   if(videoRef.current){videoRef.current.srcObject=s;await videoRef.current.play().catch(()=>{});}
   setNote("Camera on. Nothing is recorded or uploaded — checks run on this device only.");
  }catch{setNote("Camera permission denied. The interview continues with the other anti-cheating checks.");}
 }
 useEffect(()=>{
  if(!on||!active)return;
  const FD=(window as any).FaceDetector;
  if(!FD){setNote("Camera on (preview only — this browser has no on-device face detection). Nothing is recorded or uploaded.");return;}
  const detector=new FD({fastMode:true,maxDetectedFaces:3});
  const t=setInterval(async()=>{
   const v=videoRef.current;if(!v||v.readyState<2)return;
   try{const faces=await detector.detect(v);
    if(faces.length===0){noFace.current+=1;
     if(noFace.current>=2){onEvent("face-not-visible","Candidate face not visible on camera","major");noFace.current=0;}}
    else{noFace.current=0;
     if(faces.length>1&&Date.now()-lastMulti.current>30000){lastMulti.current=Date.now();
      onEvent("multiple-faces",`${faces.length} faces detected on camera`,"major");}}
   }catch{}
  },4000);
  return()=>clearInterval(t);
 },[on,active,onEvent]);
 return <div style={{margin:"14px 0"}}>
  {!on&&<button className="ghost" onClick={enable}>Enable camera proctoring (optional)</button>}
  {on&&<><video ref={videoRef} muted playsInline style={{width:180,borderRadius:11,border:"1px solid #e2e8f0",display:"block"}}/>
  <button className="ghost" onClick={stop}>Turn camera off</button></>}
  {note&&<p className="muted">{note}</p>}
 </div>;
}
