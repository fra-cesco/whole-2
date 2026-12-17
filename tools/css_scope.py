"""Riscrive selettori CSS con un parser minimo (commenti, stringhe, blocchi annidati)."""
import re
def split_top(s,ch=','):
    out,d,buf,q=[],0,'',None
    for c in s:
        if q:
            buf+=c
            if c==q:q=None
            continue
        if c in '"\'':q=c
        elif c in '([':d+=1
        elif c in ')]':d-=1
        if c==ch and d==0:out.append(buf);buf=''
        else:buf+=c
    out.append(buf);return out
def blocks(css):
    """Restituisce lista di (prelude, body|None) al livello superiore."""
    css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
    i,n,out=0,len(css),[]
    while i<n:
        j=i;q=None
        while j<n and (q or css[j] not in '{;}'):
            if q:
                if css[j]==q:q=None
            elif css[j] in '"\'':q=css[j]
            j+=1
        if j>=n:break
        pre=css[i:j].strip()
        if css[j]==';':out.append((pre,None));i=j+1;continue
        if css[j]=='}':i=j+1;continue
        d=1;k=j+1;q=None
        while k<n and d:
            c=css[k]
            if q:
                if c==q:q=None
            elif c in '"\'':q=c
            elif c=='{':d+=1
            elif c=='}':d-=1
            k+=1
        out.append((pre,css[j+1:k-1]));i=k
    return out
NEST=('@media','@supports','@container','@layer','@scope')
def rewrite(css,fn):
    res=[]
    for pre,body in blocks(css):
        if body is None:res.append(pre+';');continue
        if pre.startswith(NEST):res.append(pre+'{'+rewrite(body,fn)+'}')
        elif pre.startswith('@'):res.append(pre+'{'+body+'}')
        else:
            sels=[s.strip() for s in split_top(pre)]
            new=[x for s in sels for x in ([fn(s)] if isinstance(fn(s),str) else fn(s)) if x]
            if new:res.append(','.join(new)+'{'+body.strip()+'}')
    return '\n'.join(res)
