import json, urllib.request, urllib.error, psycopg2, time
SB='https://ddjdejmzuucdbsprigbz.supabase.co'; ANON='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE'
pw=open('/home/sandbox/.vault/supabase-database-sohag-properties-project-postgres-db-passw-454951/password').read().strip()
def newconn():
    k=psycopg2.connect(host='aws-1-eu-west-1.pooler.supabase.com',port=6543,dbname='postgres',user='postgres.ddjdejmzuucdbsprigbz',password=pw,sslmode='require')
    k.autocommit=True; cu=k.cursor(); cu.execute("reset role"); cu.execute("reset all"); return k,cu
conn,c=newconn()
print('current_user',end=' '); c.execute("select current_user, session_user"); print(c.fetchone())
def api(method,path,body=None):
    h={'apikey':ANON,'Content-Type':'application/json','Authorization':'Bearer '+ANON}
    req=urllib.request.Request(SB+path,data=json.dumps(body).encode() if body is not None else None,headers=h,method=method)
    try:
        r=urllib.request.urlopen(req); t=r.read().decode(); return r.status,(json.loads(t) if t else None)
    except urllib.error.HTTPError as e: return e.code,e.read().decode()[:200]
def rls(role,email,sql,args=None):
    c.execute("begin"); c.execute("set local role %s"%role)
    c.execute("select set_config('request.jwt.claims',%s,true)",(json.dumps({'email':email,'role':role} if email else {'role':role}),))
    try:
        c.execute(sql,args)
        try: out=('ok',c.fetchall())
        except psycopg2.ProgrammingError: out=('ok',c.rowcount)
    except Exception as e:
        out=('err',str(e).split('\n')[0][:140])
    c.execute("rollback")
    return out
R=[]
def rec(t,ok,d): R.append((t,ok,d)); print(('PASS' if ok else 'FAIL'),'|',t,'|',d)

s,d=api('GET','/rest/v1/public_kv?key=eq.abuelhamd_properties&select=key')
rec('1) زائر يقرا public_kv', s==200 and isinstance(d,list) and len(d)==1,'API %s rows %s'%(s,len(d) if isinstance(d,list) else d))
item={'id':'TEST-RLS-'+str(int(time.time())),'title':'اختبار صلاحيات صناعي','category':'المنازل والبيوت','subcategory':'منزل','location':'اختبار صناعي','totalPrice':1000000,'area':100,'images':['https://sohag-properties.github.io/img/icon-192.png'],'notes':'سجل اختبار صلاحيات - يتحذف بعد الاختبار','ownerPhone':'01000000000'}
s,d=api('POST','/rest/v1/rpc/submit_pending2',{'item':item})
rec('2) زائر يبعت طلب من الفورم', s==200 and isinstance(d,dict) and d.get('ok') is True,'API %s resp %s'%(s,str(d)[:100]))
c.execute("select coalesce(jsonb_array_length(value),0) from app_kv where key='abuelhamd_pending'"); n0=c.fetchone()[0]
c.execute("update app_kv set value=(select coalesce(jsonb_agg(x),'[]'::jsonb) from jsonb_array_elements(value) x where coalesce(x->>'id','')<>%s) where key='abuelhamd_pending'",(item['id'],))
c.execute("select coalesce(jsonb_array_length(value),0) from app_kv where key='abuelhamd_pending'"); n1=c.fetchone()[0]
print('   cleanup pending rows',n0,'->',n1)
st,v=rls('authenticated','admin@sohag-new.app',"select key from app_kv order by 1")
st2,v2=rls('authenticated','admin@sohag-new.app',"update app_kv set value=value where key='abuelhamd_properties' returning key")
rec('3) admin@sohag-new.app يقرا ويكتب app_kv', st=='ok' and len(v)==7 and st2=='ok' and len(v2)==1,'keys visible %s | update rows %s'%(len(v) if st=='ok' else v,len(v2) if st2=='ok' else v2))
syn=json.dumps([{'id':'TEST-SOHAG-1','title':'وحدة اختبار صناعية','section':'houses','area':120,'price':0,'location':'سوهاج الجديدة','photo':'x'}],ensure_ascii=False)
st,v=rls('authenticated','admin-sohag@sohag-new.app',"select key from app_kv order by 1")
st2,v2=rls('authenticated','admin-sohag@sohag-new.app',"update app_kv set value=%s::jsonb where key='sohag_new_properties' returning key",(syn,))
st3,v3=rls('authenticated','admin-sohag@sohag-new.app',"select count(*) from app_kv where key<>'sohag_new_properties'")
rec('4) admin-sohag يقرا ويكتب صفوف سوهاج بس', st=='ok' and [x[0] for x in v]==['sohag_new_properties'] and st2=='ok' and len(v2)==1 and v3[0][0]==0,
    'keys visible %s | write %s (%s row) | other keys %s'%([x[0] for x in v] if st=='ok' else v,st2,len(v2) if st2=='ok' else v2,v3[0][0] if st3=='ok' else v3))
c.execute("select md5(value::text) from app_kv where key='abuelhamd_properties'"); h1=c.fetchone()[0]
sa,va=rls('authenticated','admin-sohag@sohag-new.app',"update app_kv set value='[]'::jsonb where key='abuelhamd_properties' returning key")
sb_,vb=rls('authenticated','admin-sohag@sohag-new.app',"update app_kv set value='{\"x\":1}'::jsonb where key='abuelhamd_malls' returning key")
sc,vc=rls('authenticated','admin-sohag@sohag-new.app',"insert into app_kv(key,value) values('abuelhamd_premium','{\"x\":1}'::jsonb) returning key")
sd,vd=rls('authenticated','admin-sohag@sohag-new.app',"select count(*) from app_kv where key='sohag_new_pending'")
c.execute("select md5(value::text) from app_kv where key='abuelhamd_properties'"); h2=c.fetchone()[0]
ok5 = (va==[] if sa=='ok' else True) and (vb==[] if sb_=='ok' else True) and sc=='err' and h1==h2
rec('5) admin-sohag على إعدادات المدينة/Premium/الطابور الرئيسي = مرفوض', ok5,
    'queue upd %s %s | malls upd %s %s | premium ins %s %s | queue md5 %s | sohag_pending rows %s'%(sa,va,sb_,vb,sc,str(vc)[:60],'unchanged' if h1==h2 else 'CHANGED',vd[0][0] if sd=='ok' else vd))
se,ve=rls('anon',None,"select count(*) from app_kv")
print('   anon app_kv visible rows:',ve[0][0] if se=='ok' else ve)
bk=json.load(open('db-backup-2026-12-06/policies-and-schema.json'))['policies']
c.execute("select tablename,policyname,cmd,coalesce(qual,''),coalesce(with_check,'') from pg_policies where schemaname='public'")
now={(r[0],r[1]):r for r in c.fetchall()}
diff=[p['name'] for p in bk if (p['table'],p['name']) not in now or now[(p['table'],p['name'])][2]!=p['cmd'] or now[(p['table'],p['name'])][3]!=p['using'] or now[(p['table'],p['name'])][4]!=p['with_check']]
rec('6) السياسات القديمة زي ما هي بالحرف', not diff,'%d compared, diffs %s'%(len(bk),diff or 'none'))
c.execute("select tablename,policyname,cmd from pg_policies where schemaname='public' order by 1,2")
print('POLICIES NOW:'); [print('  ',r) for r in c.fetchall()]
c.execute("select key,length(value::text) from app_kv order by 1"); print('app_kv now',c.fetchall())
print('RESULT:','ALL PASS' if all(x[1] for x in R) else 'SOME FAILED')
