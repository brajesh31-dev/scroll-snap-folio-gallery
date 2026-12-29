import assert from "node:assert/strict";
import test from "node:test";
import {plates,offsets,nearest,step,gap} from "../site/model.mjs";
test("All integer widths and sampled positions vs independent accumulated-width oracle",()=>{
  let count=0;
  for(let w=280;w<=1280;w+=5){
    const widths=[72,56,84,65].map(p=>w*p/100);
    const positions=widths.map((_,i)=>widths.slice(0,i).reduce((a,b)=>a+b,0)+gap*i);
    const actual=offsets(w);
    actual.forEach((v,i)=>assert.ok(Math.abs(v-positions[i])<1e-9));
    for(let part=0;part<=40;part++){
      const left=positions[3]*part/40;
      const oracle=positions.map((v,i)=>({i,d:Math.abs(v-left)}))
        .sort((a,b)=>a.d-b.d||a.i-b.i)[0];
      const q=nearest(positions,left);
      assert.equal(q.index,oracle.i);assert.equal(q.distance,oracle.d);
      count++;
    }
  }
  assert.equal(count,8241);
});
test("Exact ties, boundary stepping and plate count",()=>{
  assert.equal(plates.length,4);
  assert.deepEqual(nearest([0,100,200],50),{index:0,target:0,distance:50});
  assert.equal(nearest([0,100,200],150).index,1);
  for(let i=0;i<4;i++)for(const dir of [-1,1]){
    assert.equal(step(i,dir),Math.max(0,Math.min(3,i+dir)));
  }
  assert.throws(()=>offsets(0),RangeError);
});
