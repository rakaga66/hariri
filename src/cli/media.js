// ffmpeg وffprobe من جهاز المستخدم. كل المعاملات قائمة، فما يمر اسم ملف على shell ولا على وصف فلتر
import { spawn, spawnSync } from 'node:child_process'
import { Oops } from './project.js'

let ok = null
export function need() { if (ok) return; for (const n of ['ffmpeg', 'ffprobe']) if (spawnSync(n, ['-version'], { stdio: 'ignore' }).status !== 0) throw new Oops(`This needs ${n}, and it was not found. Get it from https://ffmpeg.org/download.html, then open a new terminal.${process.platform === 'win32' ? ' On Windows: winget install Gyan.FFmpeg' : process.platform === 'darwin' ? ' On a Mac: brew install ffmpeg' : ''}`); ok = true }
export function run(bin, args, { input, onOut, onErr } = {}) {
  const p = spawn(bin, args, { stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'], windowsHide: true }), out = []; let err = ''; p.stdout.on('data', d => onOut ? onOut(d) : out.push(d)); p.stderr.on('data', d => { err = (err + d).slice(-60000); onErr?.(d) })
  const done = new Promise((yes, no) => { p.once('error', e => no(new Oops(`${bin}: ${e.message}`))); p.once('close', c => c === 0 ? yes({ out: Buffer.concat(out), err }) : no(new Oops(`${bin} stopped: ${err.trim().split('\n').filter(l => !/^\s*$|Conversion failed|^\[out#|^Error while|Nothing was written/.test(l)).slice(-3).join('\n  ') || 'exit code ' + c}`))) }); done.catch(() => {})
  if (!input) return done; p.stdin.on('error', () => {})
  return { done, end: () => { p.stdin.end(); return done }, kill: () => p.kill(), write: b => p.exitCode !== null || p.stdin.destroyed ? done : p.stdin.write(b) ? null : Promise.race([new Promise(r => p.stdin.once('drain', r)), done]) }
}
export const ff = (args, o) => run('ffmpeg', ['-hide_banner', '-nostdin', '-y', '-loglevel', o?.level || 'error', ...args], o)
export async function probe(file) {
  const j = JSON.parse((await run('ffprobe', ['-v', 'error', '-of', 'json', '-show_format', '-show_streams', '-i', file])).out), V = j.streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic), A = j.streams.find(s => s.codec_type === 'audio'), q = s => { const [a, b] = String(s || '0/1').split('/').map(Number); return b ? a / b : 0 }, o = { file, dur: Math.round((+j.format.duration || +V?.duration || +A?.duration || 0) * 1000) }
  if (V) {
    const rot = ((Math.round(V.side_data_list?.find(d => d.rotation !== undefined)?.rotation ?? 0) % 360) + 360) % 360, sar = /^(\d+):(\d+)$/.exec(V.sample_aspect_ratio || ''), k = sar && +sar[1] && +sar[2] ? sar[1] / sar[2] : 1, w = Math.round(V.width * k), turn = rot === 90 || rot === 270
    // بدون وصف ألوان: الدقة العالية bt709 والقديمة bt601، مثل ما تعرضها المشغلات
    const known = { bt709: 'bt709', smpte170m: 'smpte170m', bt470bg: 'smpte170m', bt2020nc: 'bt2020nc', bt2020ncl: 'bt2020nc' }[V.color_space]; o.v = { w: turn ? V.height : w, h: turn ? w : V.height, rot, fps: q(V.avg_frame_rate) || q(V.r_frame_rate), rate: q(V.r_frame_rate), frames: +V.nb_frames || null, pix: V.pix_fmt, codec: V.codec_name, matrix: known || (Math.max(V.width, V.height) >= 1280 || Math.min(V.width, V.height) >= 720 ? 'bt709' : 'smpte170m'), range: V.color_range === 'pc' || /^yuvj/.test(V.pix_fmt) ? 'pc' : 'tv', trc: V.color_transfer || null, hdr: ['smpte2084', 'arib-std-b67'].includes(V.color_transfer) ? V.color_transfer : V.color_primaries === 'bt2020' || /^bt2020/.test(V.color_space) ? 'bt2020' : null, dur: Math.round((+V.duration || 0) * 1000) || o.dur }
  }
  if (A) o.a = { rate: +A.sample_rate, ch: A.channels, codec: A.codec_name }; return o
}
