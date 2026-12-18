create table companies(name text primary key, industry text, location text);
create table job_sources(id text primary key, config jsonb not null, enabled boolean default true, due timestamptz default now(), failures int default 0);
insert into job_sources(id,config) values ('Jobicy','{"type":"Jobicy"}'),('Arbeitnow','{"type":"Arbeitnow"}');
create table jobs(id text primary key, source text references job_sources, company text references companies, data jsonb not null, seen timestamptz default now());
create index jobs_search on jobs using gin(to_tsvector('simple',data->>'title'||' '||company));
create index jobs_seen on jobs(seen desc);
create table job_requirements(job_id text primary key references jobs on delete cascade, data jsonb);
create table job_verifications(id bigint generated always as identity primary key,job_id text references jobs on delete cascade, status text,evidence text);
create table recruiters(id text primary key,company text references companies,name text);
create table job_recruiters(job_id text references jobs on delete cascade,recruiter_id text references recruiters on delete cascade,primary key(job_id,recruiter_id));
create table recruiter_evidence(job_id text references jobs on delete cascade,recruiter_id text references recruiters on delete cascade,url text,primary key(job_id,recruiter_id));
create table ingestion_runs(id bigint generated always as identity primary key,source text, result text);
create table source_health(source text primary key,result text);
create table ai_usage(user_id uuid references auth.users on delete cascade,day date, provider text,calls int default 0,primary key(user_id,day,provider));
create table settings(id int primary key, config jsonb);
insert into settings values(1,'{"ai":true,"daily":4,"global":80,"interval":6}');
create table admins(id uuid primary key references auth.users on delete cascade);
create table user_feedback(id bigint generated always as identity primary key,user_id uuid references auth.users on delete cascade,job_id text references jobs on delete cascade,unique(user_id,job_id));
create function touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
do $$
declare t text;
begin
foreach t in array string_to_array('profiles,resumes,resume_versions,user_skills,user_experience,user_preferences,job_matches,saved_jobs,applications,application_events,recruiter_interactions,saved_searches,chat_conversations,chat_messages,generated_documents,interviews,reminders,notifications',',') loop
execute format('create table %I(user_id uuid references auth.users on delete cascade,id text,data jsonb not null,primary key(user_id,id))',t);
execute format('create policy own on %I for select to authenticated using (user_id = (select auth.uid()))',t);
execute format('grant select on %I to authenticated',t);
end loop;
for t in select tablename from pg_tables where schemaname='public' and tablename=any(string_to_array('companies,job_sources,jobs,job_requirements,job_verifications,recruiters,job_recruiters,recruiter_evidence,ingestion_runs,source_health,ai_usage,settings,admins,user_feedback,profiles,resumes,resume_versions,user_skills,user_experience,user_preferences,job_matches,saved_jobs,applications,application_events,recruiter_interactions,saved_searches,chat_conversations,chat_messages,generated_documents,interviews,reminders,notifications',',')) loop
execute format('alter table %I enable row level security',t);
execute format('alter table %I add created_at timestamptz default now(),add updated_at timestamptz default now()',t);
execute format('create trigger stamp before update on %I for each row execute function touch()',t);
end loop;
end$$;

create or replace function fit(op text,u uuid,p jsonb) returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare t text; x jsonb; r jsonb='{}'; k text=p->>'id'; d jsonb=p->'data'; cfg jsonb; a boolean; s text; 
tabs text[]=string_to_array('profiles,resumes,resume_versions,user_skills,user_experience,user_preferences,job_matches,saved_jobs,applications,application_events,recruiter_interactions,saved_searches,chat_conversations,chat_messages,generated_documents,interviews,reminders,notifications',',');
begin
select config into cfg from settings where id=1;
a:=exists(select 1 from admins where id=u);
if op='read' then
foreach t in array tabs loop
execute format('select coalesce(jsonb_agg(data order by created_at desc),''[]'') from %I where user_id=$1',t) into x using u;
r:=r||jsonb_build_object(t,x);
end loop;
return r||jsonb_build_object('admin',a);
elsif op='save' then
for x in select value from jsonb_array_elements(p) loop
t:=x->>'table'; k:=x->>'id'; d:=x->'data';
if not(t=any(tabs)) then raise exception 'invalid'; end if;
if d is null then execute format('delete from %I where user_id=$1 and id=$2',t) using u,k;
else
execute format('insert into %I(user_id,id,data) values($1,$2,$3) on conflict(user_id,id) do update set data=excluded.data',t) using u,k,d||jsonb_build_object('id',k);
end if;
end loop;
elsif op='list' then
return coalesce((select jsonb_agg(data) from (select j.data from jobs j join job_sources b on j.source=b.id where b.enabled and j.seen>now()-interval '8 days' and (coalesce(k,'')='' or to_tsvector('simple',j.data->>'title'||' '||j.company) @@ plainto_tsquery('simple',k)) order by j.seen desc,j.id limit 50 offset (p->>'offset')::int) q),'[]');
elsif op='get' then return (select data from jobs where id=k);
elsif op='allowed' then return coalesce((select jsonb_agg(config) from job_sources where enabled),'[]');
elsif op='report' then insert into user_feedback(user_id,job_id) values(u,k) on conflict do nothing;
elsif op='quota' then
perform pg_advisory_xact_lock(728);
if not (cfg->>'ai')::boolean or (select coalesce(sum(calls),0) from ai_usage where day=current_date and provider=k)>=least((cfg->>'global')::int,(p->>'max')::int) or (select coalesce(sum(calls),0) from ai_usage where day=current_date and user_id=u)>=(cfg->>'daily')::int then return 'false'; end if;
insert into ai_usage(user_id,day,provider,calls) values(u,current_date,k,1) on conflict(user_id,day,provider) do update set calls=ai_usage.calls+1;
return 'true';
elsif op='claim' then
update job_sources set due=now()+interval '20 minutes' where id=(select id from job_sources where enabled and due<=now() order by due limit 1 for update skip locked) returning to_jsonb(job_sources.*) into r;
return r;
elsif op='finish' then
update job_sources set failures=case when p?'error' then failures+1 else 0 end,due=now()+make_interval(hours=>case when p?'error' then least(48,2^least(failures,6))::int else (cfg->>'interval')::int end) where id=k;
s:=coalesce(p->>'error',jsonb_array_length(d)::text||' jobs');
insert into ingestion_runs(source,result) values(k,s);
insert into source_health(source,result) values(k,s) on conflict(source) do update set result=s;
for x in select value from jsonb_array_elements(d) loop
insert into companies(name,industry,location) values(x->>'company',x->>'industry',x->>'location') on conflict do nothing;
if exists(select 1 from jobs where id=x->>'id' and (data->>'checked')::timestamptz>now()-interval '1 day' and data->>'status' in ('Verified Open','Closed','Expired')) then
select x||jsonb_build_object('checked',data->'checked','evidence',data->'evidence','status',data->'status') into x from jobs where id=x->>'id';
end if;
insert into jobs(id,source,company,data) values(x->>'id',k,x->>'company',x) on conflict(id) do update set data=x,seen=now(),source=k,company=excluded.company;
insert into job_requirements(job_id,data) values(x->>'id',x->'skills') on conflict(job_id) do update set data=excluded.data;
if x->>'contact'<>'' then
s:=(x->>'company')||':'||(x->>'contact');
insert into recruiters(id,company,name) values(s,x->>'company',x->>'contact') on conflict do nothing;
insert into job_recruiters values(x->>'id',s) on conflict do nothing;
insert into recruiter_evidence values(x->>'id',s,x->>'url') on conflict do nothing;
end if;
end loop;
elsif op='verify' then
update jobs set data=data||d where id=k;
insert into job_verifications(job_id,status,evidence) values(k,d->>'status',d->>'evidence');
elsif op='stale' then
return coalesce((select jsonb_agg(j.data) from (select data from jobs where source='Jobicy' and seen<now()-interval '6 hours' and seen>now()-interval '8 days' and data->>'status'<>'Closed' and updated_at<now()-interval '6 hours' and exists(select 1 from job_sources where id='Jobicy' and enabled) order by updated_at limit 100) j),'[]');
elsif op='rechecked' then
for x in select value from jsonb_array_elements(p) loop
update jobs set data=data||x where id=x->>'id';
end loop;
elsif op='notify' then
insert into notifications(user_id,id,data)
select f.user_id,'daily-'||current_date,jsonb_build_object('id','daily-'||current_date,'job',suggestion.id,'date',current_date,'text','Daily pick · '||suggestion.company||' · '||(suggestion.data->>'title'))
from profiles f cross join lateral (
select j.id,j.data,j.company from jobs j join job_sources s on j.source=s.id and s.enabled
where j.created_at>=now()-interval '1 day' and j.data->>'status' not in ('Closed','Expired','Potentially Suspicious')
and exists(select 1 from regexp_split_to_table(lower(f.data->>'titles'),'[,; ]+') word where length(word)>1 and position(word in lower(j.data->>'title'))>0)
and not exists(select 1 from applications a where a.user_id=f.user_id and a.data->>'jobId'=j.id)
and not exists(select 1 from regexp_split_to_table(lower(f.data->>'excludeCompanies'),'[,;]+') ex where trim(ex)<>'' and position(trim(ex) in lower(j.company))>0)
order by (select count(*) from jsonb_array_elements_text(j.data->'skills') sk where position(lower(sk) in lower(f.data->>'skills'))>0) desc,j.seen desc limit 1
) suggestion
where not exists(select 1 from notifications n where n.user_id=f.user_id and n.id='daily-'||current_date)
on conflict do nothing;
insert into notifications(user_id,id,data)
select distinct on (b.user_id,j.id) b.user_id,j.id,jsonb_build_object('id',j.id,'text',j.company||' · '||(j.data->>'title'),'date',current_date,'job',j.id)
from saved_searches b join jobs j on j.created_at>now()-interval '1 day' and j.data->>'status' not in ('Closed','Expired') and position(lower(b.data->>'term') in lower((j.data->>'title')||' '||j.company||' '||(j.data->>'location')||' '||(j.data->>'skills')))>0 join job_sources s on s.id=j.source and s.enabled 
on conflict do nothing;
insert into notifications(user_id,id,data)
select user_id,id||key||value,jsonb_build_object('id',id||key||value,'text',key||' · '||(data->>'company'),'date',value) from applications cross join lateral jsonb_each_text(data)
where coalesce(data->>'archive','false')='false' and key in ('assessment','interview','followUp') and value between current_date::text and (current_date+2)::text on conflict do nothing;
insert into notifications(user_id,id,data)
select b.user_id,b.id||(j.data->>'status'),jsonb_build_object('id',b.id||(j.data->>'status'),'text',j.company||' · '||(j.data->>'status'),'date',current_date)
from applications b join jobs j on j.id=b.data->>'jobId' where j.data->>'status'<>b.data->>'status' on conflict do nothing;
delete from ingestion_runs where created_at<now()-interval '30 days';
delete from jobs where seen<now()-interval '30 days';
elsif a and op='admin' then
return jsonb_build_object('config',cfg,'sources',(select jsonb_agg(b) from job_sources b),'runs',(select jsonb_agg(b) from (select * from ingestion_runs order by id desc limit 15)b),'users',(select count(*) from profiles),'jobs',(select count(*) from jobs),'reports',(select jsonb_agg(distinct job_id) from user_feedback),'usage',(select coalesce(sum(calls),0) from ai_usage where day=current_date));
elsif a and op='settings' then update settings set config=d where id=1;
elsif a and op='board' then insert into job_sources(id,config,enabled) values(k,d,(p->>'enabled')::boolean) on conflict(id) do update set enabled=excluded.enabled,due=now();
elsif a and op='refresh' then update job_sources set due=now()-interval '1 day' where id=k;
else raise exception 'denied'; end if;
return 'true';end$$;
revoke all on function fit(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function fit(text,uuid,jsonb) to service_role;
