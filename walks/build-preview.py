import io, sys
src = 'index.html'
dst = 'preview/index.html'
s = io.open(src, encoding='utf-8').read()

# preview-only patch: show a readable date next to the native date field
old = "(0,K.jsx)(`span`,{children:S?`تاريخ آخر`:`Another date`})"
new = ("(0,K.jsx)(`span`,{children:(S?`تاريخ آخر`:`Another date`)+(se?` — `+(function(d){try{return d.toLocaleDateString(S?`ar-EG`:`en-GB`,{day:`numeric`,month:`long`});}catch(e){return ``;}})(new Date(se+`T00:00:00`)):``)})")
if old in s and new not in s:
    s = s.replace(old, new, 1)
    print('date label patch: applied')
else:
    print('date label patch: TARGET NOT FOUND')

layer = '' if 'id="pf-lang"' in s else io.open('walks/lang-layer.html', encoding='utf-8').read()
i = s.rfind('</body>')
s = s[:i] + layer + '\n' + s[i:]
io.open(dst, 'w', encoding='utf-8').write(s)
print('preview rebuilt:', len(s))
