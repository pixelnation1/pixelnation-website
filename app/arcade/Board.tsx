"use client";

import {useEffect, useState} from "react";
import s from "./arcade.module.css";

const icons = [
  ["Heart","#ff7da5","0110110/1111111/1111111/0111110/0011100/0001000"],
  ["Bolt","#ffda51","000110/001100/011000/111111/000110/001100/011000"],
  ["Crown","#ffab62","1001001/1101011/1111111/0111110/0000000/0111110"],
  ["Gem","#6cfaff","011110/101101/111111/011110/001100"],
  ["Alien","#affd83","0100010/0010100/0111110/1101011/1111111/1011101/0100010"],
  ["Potion","#ce9aff","0011100/0001000/0011100/0100010/1011111/1111111/0111110"]
] as const;
const key = "pn.arcade.pairs.best.v1";

function deal() {
  const deck = icons.flatMap((_,i)=>[i,i]);
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
}

export default function Board(){
  const [cards,setCards]=useState<number[]>([]);
  const [shown,reveal]=useState<number[]>([]);
  const [matched,save]=useState<number[]>([]);
  const [moves,count]=useState(0);
  const [best,record]=useState<number|null>(null);
  const [temporary,temp]=useState(false);
  const won=matched.length===icons.length;
  useEffect(()=>{
    if(shown.length!==2)return;
    const id=setTimeout(()=>reveal([]),1000);
    return ()=>clearTimeout(id);
  },[shown]);

  function start(){
    setCards(deal());reveal([]);save([]);count(0);
    try {
      const stored=Number(localStorage.getItem(key));
      if(Number.isSafeInteger(stored)&&stored>=icons.length)record(stored);
    } catch {temp(true)}
  }

  function pick(i:number){
    const value=cards[i];
    if(matched.includes(value)||shown.includes(i)||shown.length===2)return;
    if(!shown.length){reveal([i]);return}
    count(moves+1);
    if(cards[shown[0]]!==value){reveal([...shown,i]);return}
    save([...matched,value]);reveal([]);
    if(matched.length+1===icons.length){
      const score=Math.min(best??Infinity,moves+1);
      record(score);
      try{localStorage.setItem(key,String(score))}catch{temp(true)}
    }
  }
  return <article className={s.panel}>
    <div className={s.top}>
      <div><p className={s.tag}>01 / Memory</p><h2>Pixel Pairs</h2></div>
      <button type="button" className={s.action} onClick={start}>{!cards.length?"Play now":won?"Play again":"Restart"}</button>
    </div>
    {!cards.length ? <p>Flip two cards at a time. Find all six pairs in as few moves as you can.</p> :
      <p role="status">{won?"You won! ":shown.length===2?"Try again. ":shown.length?"Pick a second card. ":"Pick a card. "}
        {matched.length}/6 pairs · {moves} moves · Best {temporary?"this session":"on this browser"} {best??"—"}</p>}
    <div className={s.board}>
      {cards.length ? cards.map((value,i)=>{
        const done=matched.includes(value), open=done||shown.includes(i);
        const [name,color,pattern]=icons[value];
        return <button key={i} type="button" onClick={()=>pick(i)} data-open={open} data-done={done}
          aria-label={`Card ${i+1}, ${open?name:"face down"}${done?", matched":""}`}
          aria-disabled={open||shown.length===2}>
          {open?<svg aria-hidden="true" viewBox="0 0 7 7" fill={color}>
            {pattern.split("/").map((row,y)=>[...row].map((v,x)=>v==="1"?
              <rect key={y*7+x} x={x+(7-row.length)/2} y={y+(7-pattern.split("/").length)/2} width="1.04" height="1.04"/>:null))}
          </svg>:"✦"}
        </button>
      }):null}
    </div>
  </article>
}
