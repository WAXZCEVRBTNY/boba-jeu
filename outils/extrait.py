# Montre un seul morceau du code au lieu de lignes entieres. Python seul, rien a installer.
#   python3 extrait.py FICHIER NOM [MAX]     la definition de NOM (const, let, function, activite "nom:[...]"), MAX caracteres (3000)
#   python3 extrait.py FICHIER -c TEXTE [N]  chaque endroit ou TEXTE apparait, N caracteres autour (90), 25 endroits au plus
import re,sys
def fin(s,i,bloc=0):
    """fin de l'expression qui commence en i : ; ou , ou fermeture au niveau zero (bloc=1 : la fermeture seulement), en sautant chaines, gabarits, regex et commentaires"""
    p=[];n=len(s);av=''
    while i<n:
        c=s[i]
        if p and p[-1]=='`':
            if c=='\\': i+=2;continue
            if c=='`': p.pop();av='x'
            elif s.startswith('${',i): p.append('$');i+=2;av='';continue
            i+=1;continue
        if c in '\'"':
            i+=1
            while i<n and s[i]!=c: i+=2 if s[i]=='\\' else 1
            i+=1;av='x';continue
        if c=='`': p.append('`');i+=1;continue
        if s.startswith('//',i): i=s.find('\n',i);i=n if i<0 else i;continue
        if s.startswith('/*',i): i=s.find('*/',i)+2;continue
        if c=='/' and (not av or av in '(,=:[!&|?{};+-*%<>~^' or re.search(r'\breturn\s*$',s[max(0,i-12):i])):
            i+=1;k=0
            while i<n and (s[i]!='/' or k):
                if s[i]=='\\': i+=1
                elif s[i]=='[': k=1
                elif s[i]==']': k=0
                i+=1
            i+=1;av='x';continue
        if c in '([{': p.append(c)
        elif c in ')]}':
            if not p: return i
            q=p.pop()
            if q=='$': i+=1;continue
        elif c in ';,' and not p and not bloc: return i
        if not c.isspace(): av=c
        i+=1
    return n
def main():
    f,nom=sys.argv[1:3];s=open(f,encoding='utf-8').read();L=lambda i:s.count('\n',0,i)+1
    if nom=='-c':
        t=sys.argv[3];r=int(sys.argv[4]) if len(sys.argv)>4 else 90;l=[m.start() for m in re.finditer(re.escape(t),s)]
        for i in l[:25]: print(f'L{L(i)}: '+s[max(0,i-r):i+len(t)+r].replace('\n','⏎'))
        print(f'{len(l)} endroits');return
    mx=int(sys.argv[3]) if len(sys.argv)>3 else 3000;e=re.escape(nom);vu=set()
    for m in re.finditer(r'(?<![\w$.])(?:async\s+)?function\s+'+e+r'\s*\(|(?<![\w$.])'+e+r'\s*(?:=(?![=>])|:\s*(?=[\[{(]|function))',s):
        a=m.start()
        if 'function' in m.group():
            b=fin(s,s.index('{',fin(s,m.end(),1))+1,1)+1
        else: b=fin(s,m.end())
        if a in vu or b-a<len(nom)+2: continue
        vu.add(a);t=s[a:b];print(f'--- L{L(a)}, {len(t)} caracteres');print(t[:mx]+(f'\n[coupe, {len(t)-mx} de plus]' if len(t)>mx else ''))
    if not vu: print('pas de definition ; essayer : -c '+nom)
if __name__=='__main__': main()
