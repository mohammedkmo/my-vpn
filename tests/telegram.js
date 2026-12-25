// Speaks FakeTLS + MTProto through the proxy and asks Telegram for a resPQ. Prints no secrets.
const net=require('net'),c=require('crypto'),fs=require('fs');
const u=new URL(fs.readFileSync(process.argv[2],'utf8').trim());
const host=u.searchParams.get('server'),port=+u.searchParams.get('port');
const raw=Buffer.from(u.searchParams.get('secret'),'hex'),key=raw.subarray(1,17),sni=raw.subarray(17);
const u16=n=>Buffer.from([n>>8,n&255]),ext=(t,b)=>Buffer.concat([u16(t),u16(b.length),b]);
const x=c.generateKeyPairSync('x25519').publicKey.export({type:'spki',format:'der'}).subarray(-32);
let exts=Buffer.concat([
 ext(0,Buffer.concat([u16(sni.length+3),Buffer.from([0]),u16(sni.length),sni])),
 ext(10,Buffer.from('0004001d0017','hex')),ext(11,Buffer.from('0100','hex')),
 ext(13,Buffer.from('000804030804040108 05'.replace(/ /g,''),'hex')),
 ext(16,Buffer.from('000c02683208687474702f312e31','hex')),
 ext(43,Buffer.from('0403040303','hex')),ext(45,Buffer.from('0101','hex')),
 ext(51,Buffer.concat([u16(36),u16(0x1d),u16(32),x]))]);
const pre=Buffer.concat([Buffer.from([3,3]),Buffer.alloc(32),Buffer.from([32]),c.randomBytes(32),u16(8),Buffer.from('130113021303c02f','hex'),Buffer.from([1,0])]);
const pad=517-9-pre.length-2-exts.length-4; exts=Buffer.concat([exts,ext(21,Buffer.alloc(pad))]);
const body=Buffer.concat([pre,u16(exts.length),exts]);
const hello=Buffer.concat([Buffer.from([0x16,3,1]),u16(body.length+4),Buffer.from([1,0]),u16(body.length),body]);
const d=c.createHmac('sha256',key).update(hello).digest();
d.writeUInt32LE((d.readUInt32LE(28)^Math.floor(Date.now()/1000))>>>0,28); d.copy(hello,11);
let init; do{init=c.randomBytes(64)}while(init[0]==0xef||init.readUInt32LE(4)==0);
init.writeUInt32LE(0xdddddddd,56); init.writeInt16LE(2,60);
const rev=Buffer.from(init.subarray(8,56)).reverse(),h=b=>c.createHash('sha256').update(b).update(key).digest();
const enc=c.createCipheriv('aes-256-ctr',h(init.subarray(8,40)),init.subarray(40,56));
const dec=c.createDecipheriv('aes-256-ctr',h(rev.subarray(0,32)),rev.subarray(32,48));
const e=enc.update(init),head=Buffer.concat([init.subarray(0,56),e.subarray(56)]);
const nonce=c.randomBytes(16),m=Buffer.alloc(44); m.writeUInt32LE(40,0);
m.writeUInt32LE((c.randomInt(1<<28))*4,12); m.writeUInt32LE(Math.floor(Date.now()/1000),16);
m.writeUInt32LE(20,20); m.writeUInt32LE(0xbe7e8ef1,24); nonce.copy(m,28);
const p=Buffer.concat([head,enc.update(m)]);
const t0=Date.now(); let buf=Buffer.alloc(0),stage=0,plain=Buffer.alloc(0),appSeen=0;
const s=net.connect(port,host,()=>s.write(hello));
const end=(ok,msg)=>{console.log((ok?'PASS ':'FAIL ')+msg);process.exit(ok?0:1)};
setTimeout(()=>end(false,'timeout at stage '+stage),15000);
s.on('error',e=>end(false,e.message)); s.on('close',()=>end(false,'closed at stage '+stage));
s.on('data',b=>{buf=Buffer.concat([buf,b]);
 while(buf.length>=5&&buf.length>=5+buf.readUInt16BE(3)){const t=buf[0],r=buf.subarray(5,5+buf.readUInt16BE(3));buf=buf.subarray(5+r.length);
  if(stage==0){if(t==0x17){stage=1;setTimeout(()=>{stage=2;s.write(Buffer.concat([Buffer.from('140303000101','hex'),Buffer.from([0x17,3,3]),u16(p.length),p]))},300)}}
  else if(stage==2&&t==0x17){plain=Buffer.concat([plain,dec.update(r)]);
   if(plain.length>=44)end(plain.readUInt32LE(24)==0x05162463&&plain.subarray(28,44).equals(nonce),'Telegram DC2 answered resPQ with our nonce, '+(Date.now()-t0)+' ms')}}});
