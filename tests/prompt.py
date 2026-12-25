"""The prompt is shown in the README and on the website. This checks that both say the same: python3 tests/prompt.py"""
import os
at = lambda *p: open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', *p), encoding='utf-8').read()
for readme, prompt in (('README.md', 'prompt.en.txt'), ('README.ar.md', 'prompt.ar.txt')):
    assert '```text\n' + at('site', prompt).strip() + '\n```' in at(readme), f'{readme} and site/{prompt} differ'
print('ok')
import html
for page, prompt in (('index.html', 'prompt.en.txt'), ('ar.html', 'prompt.ar.txt')):
    assert '>' + html.escape(at('site', prompt).strip(), quote=False) + '</div>' in at('site', page), f'{page} and {prompt} differ'
print('website ok')
