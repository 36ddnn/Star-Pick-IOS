import fs from 'node:fs';
import path from 'node:path';

const SRC = 'D:\\下载';
const SPEC = path.join(SRC, '生成.txt');
// 用法：node scripts\make_demo_pack.mjs [每卷字节数，默认 6MB]
const OUT_DIR = path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '')), '..', 'output');
const PART_SIZE = Number(process.argv[2]) > 0 ? Number(process.argv[2]) : 6 * 1024 * 1024;

// ---------- 基础工具 ----------
const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(bytes) {
  let c = -1;
  for (let i = 0; i < bytes.length; i += 1) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function deflateRaw(bytes) {
  // 只有小文件（manifest）值得压缩，音频/图片直接 STORE。
  return bytes;
}

function dosTime(date) {
  const time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((date.getSeconds() / 2) & 0x1f);
  const day = (((date.getFullYear() - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0xf) << 5) | (date.getDate() & 0x1f);
  return { time, day };
}

function zipBuild(files) {
  const { time, day } = dosTime(new Date());
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const nameBytes = Buffer.from(file.name, 'utf8');
    const data = file.data;
    const crc = crc32(data);
    const local = Buffer.alloc(30 + nameBytes.length);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28);
    nameBytes.copy(local, 30);
    locals.push(local, data);

    const central = Buffer.alloc(46 + nameBytes.length);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(0, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(data.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    nameBytes.copy(central, 46);
    centrals.push(central);

    offset += local.length + data.length;
  }
  const centralSize = centrals.reduce((sum, buf) => sum + buf.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, ...centrals, end]);
}

// ---------- MP3 时长 ----------
function mp3DurationMs(buf) {
  let off = 0;
  if (buf.length > 10 && buf.toString('ascii', 0, 3) === 'ID3') {
    const size = ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    off = 10 + size;
  }
  const bitrates = {
    mpeg1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
    mpeg2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  };
  const rates = { 1: [44100, 48000, 32000], 2: [22050, 24000, 16000], 25: [11025, 12000, 8000] };
  let samples = 0;
  let sampleRate = 44100;
  let frames = 0;
  while (off + 4 <= buf.length) {
    if (buf[off] !== 0xff || (buf[off + 1] & 0xe0) !== 0xe0) { off += 1; continue; }
    const versionBits = (buf[off + 1] >> 3) & 3; // 3=MPEG1,2=MPEG2,0=MPEG2.5
    const layerBits = (buf[off + 1] >> 1) & 3; // 1=Layer III
    if (versionBits === 1 || layerBits !== 1) { off += 1; continue; }
    const bitrateIndex = (buf[off + 2] >> 4) & 0x0f;
    const rateIndex = (buf[off + 2] >> 2) & 3;
    const padding = (buf[off + 2] >> 1) & 1;
    if (bitrateIndex === 0 || bitrateIndex === 15 || rateIndex === 3) { off += 1; continue; }
    const isV1 = versionBits === 3;
    const vkey = isV1 ? 'mpeg1' : 'mpeg2';
    const sampleRateTable = rates[versionBits === 3 ? 1 : versionBits === 2 ? 2 : 25];
    sampleRate = sampleRateTable[rateIndex];
    const bitrate = bitrates[vkey][bitrateIndex] * 1000;
    const frameLen = Math.floor(((isV1 ? 144 : 72) * bitrate) / sampleRate) + padding;
    if (frameLen <= 4) { off += 1; continue; }
    samples += isV1 ? 1152 : 576;
    frames += 1;
    off += frameLen;
  }
  if (!frames || !sampleRate) return 0;
  return Math.round((samples / sampleRate) * 1000);
}

// ---------- 解析生成.txt ----------
const specText = fs.readFileSync(SPEC, 'utf8');
const specLines = specText.split(/\r?\n/).map((line) => line.trim());

function readKey(key) {
  const hit = specLines.find((line) => line.startsWith(key + '：') || line.startsWith(key + ':'));
  if (!hit) return '';
  return hit.replace(/^[^：:]+[：:]\s*/, '').trim();
}

const listName = readKey('歌单名称') || '星拾官方歌单';
const listIntro = readKey('歌单介绍') || '';
const coverPath = readKey('歌单封面');

const songBlocks = [];
let current = null;
for (const line of specLines) {
  if (!line) continue;
  const pair = line.match(/^([^：:]+)[：:]\s*(.+)$/);
  if (!pair) continue;
  const key = pair[1].trim();
  const value = pair[2].trim();
  if (key === '编号') {
    if (current) songBlocks.push(current);
    current = { title: '', artist: '', cover: '', lyrics: '', audio: '' };
    continue;
  }
  if (!current) continue;
  if (key === '歌名') current.title = value;
  else if (key === '歌手') current.artist = value;
  else if (key === '封面') current.cover = value;
  else if (key === '歌词文件' || key === '歌词') current.lyrics = value;
  else if (key === '歌曲文件' || key === '音频') current.audio = value;
}
if (current) songBlocks.push(current);

const readIfExists = (file) => (file && fs.existsSync(file) ? fs.readFileSync(file) : null);

const files = [];
const manifestSongs = [];
songBlocks.forEach((song, index) => {
  const order = index + 1;
  const dir = String(order).padStart(2, '0');
  const audioBuf = readIfExists(song.audio);
  if (!audioBuf) throw new Error('缺少音频：' + song.audio);
  const coverBuf = readIfExists(song.cover);
  const lyricText = readIfExists(song.lyrics);
  const audioExt = path.extname(song.audio).toLowerCase() || '.mp3';
  files.push({ name: `songs/${dir}/audio${audioExt}`, data: audioBuf });
  let coverName = '';
  if (coverBuf) {
    coverName = `songs/${dir}/cover${path.extname(song.cover).toLowerCase()}`;
    files.push({ name: coverName, data: coverBuf });
  }
  manifestSongs.push({
    order,
    title: song.title,
    artist: song.artist,
    source: 'local',
    src: '',
    name: path.basename(song.audio),
    duration: mp3DurationMs(audioBuf),
    lyrics: lyricText ? lyricText.toString('utf8') : '',
    cover: coverName,
    audio: `songs/${dir}/audio${audioExt}`,
  });
});

const coverBuf = readIfExists(coverPath);
const manifest = {
  format: 'xingshi.music.pack',
  version: 1,
  exportedAt: Date.now(),
  app: '1.3.6',
  playlist: { name: listName, intro: listIntro, cover: coverBuf ? 'cover' + path.extname(coverPath).toLowerCase() : '' },
  songs: manifestSongs,
};

const allFiles = [];
if (coverBuf) allFiles.push({ name: manifest.playlist.cover, data: coverBuf });
allFiles.push({ name: 'manifest.json', data: Buffer.from(JSON.stringify(manifest), 'utf8') });
allFiles.push(...files);

const zip = zipBuild(allFiles);
const packPath = path.join(OUT_DIR, '演示歌单.xsmusic');
fs.writeFileSync(packPath, zip);

// ---------- 切分 ----------
const parts = [];
const digest = crc32(zip);
let offset = 0;
let index = 1;
while (offset < zip.length) {
  const chunk = zip.subarray(offset, Math.min(offset + PART_SIZE, zip.length));
  const partName = `演示歌单.xsmusic.part${index}`;
  fs.writeFileSync(path.join(OUT_DIR, partName), chunk);
  parts.push({ name: partName, size: chunk.length });
  offset += chunk.length;
  index += 1;
}
const indexDoc = {
  format: 'xingshi.demo.parts',
  version: 1,
  file: '演示歌单.xsmusic',
  size: zip.length,
  crc32: digest.toString(16).padStart(8, '0'),
  parts,
};
fs.writeFileSync(path.join(OUT_DIR, '演示歌单.xsmusic.json'), JSON.stringify(indexDoc, null, 2) + '\n', 'utf8');

console.log(JSON.stringify({
  pack: packPath,
  size: zip.length,
  crc32: indexDoc.crc32,
  songs: manifestSongs.length,
  parts,
}, null, 2));

