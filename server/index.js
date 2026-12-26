// Server delle partite online: una "stanza" per partita, sempre raggiungibile dagli stessi quattro link.
// Il server controlla turni e mosse; i bot li calcola il telefono di uno dei giocatori collegati.
import {DurableObject} from 'cloudflare:workers';
import {newGame,play,legal,key} from './motore.gen.js';

const ABC='abcdefghjkmnpqrstuvwxyz23456789', DAY=864e5;
const code=n=>{let s='';while(s.length<n)for(const x of crypto.getRandomValues(new Uint8Array(n)))if(x<248&&s.length<n)s+=ABC[x%31];return s};
const hash=s=>{let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return (a>>>0)+'.'+(b>>>0)};
const fresh=()=>{const s=newGame();return {s:{...s,b:[...s.b]},rep:{[hash(key(s))]:1},moves:[]}};

export class Room extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'));
    ctx.blockConcurrencyWhile(async()=>{this.d=await ctx.storage.get('d')});
  }
  async create(room,human){
    this.d={keys:[0,1,2,3].map(()=>room+'-'+code(8)),human,...fresh()};
    await this.save();return this.d.keys[0];
  }
  async save(){await this.ctx.storage.put('d',this.d);await this.ctx.storage.setAlarm(Date.now()+90*DAY)}
  async alarm(){await this.ctx.storage.deleteAll();this.d=undefined} // stanza abbandonata da 90 giorni
  async fetch(req){
    const seat=this.d?this.d.keys.indexOf(new URL(req.url).searchParams.get('p')):-1;
    const [client,server]=Object.values(new WebSocketPair());
    if(seat<0){server.accept();server.send('{"t":"gone"}');server.close(4004,'gone')}
    else{this.ctx.acceptWebSocket(server);server.serializeAttachment(seat);this.send()}
    return new Response(null,{status:101,webSocket:client});
  }
  send(except){
    if(!this.d)return;
    const all=this.ctx.getWebSockets().filter(w=>w!==except&&w.readyState===1),online=[0,0,0,0],{keys,human,moves}=this.d;
    for(const w of all)online[w.deserializeAttachment()]=1;
    for(const w of all){const seat=w.deserializeAttachment();try{w.send(JSON.stringify({t:'state',seat,human,moves,online,links:seat?undefined:keys}))}catch{}}
  }
  async webSocketMessage(ws,raw){
    if(typeof raw!=='string'||raw.length>300||!this.d)return;
    let q;try{q=JSON.parse(raw)}catch{return}
    const d=this.d,seat=ws.deserializeAttachment();
    if(q?.t==='move'&&q.n===d.moves.length&&Array.isArray(q.m)){
      const s={...d.s,b:Int8Array.from(d.s.b)};
      const m=!s.over&&(!d.human[s.turn]||s.turn===seat)&&legal(s).find(m=>m.f===q.m[0]&&m.t===q.m[1]&&m.pr===q.m[2]);
      if(m){
        const n=play(s,m,k=>d.rep[hash(k)]||0),h=hash(key(n));
        if(!n.half)d.rep={};d.rep[h]=(d.rep[h]||0)+1;
        d.moves.push([m.f,m.t,m.pr]);d.s={...n,b:[...n.b],lg:undefined,key:undefined};await this.save();
      }
    }else if(q?.t==='human'&&[0,1,2,3].includes(q.p)&&(seat===0||seat===q.p)){d.human[q.p]=q.v?1:0;await this.save()}
    else if(q?.t==='new'&&seat===0){Object.assign(d,fresh());await this.save()}
    this.send();
  }
  webSocketClose(ws){try{ws.close()}catch{}this.send(ws)}
  webSocketError(ws){this.send(ws)}
}

export default{
  async fetch(req,env){
    const u=new URL(req.url),room=c=>env.ROOM.get(env.ROOM.idFromName(c));
    if(u.pathname==='/api/new'&&req.method==='POST'){
      if(req.headers.get('origin')!==u.origin)return new Response(null,{status:403});
      const h=(u.searchParams.get('h')||'1111').padEnd(4,'1'),r=code(10);
      return Response.json({p:await room(r).create(r,[...h].slice(0,4).map(x=>+(x==='1')))});
    }
    if(u.pathname==='/api/ws'&&req.headers.get('upgrade')==='websocket'){
      const p=u.searchParams.get('p')||'';
      if(!/^[a-z2-9]{10}-[a-z2-9]{8}$/.test(p)||req.headers.get('origin')!==u.origin)return new Response(null,{status:400});
      return room(p.slice(0,10)).fetch(req);
    }
    return new Response('Not found',{status:404});
  }
};
