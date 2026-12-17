import base64, json, re
meta = json.load(open('parts/parts.json'))['parts']
html = open('template.html', encoding='utf-8').read()
for name, m in meta.items():
    for key in ('x', 'y', 'w', 'h'):
        html = html.replace('{{%s.%s}}' % (name, key), str(m[key]))
    data = base64.b64encode(open(f'parts/{name}.png', 'rb').read()).decode()
    html = html.replace('{{IMG_%s}}' % name, 'data:image/png;base64,' + data)
assert '{{' not in html, re.findall(r'\{\{[^}]+\}\}', html)[:5]
open('luffy-layered-demo.html', 'w', encoding='utf-8').write(html)
print('built', len(html) // 1024, 'KB')
