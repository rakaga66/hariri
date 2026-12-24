export function pad(box, save, ask) { const b = document.createElement('button'); b.textContent = 'From JS'; b.onclick = async () => { await save('js'); box.append(await ask()) }; box.append(b) }
