const express=require('express'),Database=require('better-sqlite3'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),cookie=require('cookie-parser'),helmet=require('helmet'),rate=require('express-rate-limit'),fs=require('fs');
const {JWT_SECRET,ADMIN_EMAIL,ADMIN_PASSWORD,PORT=3000,NODE_ENV}=process.env;
if(!JWT_SECRET||JWT_SECRET.length<32){console.error('Set JWT_SECRET (32+ chars) in .env');process.exit(1)}
const db=new Database(process.env.DB_FILE||'portfolio.db');
db.exec(`create table if not exists users(id integer primary key,email text unique not null,hash text not null,role text not null check(role in('admin','editor')),created text default current_timestamp);
create table if not exists content(id integer primary key check(id=1),json text not null)`);
if(!db.prepare('select 1 from users').get()){
  if(!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.length<8){console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars) in .env for first run');process.exit(1)}
  db.prepare('insert into users(email,hash,role) values(?,?,?)').run(ADMIN_EMAIL.trim().toLowerCase(),bcrypt.hashSync(ADMIN_PASSWORD,12),'admin');
}
if(!db.prepare('select 1 from content').get())db.prepare('insert into content(id,json) values(1,?)').run(fs.readFileSync(__dirname+'/seed.json','utf8'));
const DUMMY=bcrypt.hashSync('x',12),emailOk=e=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const app=express();app.set('trust proxy',1);
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],scriptSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'"],imgSrc:["'self'","data:"],objectSrc:["'none'"]}}}));
app.use(express.json({limit:'200kb'}),cookie());
app.use('/api',(q,r,n)=>q.method==='GET'||q.headers['x-requested-with']==='portfolio'?n():r.status(403).json({error:'Bad request'}));
function auth(q,r,n){try{const t=jwt.verify(q.cookies.token,JWT_SECRET);const u=db.prepare('select id,email,role from users where id=?').get(t.id);if(!u)throw 0;q.user=u;n()}catch{r.status(401).json({error:'Please log in'})}}
const admin=(q,r,n)=>q.user.role==='admin'?n():r.status(403).json({error:'Admin only'});
app.get('/api/content',(q,r)=>r.type('json').send(db.prepare('select json from content where id=1').get().json));
app.post('/api/login',rate({windowMs:15*60e3,max:10,message:{error:'Too many attempts. Try again in 15 minutes.'}}),async(q,r)=>{
  const e=String(q.body.email||'').trim().toLowerCase(),u=db.prepare('select * from users where email=?').get(e);
  const ok=await bcrypt.compare(String(q.body.password||''),u?u.hash:DUMMY);
  if(!u||!ok)return r.status(401).json({error:'Incorrect email or password'});
  r.cookie('token',jwt.sign({id:u.id},JWT_SECRET,{expiresIn:'8h'}),{httpOnly:true,sameSite:'strict',secure:NODE_ENV==='production',maxAge:8*36e5});
  r.json({email:u.email,role:u.role});
});
app.post('/api/logout',(q,r)=>{r.clearCookie('token');r.json({ok:1})});
app.get('/api/me',auth,(q,r)=>r.json({email:q.user.email,role:q.user.role}));
app.put('/api/content',auth,(q,r)=>{const b=q.body;if(!b||typeof b.name!=='string'||!Array.isArray(b.exp))return r.status(400).json({error:'Invalid content'});db.prepare('update content set json=? where id=1').run(JSON.stringify(b));r.json({ok:1})});
app.get('/api/users',auth,admin,(q,r)=>r.json(db.prepare('select id,email,role from users order by id').all()));
app.post('/api/users',auth,admin,async(q,r)=>{const e=String(q.body.email||'').trim().toLowerCase(),p=String(q.body.password||''),role=q.body.role==='admin'?'admin':'editor';
  if(!emailOk(e)||p.length<8)return r.status(400).json({error:'Enter a valid email and an 8+ character password'});
  try{db.prepare('insert into users(email,hash,role) values(?,?,?)').run(e,await bcrypt.hash(p,12),role);r.json({ok:1})}catch{r.status(409).json({error:'That email already exists'})}});
app.patch('/api/users/:id',auth,admin,async(q,r)=>{const p=String(q.body.password||'');if(p.length<8)return r.status(400).json({error:'Password must be 8+ characters'});db.prepare('update users set hash=? where id=?').run(await bcrypt.hash(p,12),q.params.id);r.json({ok:1})});
app.delete('/api/users/:id',auth,admin,(q,r)=>{if(+q.params.id===q.user.id)return r.status(400).json({error:'You cannot delete yourself'});db.prepare('delete from users where id=?').run(q.params.id);r.json({ok:1})});
app.use(express.static(__dirname+'/public'));
app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
    console.log('Portfolio running on port ' + (process.env.PORT || 3000));
});
