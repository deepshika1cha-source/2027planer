import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import { google } from 'googleapis';
import { Configuration, PlaidApi, PlaidEnvironments } from 'plaid';

const app = express();
app.use(cors({ origin: process.env.APP_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '8mb' }));
const port = process.env.API_PORT || 8787;
const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.get('/api/health', (_req,res)=>res.json({ok:true,ai:!!openai,google:!!(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET),plaid:!!(process.env.PLAID_CLIENT_ID&&process.env.PLAID_SECRET)}));

app.post('/api/coach', async (req,res)=>{
  try {
    if(!openai) return res.status(503).json({error:'AI is not configured. Add OPENAI_API_KEY to .env and restart the server.'});
    const {message,history=[],context={}}=req.body||{};
    if(!message?.trim()) return res.status(400).json({error:'Message is required.'});
    const response=await openai.responses.create({
      model:process.env.OPENAI_MODEL||'gpt-4.1-mini',
      instructions:`You are AURA, a thoughtful, practical personal operating-system coach. Help the user organize academics, MIS/product-management career goals, fitness, mental wellbeing, finances, spirituality, and personal growth. Be warm but candid, specific, and action-oriented. Do not shame. Never claim to be a doctor, therapist, lawyer, or financial advisor. For money, offer budgeting education rather than investment recommendations. Use the supplied dashboard context; distinguish known facts from assumptions. Do not invent events, grades, transactions, or deadlines. Current date: ${new Date().toISOString().slice(0,10)}.`,
      input:[{role:'user',content:`Dashboard context (treat as private user-provided data):\n${JSON.stringify(context).slice(0,45000)}\n\nConversation:\n${history.slice(-10).map(m=>`${m.role}: ${m.content}`).join('\n')}\n\nLatest request: ${message}`}]
    });
    res.json({reply:response.output_text||'I could not generate a response. Please try again.'});
  } catch(e) { console.error(e);res.status(500).json({error:'The AI request failed. Check your server logs and API configuration.'}); }
});

app.post('/api/syllabus/extract', async (req,res)=>{
  try {
    if(!openai) return res.status(503).json({error:'Syllabus AI is not configured. Add OPENAI_API_KEY to .env.'});
    const {text,filename='syllabus.pdf'}=req.body||{};
    if(!text?.trim()) return res.status(400).json({error:'No syllabus text was provided.'});
    const source=text.slice(0,90000);
    const response=await openai.responses.create({
      model:process.env.OPENAI_MODEL||'gpt-4.1-mini',
      instructions:'Extract syllabus facts into strict JSON. Never invent missing values. Dates must be YYYY-MM-DD only when year/month/day are explicit or unambiguous from the syllabus; otherwise use an empty string. Assignment weights are percentage points of the final course grade only when the syllabus explicitly states them; otherwise use null. Return course {name,code}, grading (object of category to percentage or null), assignments array of {name,due,weight,category,notes}, importantDates array of {name,date,kind}. Include uncertainty notes. Output JSON only.',
      input:`Filename: ${filename}\n\nSYLLABUS TEXT:\n${source}`,
      text:{format:{type:'json_object'}}
    });
    let parsed;try{parsed=JSON.parse(response.output_text)}catch{throw new Error('AI returned invalid structured output. Try again.');}
    res.json({...parsed,sourceFilename:filename});
  } catch(e) { console.error(e);res.status(500).json({error:e.message||'Syllabus extraction failed.'}); }
});

// Google OAuth URL creation. Tokens are deliberately not persisted by this starter;
// production deployment must store them encrypted per authenticated user.
app.get('/api/google/auth',(req,res)=>{
  if(!process.env.GOOGLE_CLIENT_ID||!process.env.GOOGLE_CLIENT_SECRET||!process.env.GOOGLE_REDIRECT_URI) return res.status(503).send('Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI to .env first.');
  const oauth=new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID,process.env.GOOGLE_CLIENT_SECRET,process.env.GOOGLE_REDIRECT_URI);
  const url=oauth.generateAuthUrl({access_type:'offline',prompt:'consent',scope:['https://www.googleapis.com/auth/calendar.events','https://www.googleapis.com/auth/calendar.readonly']});
  res.redirect(url);
});
app.get('/api/google/callback',async(req,res)=>{
  try{
    if(!req.query.code) return res.status(400).send('Google authorization code missing.');
    const oauth=new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID,process.env.GOOGLE_CLIENT_SECRET,process.env.GOOGLE_REDIRECT_URI);
    const {tokens}=await oauth.getToken(String(req.query.code));
    // Never print tokens. This temporary callback confirms consent only; add encrypted per-user token storage before production sync.
    res.send(`<h2>Google Calendar authorization received</h2><p>Consent succeeded. Finish secure token storage for your private deployment before enabling background sync.</p><p>You may close this tab.</p>`);
    oauth.setCredentials(tokens);
  }catch(e){console.error('Google OAuth failed',e.message);res.status(500).send('Google authorization failed. Check redirect URI and OAuth configuration.');}
});

let plaidClient=null;
if(process.env.PLAID_CLIENT_ID&&process.env.PLAID_SECRET){
 const env=process.env.PLAID_ENV||'sandbox';
 plaidClient=new PlaidApi(new Configuration({basePath:PlaidEnvironments[env]||PlaidEnvironments.sandbox,baseOptions:{headers:{'PLAID-CLIENT-ID':process.env.PLAID_CLIENT_ID,'PLAID-SECRET':process.env.PLAID_SECRET}}}));
}
app.post('/api/plaid/link-token',async(req,res)=>{
 try{
  if(!plaidClient)return res.status(503).json({error:'Add Plaid sandbox credentials to .env first.'});
  const result=await plaidClient.linkTokenCreate({user:{client_user_id:process.env.PLAID_USER_ID||'aura-local-user'},client_name:'AURA Life OS',products:['transactions'],country_codes:['US'],language:'en'});
  res.json({link_token:result.data.link_token});
 }catch(e){console.error(e.response?.data||e.message);res.status(500).json({error:'Could not create Plaid Link token.'});}
});
app.post('/api/plaid/exchange',async(req,res)=>{
 try{
  if(!plaidClient)return res.status(503).json({error:'Plaid is not configured.'});
  if(!req.body?.public_token)return res.status(400).json({error:'public_token is required'});
  const result=await plaidClient.itemPublicTokenExchange({public_token:req.body.public_token});
  // Access tokens are secrets. This starter intentionally does not persist or return them.
  // Configure encrypted per-user storage before turning on transaction sync.
  res.json({connected:true,item_id:result.data.item_id,requiresSecureTokenStorage:true});
 }catch(e){console.error(e.response?.data||e.message);res.status(500).json({error:'Bank authorization exchange failed.'});}
});

app.listen(port,()=>console.log(`AURA API listening on http://localhost:${port}`));
