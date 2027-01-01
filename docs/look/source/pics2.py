from tint import *; import os,sys
os.makedirs('../page/img',exist_ok=True); n=0
for w in ('table','room','bowl'):
    for m in ('dark','light'):
        for d in ('walnut','oak','black'):
            if all(os.path.exists(f'r2/{w}-{m}-{d}-{p}.png') for p in ('white','black')): save(pair(w,m,d),f"../page/img/{w}-{m}-{d}.webp",74); n+=1
print(n,'of 18 pictures,',sum(os.path.getsize('../page/img/'+f) for f in os.listdir('../page/img'))//1024,'KB')
