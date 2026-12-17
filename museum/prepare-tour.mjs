// Run from museum after replacing a wall map or an original artwork.
import sharp from 'sharp'
import { readdir, mkdir, writeFile } from 'node:fs/promises'
const embedded = {}
for (const dir of ['draft', 'preview']) {
  for (const file of await readdir('public/' + dir)) {
    if (!file.endsWith('.webp')) continue
    const key = dir + '/' + file
    const bytes = await sharp('public/' + key).resize(dir === 'draft' ? 460 : 360).webp({ quality: 54 }).toBuffer()
    embedded[key] = 'data:image/webp;base64,' + bytes.toString('base64')
  }
}
await writeFile('src/room-previews.json', JSON.stringify(embedded, null, 2) + '\n')
await mkdir('public/display', {recursive:true})
for (const file of await readdir('public/art')) {
  if (!file.endsWith('.webp')) continue
  await sharp('public/art/' + file).resize(960, 960, {fit:'inside', withoutEnlargement:true})
    .webp({ quality: 82 }).toFile('public/display/' + file)
}
