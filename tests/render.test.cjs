const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('content.js','utf8');
const functions = source.slice(source.indexOf('  async function renderFrame'), source.indexOf('  function toast'));
for (const padding of [24,48,80]) for (const frame of ['clean', 'mac', 'mac-dark']) for (const finish of ['default','glass','bezel']) test(`${frame}/${finish}/${padding}: Retina export preserves pixels and selected colors`, async () => {
  const stops = [], draws = [];
  const context = {
    createLinearGradient: () => ({addColorStop:(...args)=>stops.push(args)}),
    createRadialGradient: () => ({addColorStop(){}}),
    beginPath(){},moveTo(){},lineTo(){},closePath(){},arc(){},stroke(){},strokeRect(){},fillText(){},clip(){},fillRect(){},save(){},restore(){},fill(){},
    drawImage:(...args)=>draws.push(args)
  };
  const png = {type:'image/png'};
  const canvas = {getContext:()=>context,toBlob:callback=>callback(png)};
  class Image {constructor(){this.naturalWidth=2880;this.naturalHeight=1800;} async decode(){}}
  const sandbox={Image,document:{createElement:()=>canvas}};
  vm.createContext(sandbox);
  vm.runInContext(functions+'\nthis.render = renderFrame;',sandbox);
  const result=await sandbox.render('capture',['#202531','#202531','#202531'],1440,frame,finish,padding);
  assert.equal(result,png);
  assert.equal(canvas.width,2880+padding*4);
  assert.equal(canvas.height,1912+padding*4);
  assert.deepEqual(stops.slice(0,3),[[0,'#202531'],[.5,'#202531'],[1,'#202531']]);
  assert.equal(draws[0][1],padding*2);
  assert.equal(draws[0][3],2880);
  assert.equal(draws[0][4],1800);
  assert.equal(draws[0][3]/draws[0][4],2880/1800);
  assert.equal(draws[0][2],padding*2 + (['mac','mac-dark'].includes(frame) ? 112 : 56));
});
test('style previews reuse decoded image and never encode PNG', () => {
  let encodings = 0;
  const draws = [];
  const ctx = {createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),beginPath(){},moveTo(){},lineTo(){},closePath(){},clip(){},fillRect(){},save(){},restore(){},fill(){},arc(){},stroke(){},strokeRect(){},fillText(){},drawImage:(...args)=>draws.push(args)};
  const canvas = {getContext:()=>ctx,toBlob(){encodings++;}};
  const sandbox = {document:{createElement:()=>canvas}};
  vm.createContext(sandbox);
  vm.runInContext(functions+'\nthis.draw = drawFrame;',sandbox);
  const image = {naturalWidth:5760,naturalHeight:3600};
  for (const frame of ['clean','browser','clean']) {
    sandbox.draw(image,['#fff','#ddd','#bbb'],1440,frame,canvas,1600);
    assert.ok(canvas.width <= 1601);
    assert.equal(draws.at(-1)[0],image);
  }
  assert.equal(encodings,0);
  assert.equal(draws.length,3);
});
