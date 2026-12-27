// Quaternius Stylized Nature MegaKit (CC0) → out/envn.glb : 나무 4 · 덤불 2 · 바위 3 · 고사리·풀·꽃·버섯
import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, mergeDocuments, unpartition, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
await MeshoptSimplifier.ready;
const io = new NodeIO(), A = '/home/claude/dl/nature/x/glTF/';
const L = { tC4: 'CommonTree_4', tC5: 'CommonTree_5', tP1: 'Pine_1', tP5: 'Pine_5', bush: 'Bush_Common', bushF: 'Bush_Common_Flowers', rk1: 'Rock_Medium_1', rk2: 'Rock_Medium_2', rk3: 'Rock_Medium_3', fern: 'Fern_1', plant: 'Plant_1_Big', flw: 'Flower_3_Group', mush: 'Mushroom_Common' };
const BARK_T = { tC4: 420, tC5: 380, tP1: 420, tP5: 300 };
let doc = null;
for (const [k, f] of Object.entries(L)) {
  const d = await io.read(A + f + '.gltf'); await d.transform(weld({ tolerance: 0.0005 }));
  d.getRoot().listMeshes().forEach(m => m.listPrimitives().forEach(p => {
    for (const s of p.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(s)) p.setAttribute(s, null);
    const nm = p.getMaterial().getName(), tgt = nm.startsWith('Bark') ? BARK_T[k] : (k === 'mush' ? 260 : 0);
    if (tgt) { const idx = p.getIndices(), pos = p.getAttribute('POSITION'), ia = new Uint32Array(idx.getArray()), pa = new Float32Array(pos.getArray()); { const first = new Map(); const rm = new Uint32Array(pa.length / 3); for (let v = 0; v < rm.length; v++) { const key = Math.round(pa[v * 3] * 500) + ',' + Math.round(pa[v * 3 + 1] * 500) + ',' + Math.round(pa[v * 3 + 2] * 500); if (!first.has(key)) first.set(key, v); rm[v] = first.get(key); } for (let q = 0; q < ia.length; q++) ia[q] = rm[ia[q]]; } const [out, err] = MeshoptSimplifier.simplify(ia, pa, 3, tgt * 3, 0.06, ['Prune', 'Permissive']); idx.setArray(out.length > 65535 * 0 ? new Uint32Array(out) : out); }
  }));
  const sc = d.getRoot().listScenes()[0], ch = sc.listChildren(); const g = d.createNode(k); ch.forEach(c => { sc.removeChild(c); g.addChild(c); }); sc.addChild(g);
  if (!doc) doc = d; else { mergeDocuments(doc, d); const r = doc.getRoot(), scs = r.listScenes(), last = scs[scs.length - 1]; last.listChildren().forEach(c => { last.removeChild(c); scs[0].addChild(c); }); last.dispose(); }
}
const R = doc.getRoot();
R.listMaterials().forEach(m => { m.setMetallicFactor(0).setRoughnessFactor(1).setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null); });
await doc.transform(dedup(), prune());
for (const t of R.listTextures()) {
  const uri = t.getURI() || t.getName(), leafy = /Lea|Flower/i.test(uri), size = /Bark|Rocks|Mushroom/i.test(uri) ? 256 : /Flower/i.test(uri) ? 256 : 512;
  const img = sharp(Buffer.from(t.getImage())).resize(size, size, { fit: 'fill' });
  const buf = leafy ? await img.png({ palette: true, colours: 96, compressionLevel: 9 }).toBuffer() : await img.jpeg({ quality: 82 }).toBuffer();
  t.setImage(buf).setMimeType(leafy ? 'image/png' : 'image/jpeg').setURI((uri.replace(/\.[a-z]+$/i, '')) + (leafy ? '.png' : '.jpg')); console.log('tex', uri, size, (buf.length / 1024).toFixed(0) + 'KB');
}
await doc.transform(dedup(), prune(), unpartition());
await io.write('out/envn.glb', doc);
console.log((fs.statSync('out/envn.glb').size / 1024).toFixed(0) + 'KB', 'tex', R.listTextures().length, 'mats', R.listMaterials().map(m => m.getName() + ':' + m.getAlphaMode()).join(' '));
R.listScenes()[0].listChildren().forEach(n => { let s = ''; n.traverse(x => { const m = x.getMesh(); if (m) m.listPrimitives().forEach(p => s += p.getMaterial().getName().slice(0, 12) + '=' + p.getIndices().getCount() / 3 + ' '); }); console.log(' ', n.getName(), s); });
