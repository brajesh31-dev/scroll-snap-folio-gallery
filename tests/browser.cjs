const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/scroll-snap-folio-gallery/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const rail=l("rail");
  async function settled(index=null,previous=null){
    const g=await page.evaluate(async({index,previous})=>{
      const r=document.getElementById("rail"),names=["Fold","Grain","Panel","Edge"];
      function read(){
        const left=r.getBoundingClientRect().left,s=r.scrollLeft;
        const items=[...r.querySelectorAll(".plate")];
        const offsets=items.map(e=>e.getBoundingClientRect().left-left+s);
        const q=offsets.map((v,i)=>({i,d:Math.abs(v-s)}))
          .sort((a,b)=>a.d-b.d||a.i-b.i)[0];
        return {s,w:r.clientWidth,max:r.scrollWidth-r.clientWidth,
          snap:getComputedStyle(r).scrollSnapType,offsets,
          widths:items.map(e=>e.getBoundingClientRect().width),
          selected:items.findIndex(e=>e.matches('[aria-current="true"]')),q,
          receipts:Object.fromEntries(["selected","position","target","distance"].map(id=>
            [id,document.getElementById(id).textContent])),
          progress:document.getElementById("progress").value};
      }
      function ready(g){
        return g.q.d<1.6&&(index===null||g.q.i===index)&&
          (previous===null||Math.abs(g.s-previous)>=3)&&g.selected===g.q.i&&
          g.receipts.selected===(g.q.i+1)+" / "+names[g.q.i]&&
          g.receipts.position===g.s.toFixed(1)+" px"&&
          g.receipts.target===g.offsets[g.q.i].toFixed(1)+" px"&&
          g.receipts.distance===g.q.d.toFixed(1)+" px"&&g.progress===g.q.i+1;
      }
      const deadline=performance.now()+15000;
      let first=null,since=0,last=read();
      while(performance.now()<deadline){
        last=read();
        if(!ready(last)){first=null;since=0;}
        else if(!first||Math.abs(last.s-first.s)>=.1||last.w!==first.w||
          last.offsets.some((x,i)=>Math.abs(x-first.offsets[i])>=.1)){
          first=last;since=performance.now();
        }else if(performance.now()-since>=200)return last;
        await new Promise(requestAnimationFrame);
      }
      throw Error("Native rail did not settle: "+JSON.stringify({index,previous,last}));
    },{index,previous});
    assert.ok(g.snap.includes("x")&&g.snap.includes("mandatory"));
    assert.ok(g.max>0);
    const fractions=[.72,.56,.84,.65];
    for(let i=0;i<4;i++){
      assert.ok(Math.abs(g.widths[i]-g.w*fractions[i])<1.2);
      const expected=g.widths.slice(0,i).reduce((a,b)=>a+b,0)+12*i;
      assert.ok(Math.abs(g.offsets[i]-expected)<1.2);
    }
    assert.ok(Math.abs(g.max-g.offsets[3])<1.6);
    const q=g.offsets.map((v,i)=>({i,d:Math.abs(v-g.s)}))
      .sort((a,b)=>a.d-b.d||a.i-b.i)[0];
    assert.equal(g.selected,q.i);
    assert.ok(q.d<1.6,JSON.stringify({width,motion,index,g}));
    assert.equal(g.receipts.selected,(q.i+1)+" / "+["Fold","Grain","Panel","Edge"][q.i]);
    assert.equal(g.receipts.position,g.s.toFixed(1)+" px");
    assert.equal(g.receipts.target,g.offsets[q.i].toFixed(1)+" px");
    assert.equal(g.receipts.distance,q.d.toFixed(1)+" px");
    assert.equal(g.progress,q.i+1);
    return g;
  }
  async function bookmark(index){
    const want=(index+1)+" / "+["Fold","Grain","Panel","Edge"][index];
    await l("save").scrollIntoViewIfNeeded();
    await settled(index);
    await page.evaluate(()=>{
      window.proofClick=null;
      document.addEventListener("click",e=>{
        window.proofClick={target:e.target.closest("button")?.id??null,
          left:document.getElementById("rail").scrollLeft};
      },{capture:true,once:true});
    });
    await l("save").click();
    try{
      await page.waitForFunction(want=>document.getElementById("bookmark").textContent===want,
        want,{timeout:5000});
    }catch(e){
      const g=await rail.evaluate(r=>({left:r.scrollLeft,
        current:[...r.querySelectorAll(".plate")].findIndex(x=>x.matches('[aria-current="true"]')),
        focused:document.activeElement?.id,bookmark:document.getElementById("bookmark").textContent,
        capture:window.proofClick}));
      throw Error("Bookmark click after actual settled geometry: "+JSON.stringify({width,motion,want,...g}));
    }
    assert.equal(await page.evaluate(()=>window.proofClick?.target),"save");
    await text("bookmark",want);
    await settled(index);
  }
  await settled(0);await text("bookmark","1 / Fold");
  assert.equal(await l("prev").isDisabled(),true);
  if(width<=390)await l("next").tap();else await l("next").click();
  await settled(1);await text("bookmark","1 / Fold");
  await bookmark(1);
  await l("next").click();const beforeResize=await settled(2);
  await bookmark(2);
  const newWidth=width<768?width+45:width-80;
  await page.setViewportSize({width:newWidth,height:850});
  const resized=await settled(2);
  assert.ok(Math.abs(resized.offsets[2]-beforeResize.offsets[2])>5);
  await fit(page,newWidth,motion);
  await page.setViewportSize({width,height:850});await settled(2);
  await l("next").click();await settled(3);
  assert.equal(await l("next").isDisabled(),true);
  await l("restore").click();await settled(2);
  await l("undo").click();await settled(1);await text("bookmark","2 / Grain");
  await l("reset").click();await settled(0);await text("bookmark","1 / Fold");
  assert.equal(await l("undo").isDisabled(),true);
  await rail.focus();assert.ok(await rail.evaluate(e=>document.activeElement===e));
  await page.keyboard.press("ArrowRight");
  await settled(null,0);
  await l("reset").click();await settled(0);
  await rail.evaluate(e=>e.scrollBy({left:e.clientWidth,behavior:"instant"}));
  await settled(null,0);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=edge"]').click();
  await settled(3);await text("bookmark","4 / Edge");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1280])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted native scroll snap journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
