import { useEffect, useState } from 'react';
import { request } from './api';
export const contentImages = [
  ['aboutPortrait','About Me portrait'],
  ['processStep01','01 · Discovery & Intent'],
  ['processStep02','02 · References & Look Direction — main image'],
  ['processStep02Secondary','02 · References & Look Direction — secondary image'],
  ['processStep02Third','02 · References & Look Direction — third image'],
  ['processStep03','03 · Model Complete + AI Exploration — before'],
  ['processStep03Secondary','03 · Model Complete + AI Exploration — after'],
  ['processStep04','04 · Client Review: Angles & Lighting — angle A'],
  ['processStep04Secondary','04 · Client Review: Angles & Lighting — angle B'],
  ['processStep04Third','04 · Client Review: Angles & Lighting — angle C'],
  ['processStep05','05 · Clay Render'],
  ['processStep06','06 · General Feeling Stage'],
  ['processStep07','07 · Texturing & Material Development'],
  ['processStep08','08 · Progress Update / Near-Final Review'],
  ['processStep09','09 · Final Render & Post-Production'],
  ['processStep10','10 · Timing & Feedback'],
] as const;
const changedEvent='design-forge-content-updated';
export function publishSiteContent(key:string,url:string) {
  window.dispatchEvent(new CustomEvent(changedEvent,{detail:{key,url}}));
  // Other open website tabs re-fetch the saved images.
  localStorage.setItem(changedEvent,String(Date.now()));
}
export function useSiteContent() {
  const [images,setImages] = useState<Record<string,string>>({});
  useEffect(() => {
    let active=true;
    let version=0;
    const refresh=()=>{
      const current=++version;
      request<Record<string,string>>('/api/site-content').then(result=>{
        if(active && current===version)setImages(result.data);
      }).catch(()=>{});
    };
    const changed=(event:Event)=>{
      ++version;
      const {key,url}=(event as CustomEvent<{key:string;url:string}>).detail;
      setImages(current=>({...current,[key]:url}));
    };
    const stored=(event:StorageEvent)=>{if(event.key===changedEvent)refresh();};
    refresh();
    window.addEventListener('focus',refresh);
    window.addEventListener(changedEvent,changed);
    window.addEventListener('storage',stored);
    return ()=>{active=false;window.removeEventListener('focus',refresh);window.removeEventListener(changedEvent,changed);window.removeEventListener('storage',stored);};
  },[]);
  return images;
}
