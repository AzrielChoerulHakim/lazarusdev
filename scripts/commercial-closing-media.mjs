import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const limit=3.5;
function run(cmd,args){const r=spawnSync(cmd,args,{maxBuffer:64*1024*1024,timeout:90000});if(r.error||r.status!==0)throw new Error(cmd+' '+(r.error||r.stderr.toString()));return r.stdout;}
function mad(a,b){assert.equal(a.length,b.length);assert.ok(a.length>0);let total=0;for(let i=0;i<a.length;i++)total+=Math.abs(a[i]-b[i]);return total/a.length;}
assert.equal(mad(Buffer.from([0,10,20]),Buffer.from([0,10,20])),0);
assert.ok(mad(Buffer.from([0,0,0]),Buffer.from([20,20,20]))>limit,'failure injection must reject a visible loop cut');
const report=[];
for(const variant of ['desktop','mobile']){
 const file='assets/world/closing/closing-'+variant+'.mp4';
 const meta=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=width,height,nb_read_frames,avg_frame_rate','-of','json',file]).toString()).streams[0];
 const {width,height}=meta,count=Number(meta.nb_read_frames);assert.ok(Number.isInteger(count)&&count>2&&width>0&&height>0,'decoded video metadata');
 const indices=[0,1,count-2,count-1];
 const raw=run('ffmpeg',['-v','error','-threads','1','-i',file,'-filter_threads','1','-vf','select='+indices.map(i=>'eq(n\\,'+i+')').join('+'),'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','pipe:1']);
 const size=width*height*3;assert.equal(raw.length,indices.length*size,'exact decoded frame count');
 const frame=i=>raw.subarray(i*size,(i+1)*size);
 const seam=mad(frame(0),frame(3)),before=mad(frame(2),frame(3)),after=mad(frame(0),frame(1));
 const result={variant,width,height,count,fps:meta.avg_frame_rate,firstIndex:0,lastIndex:count-1,loop:seam,adjacentBefore:before,adjacentAfter:after,limit,pass:seam<limit};
 report.push(result);console.log('CLOSING_DECODE '+JSON.stringify(result));
}
mkdirSync('artifacts/print',{recursive:true});writeFileSync('artifacts/print/closing-decoded-loop.json',JSON.stringify(report,null,2));
assert.ok(report.every(r=>r.pass),'decoded first/last frame seam exceeds existing 3.5 RGB MAD threshold');
console.log('CLOSING_DECODE_PASS');
