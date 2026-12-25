import json, urllib.request, urllib.error, hashlib, psycopg2

SB='https://ddjdejmzuucdbsprigbz.supabase.co'
ANON='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE'
pw=open('/home/sandbox/.vault/supabase-database-sohag-properties-project-postgres-db-passw-454951/password').read().strip()
conn=psycopg2.connect(host='aws-1-eu-west-1.pooler.supabase.com',port=6543,dbname='postgres',user='postgres.ddjdejmzuucdbsprigbz',password=pw,sslmode='require')
conn.autocommit=True
c=conn.cursor()

SOHAG_EMAIL="admin-sohag@sohag-new.app"
ALLOW="key = ANY (ARRAY['sohag_new_properties'::text, 'sohag_new_pending'::text])"
guard="(auth.jwt() ->> 'email'::text) = '%s'::text AND %s" % (SOHAG_EMAIL, ALLOW)

POL=[('app_kv','sohag_admin_read','SELECT',guard,None),
     ('app_kv','sohag_admin_ins','INSERT',None,guard),
     ('app_kv','sohag_admin_upd','UPDATE',guard,guard),
     ('client_requests','sohag_admin_req_read','SELECT',
      "(auth.jwt() ->> 'email'::text) = '%s'::text AND (location ~~* '%%سوهاج%%'::text)" % SOHAG_EMAIL,None)]

for tbl,name,cmd,using,check in POL:
    c.execute("select 1 from pg_policies where schemaname='public' and tablename=%s and policyname=%s",(tbl,name))
    if c.fetchone():
        print('exists, skip:',tbl,name); continue
    sql="create policy %s on public.%s for %s to authenticated" % (name,tbl,cmd.lower())
    if using: sql+=" using (%s)" % using
    if check: sql+=" with check (%s)" % check
    c.execute(sql); print('created:',tbl,name,cmd)

for t in ('app_kv','public_kv'):
    c.execute("insert into %s(key,value) select 'sohag_new_properties','[]'::jsonb where not exists(select 1 from %s where key='sohag_new_properties')" % (t,t))
c.execute("select (select count(*) from app_kv where key='sohag_new_properties'),(select count(*) from public_kv where key='sohag_new_properties')")
print('seed rows app/public:', c.fetchone())
print('--- sync_public_kv ---')
c.execute("select pg_get_functiondef('public.sync_public_kv'::regproc)")
print(c.fetchone()[0][:1000])
