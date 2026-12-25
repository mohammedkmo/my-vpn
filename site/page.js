'use strict';
const root = document.documentElement, said = document.getElementById('said');
document.getElementById('theme').addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { } });
for (const b of document.querySelectorAll('[data-copy]')) {
  const label = b.querySelector('span'), first = label.textContent; let timer;
  b.addEventListener('click', async () => {
    const from = document.getElementById(b.dataset.copy);
    try { await navigator.clipboard.writeText(from.textContent.trim() + '\n'); label.textContent = b.dataset.done; said.textContent = b.dataset.done; clearTimeout(timer); timer = setTimeout(() => { label.textContent = first; said.textContent = ''; }, 2500); }
    catch (e) { getSelection().selectAllChildren(from); }   // copying is blocked: leave the text selected instead
  });
}
