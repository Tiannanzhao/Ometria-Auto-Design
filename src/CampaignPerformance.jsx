import { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

const T = {
  navy:"#1E1F4D",content:"#1F2041",accent:"#FF7070",teal:"#40AF95",
  indigo:"#323499",grey03:"#CDD6DE",grey04:"#AEBCC9",grey5:"#677889",
  subtle:"#F4F6F8",white:"#FFFFFF",page:"#F2F5F7",tabBar:"#F8F7F7",
  blue100:"#E9F5FE",red100:"#FFE2E2",teal100:"#DFF5F5",
  border:"#CDD6DE",borderStr:"#AEBCC9",
  cardShadow:"0 0 2px rgba(39,73,154,.05), 0 1px 4px rgba(39,73,154,.10)",
  ORANGE:"#FF9900", VIOLET:"#A9A8F3",
};

const STATUS_STYLE = {
  "Active":   { bg:"#DFF5F5", color:"#40AF95" },
  "Paused":   { bg:"#FEF3C7", color:"#D97706" },
  "Draft":    { bg:"#F4F6F8", color:"#677889" },
  "Archived": { bg:"#FFE2E2", color:"#FF7070" },
};

const FUNNEL_STAGES = [
  { label:"Sending",    count:13827188, color:"#323499" },
  { label:"Delivered",  count:13200000, color:"#40AF95" },
  { label:"Opened",     count:3300000,  color:"#FF9900" },
  { label:"Clicked",    count:659000,   color:"#A9A8F3" },
  { label:"Converted",  count:4343,     color:"#FF7070" },
];

// ─── Select Metrics Drawer data ──────────────────────────────────────────────
const ALL_METRICS_DRAWER = [
  { id:"emails_sent",           label:"Emails sent",                channel:"email",   value:"124,302",  change:+4.2  },
  { id:"emails_delivered",      label:"Emails delivered",           channel:"email",   value:"121,887",  change:+3.8  },
  { id:"email_delivery_rate",   label:"Email delivery rate",        channel:"email",   value:"98.1%",    change:-0.2  },
  { id:"emails_bounced",        label:"Emails bounced",             channel:"email",   value:"2,415",    change:+1.1  },
  { id:"email_bounce_rate",     label:"Email bounce rate",          channel:"email",   value:"1.9%",     change:+0.2  },
  { id:"suppressed_recipients", label:"Suppressed recipients",      channel:"general", value:"1,539",    change:-40.6 },
  { id:"frequency_capped",      label:"Frequency capped",           channel:"general", value:"683",      change:+2.1  },
  { id:"sms_delivered",         label:"SMS delivered",              channel:"sms",     value:"8,204",    change:+12.3 },
  { id:"sms_delivery_rate",     label:"SMS delivery rate",          channel:"sms",     value:"97.4%",    change:+0.8  },
  { id:"push_delivered",        label:"Push delivered",             channel:"push",    value:"44,109",   change:-1.4  },
  { id:"push_delivery_rate",    label:"Push delivery rate",         channel:"push",    value:"94.2%",    change:-0.5  },
  { id:"emails_opened",         label:"Emails opened",              channel:"email",   value:"38,210",   change:+6.1  },
  { id:"emails_opened_human",   label:"Emails opened (human)",      channel:"email",   value:"31,440",   change:+5.3  },
  { id:"email_open_rate",       label:"Email open rate",            channel:"email",   value:"31.4%",    change:+1.8  },
  { id:"email_open_rate_human", label:"Email open rate (human)",    channel:"email",   value:"25.8%",    change:+1.2  },
  { id:"emails_clicked",        label:"Emails clicked",             channel:"email",   value:"9,832",    change:+8.4  },
  { id:"email_ctr",             label:"Email click through rate",   channel:"email",   value:"8.1%",     change:+0.9  },
  { id:"email_ctor",            label:"Email click to open rate",   channel:"email",   value:"25.7%",    change:+1.4  },
  { id:"sms_clicked",           label:"SMS clicked",                channel:"sms",     value:"1,203",    change:+14.2 },
  { id:"sms_ctr",               label:"SMS click through rate",     channel:"sms",     value:"14.7%",    change:+1.9  },
  { id:"push_clicked",          label:"Push clicked",               channel:"push",    value:"6,104",    change:-3.2  },
  { id:"total_revenue",         label:"Total revenue",              channel:"general", value:"£284,910", change:+16.4 },
  { id:"total_orders",          label:"Total orders",               channel:"general", value:"4,821",    change:+11.2 },
  { id:"email_revenue",         label:"Email revenue",              channel:"email",   value:"£198,340", change:+18.1 },
  { id:"email_orders",          label:"Email orders",               channel:"email",   value:"3,204",    change:+13.4 },
  { id:"email_conversion_rate", label:"Email conversion rate",      channel:"email",   value:"2.6%",     change:+0.4  },
  { id:"revenue_per_message",   label:"Revenue per message",        channel:"general", value:"£2.29",    change:+11.4 },
  { id:"average_order_value",   label:"Average order value",        channel:"general", value:"£59.10",   change:+4.6  },
  { id:"sms_revenue",           label:"SMS revenue",                channel:"sms",     value:"£31,204",  change:+22.8 },
  { id:"sms_orders",            label:"SMS orders",                 channel:"sms",     value:"412",      change:+19.1 },
  { id:"push_revenue",          label:"Push revenue",               channel:"push",    value:"£55,366",  change:+8.3  },
  { id:"push_orders",           label:"Push orders",                channel:"push",    value:"1,205",    change:+6.7  },
  { id:"email_order_rate",      label:"Email order to open rate",   channel:"email",   value:"8.4%",     change:+1.1  },
  { id:"sms_conversion_rate",   label:"SMS conversion rate",        channel:"sms",     value:"5.0%",     change:+0.6  },
  { id:"push_conversion_rate",  label:"Push conversion rate",       channel:"push",    value:"2.7%",     change:-0.3  },
  { id:"email_spam_complaints", label:"Email spam complaints",      channel:"email",   value:"48",       change:-12.7 },
  { id:"email_unsubscribes",    label:"Email unsubscribes",         channel:"email",   value:"304",      change:-3.2  },
  { id:"sms_unsubscribes",      label:"SMS unsubscribes",           channel:"sms",     value:"22",       change:+4.5  },
  { id:"campaign_entries",      label:"Campaign entries",           channel:"general", value:"14,026",   change:+16.4 },
];

const METRIC_PRESETS = [
  { id:"custom",            label:"Custom",             emoji:"✏️", description:"Your own selection",                metrics:[] },
  { id:"delivery_health",   label:"Delivery Health",    emoji:"📬", description:"Did my messages reach people?",     metrics:["emails_sent","emails_delivered","email_delivery_rate","emails_bounced","email_bounce_rate","suppressed_recipients","frequency_capped","sms_delivered","sms_delivery_rate","push_delivered","push_delivery_rate"] },
  { id:"engagement_funnel", label:"Engagement Funnel",  emoji:"👀", description:"Did people open, click, engage?",   metrics:["emails_opened","emails_opened_human","email_open_rate","email_open_rate_human","emails_clicked","email_ctr","email_ctor","sms_clicked","sms_ctr","push_clicked"] },
  { id:"commercial_impact", label:"Commercial Impact",  emoji:"💰", description:"Did it drive revenue and orders?",  metrics:["total_revenue","total_orders","email_revenue","email_orders","email_conversion_rate","revenue_per_message","average_order_value","sms_revenue","sms_orders","push_revenue","push_orders"] },
  { id:"channel_comparison",label:"Channel Comparison", emoji:"📣", description:"Email vs SMS vs Push performance",  metrics:["email_delivery_rate","email_open_rate","email_ctr","email_conversion_rate","email_revenue","sms_delivery_rate","sms_ctr","sms_conversion_rate","sms_revenue","push_delivery_rate","push_conversion_rate","push_revenue"] },
  { id:"list_health",       label:"List Health",        emoji:"🚨", description:"Risk signals & audience quality",  metrics:["email_spam_complaints","email_unsubscribes","emails_bounced","email_bounce_rate","sms_unsubscribes","frequency_capped","suppressed_recipients","campaign_entries"] },
];

const DRAWER_CH_COLOR = { email:"#3B82F6", sms:"#8B5CF6", push:"#F59E0B", general:"#6B7280" };
const DRAWER_CH_BG    = { email:"#EFF6FF", sms:"#F5F3FF", push:"#FFFBEB", general:"#F9FAFB" };

const INITIAL_PRESET = METRIC_PRESETS[2]; // commercial_impact

// ─── Checkbox ─────────────────────────────────────────────────────────────────
function DrawerCB({ checked, indeterminate, onChange }) {
  return (
    <div onClick={e=>{e.stopPropagation();onChange();}} style={{width:18,height:18,flexShrink:0,cursor:"pointer",borderRadius:4,border:checked||indeterminate?"none":`2px solid ${T.borderStr}`,background:checked||indeterminate?T.indigo:T.white,display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s"}}>
      {(checked||indeterminate)&&(
        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
          {indeterminate&&!checked
            ?<line x1="2" y1="4" x2="8" y2="4" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            :<polyline points="1.5,4 4,6.5 8.5,1.5" stroke="white" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/>}
        </svg>
      )}
    </div>
  );
}

const METRICS = [
  {id:"sent",       label:"Emails sent",           value:"13,827,188",tag:"↓8.49%",pos:false},
  {id:"delivered",  label:"Emails delivered",       value:"27,188",    tag:"↓8.42%",pos:false},
  {id:"opened",     label:"Emails opened",          value:"234",       tag:"↑0.08", pos:true },
  {id:"clicked",    label:"Emails clicked",         value:"4,343",     tag:"↓6.63%",pos:false},
  {id:"unsub",      label:"Email unsubscribes",     value:"6,641",     tag:"↓6.63%",pos:false},
  {id:"revenue",    label:"Email revenue",          value:"27,188",    tag:"↓8.42%",pos:false},
  {id:"conversion", label:"Email conversion rate",  value:"27,188",    tag:"↓8.42%",pos:false},
  {id:"rpe",        label:"Revenue per email",      value:"234",       tag:"↑0.08", pos:true },
  {id:"aov",        label:"Email avg. order value", value:"6,641",     tag:"↓6.63%",pos:false},
  {id:"coupon",     label:"Email coupon revenue",   value:"4,343",     tag:"↓6.63%",pos:false},
];

const DATES = ["7 May","12 May","17 May","22 May","27 May","1 Jun"];
const SERIES = {
  sent:      [[1600,1100],[3000,2200],[1300,1300],[2200,1700],[2600,2000],[4800,2900]],
  delivered: [[1400, 900],[2700,1900],[1100,1100],[2000,1500],[2400,1800],[4400,2600]],
  opened:    [[ 800, 500],[1600,1100],[ 700, 700],[1100, 900],[1400,1100],[2900,1700]],
  clicked:   [[ 200, 130],[ 450, 290],[ 190, 190],[ 320, 230],[ 400, 290],[ 870, 510]],
  unsub:     [[  40,  25],[  90,  55],[  30,  30],[  60,  45],[  80,  58],[ 170,  95]],
  revenue:   [[2100,1500],[3800,2700],[1700,1700],[2900,2100],[3300,2500],[5900,3600]],
  conversion:[[  12,   8],[  24,  15],[   8,   8],[  17,  12],[  21,  15],[  44,  25]],
  rpe:       [[ 380, 270],[ 640, 450],[ 295, 295],[ 480, 370],[ 550, 430],[ 990, 600]],
  aov:       [[ 520, 370],[ 890, 620],[ 410, 410],[ 660, 510],[ 760, 600],[1360, 830]],
  coupon:    [[ 160, 100],[ 340, 210],[ 120, 120],[ 230, 160],[ 290, 200],[ 610, 360]],
};
const CHART_DATA = DATES.map((date,i) => {
  const pt={date};
  Object.entries(SERIES).forEach(([id,vals])=>{pt[id+"_c"]=vals[i][0];pt[id+"_p"]=vals[i][1];});
  return pt;
});

const renderSolidDot = color => ({cx,cy}) =>
  cx==null?null:<circle key={`${cx}${cy}`} cx={cx} cy={cy} r={4} fill={color}/>;
const renderSquareDot = color => ({cx,cy}) => {
  if(cx==null)return null;
  const s=5;
  return <rect key={`${cx}${cy}`} x={cx-s} y={cy-s} width={s*2} height={s*2} rx={1.5}
    fill="#fff" stroke={color} strokeWidth={1.5} strokeDasharray="2.5 1.5"/>;
};

function ChartTip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{background:T.white,border:`1px solid ${T.border}`,borderRadius:6,padding:"10px 14px",boxShadow:"0 4px 16px rgba(0,0,0,.10)",fontSize:12,color:T.content}}>
      <div style={{fontWeight:700,marginBottom:6,color:T.navy}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
          <span style={{width:10,height:10,borderRadius:"50%",background:p.color,display:"inline-block",flexShrink:0}}/>
          <span style={{color:T.grey5}}>{p.name}:</span>
          <span style={{fontWeight:600}}>{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

function LegendChip({ color, label, dashed }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:T.content}}>
      <svg width="28" height="10">
        <line x1="0" y1="5" x2="28" y2="5" stroke={color} strokeWidth="2" strokeDasharray={dashed?"6 4":"none"}/>
        {dashed
          ? <rect x="11" y="1" width="6" height="6" rx="1" fill="#fff" stroke={color} strokeWidth="1.5" strokeDasharray="2.5 1.5"/>
          : <circle cx="14" cy="5" r="4" fill={color}/>}
      </svg>
      {label}
    </div>
  );
}

// Sankey-style funnel matching Figma design
function FunnelSVG() {
  const W = 1000, H = 130;
  const stages = FUNNEL_STAGES;
  const max = stages[0].count;
  const segW = W / stages.length;

  // For each stage compute the vertical half-height (centred in H)
  const halfH = stages.map(s => Math.max((s.count / max) * (H / 2), 4));

  // Build a smooth filled path for each segment that tapers from left to right
  const paths = stages.map((s, i) => {
    const x0 = i * segW;
    const x1 = x0 + segW;
    const hL = halfH[i];
    const hR = i < stages.length - 1 ? halfH[i + 1] : halfH[i];
    const cy = H / 2;
    const cpX = x0 + segW * 0.45; // control point x (closer to left for a natural taper)
    // Top edge: goes from (x0, cy-hL) curving to (x1, cy-hR)
    // Bottom edge: goes from (x1, cy+hR) curving back to (x0, cy+hL)
    return `M ${x0} ${cy - hL}
      C ${cpX} ${cy - hL}, ${cpX} ${cy - hR}, ${x1} ${cy - hR}
      L ${x1} ${cy + hR}
      C ${cpX} ${cy + hR}, ${cpX} ${cy + hL}, ${x0} ${cy + hL}
      Z`;
  });

  // Label positions (stage name above, count inside)
  const labelColors = ["#323499","#40AF95","#FF9900","#FF7070","#A9A8F3"];
  const dropPcts = stages.map((s,i) => {
    if(i===0) return null;
    const prev = stages[i-1].count;
    return ((1 - s.count/prev)*100).toFixed(1);
  });

  return (
    <div style={{background:T.subtle,borderRadius:6,padding:"16px 0 8px",overflow:"hidden"}}>
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{display:"block",height:130}}>
        {paths.map((d, i) => (
          <path key={i} d={d} fill={FUNNEL_STAGES[i].color} opacity={0.22}/>
        ))}
        {/* Divider lines between segments */}
        {stages.map((s, i) => {
          if(i === 0) return null;
          const x = i * segW;
          const cy = H/2;
          const hh = halfH[i];
          return <line key={i} x1={x} y1={cy-hh} x2={x} y2={cy+hh} stroke="rgba(255,255,255,0.7)" strokeWidth="1.5"/>;
        })}
        {/* Stage labels (uppercase, colored) */}
        {stages.map((s, i) => (
          <text key={i} x={i * segW + segW / 2} y={26}
            textAnchor="middle" fontSize="9" fontWeight="700" fill={labelColors[i]}
            fontFamily="Inter,sans-serif" letterSpacing="0.5">
            {s.label.toUpperCase()}
          </text>
        ))}
        {/* Count values (centred vertically) */}
        {stages.map((s, i) => (
          <text key={i} x={i * segW + segW / 2} y={H / 2 + 4}
            textAnchor="middle" fontSize="12" fontWeight="600" fill="#1F2041"
            fontFamily="Inter,sans-serif">
            {s.count.toLocaleString()}
          </text>
        ))}
        {/* Drop-off % (bottom-right of each segment except first) */}
        {stages.map((s, i) => {
          if(i===0) return null;
          const x = i * segW + segW * 0.72;
          return (
            <text key={i} x={x} y={H - 8}
              textAnchor="middle" fontSize="9" fontWeight="500" fill={T.grey5}
              fontFamily="Inter,sans-serif">
              ↓{dropPcts[i]}%
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function Tag({text,pos}){
  return <span style={{background:pos?T.teal100:T.red100,color:T.navy,borderRadius:18,padding:"2px 8px",fontSize:12,fontWeight:400,whiteSpace:"nowrap"}}>{text}</span>;
}
function InfoCircle(){
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{flexShrink:0}}><circle cx="7" cy="7" r="6.5" stroke={T.grey04}/><text x="7" y="11.2" textAnchor="middle" fontSize="8.5" fill={T.grey04} fontWeight="700">i</text></svg>;
}
function ChevDown(){
  return <svg width="8" height="5" viewBox="0 0 8 5" fill="none"><path d="M1 1l3 3 3-3" stroke={T.content} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function DlIcon(){
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={T.content} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 4v12M8 14l4 4 4-4"/></svg>;
}
function SortIcon(){
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none"><path d="M7 8l3-3 3 3M7 12l3 3 3-3" stroke={T.grey04} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function Badge({n}){
  return <span style={{background:T.indigo,color:"#fff",borderRadius:40,width:20,height:20,fontSize:12,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{n}</span>;
}
function Btn({children,tealBorder,square,onClick}){
  return <button onClick={onClick} style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,padding:square?"0":"10px 16px",width:square?41:"auto",height:41,background:T.grey03,border:`${tealBorder?2:1}px solid ${tealBorder?T.teal:T.borderStr}`,borderRadius:4,cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:14,color:T.navy,whiteSpace:"nowrap",boxShadow:"0 2px 8px rgba(0,0,0,.05)"}}>{children}</button>;
}
function Dropdown({label,wide}){
  return <button style={{display:"flex",alignItems:"center",gap:12,padding:"10px 16px",height:41,background:wide?T.grey03:T.subtle,border:`1px solid ${T.borderStr}`,borderRadius:4,cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:14,color:T.navy,whiteSpace:"nowrap",boxShadow:wide?"0 2px 8px rgba(0,0,0,.05)":"none"}}>{label}<ChevDown/></button>;
}

const HEALTH_SCORE = 82;
const HEALTH_PREV  = 78;
const HEALTH_METRICS = [
  { label:"Delivery rate",      value:95.4, prev:94.1, benchmark:95,   unit:"%", higherBetter:true  },
  { label:"Open through rate",  value:21.5, prev:26.8, benchmark:28,   unit:"%", higherBetter:true  },
  { label:"Click rate",         value:4.8,  prev:4.3,  benchmark:4.5,  unit:"%", higherBetter:true  },
  { label:"Conversion rate",    value:1.2,  prev:1.8,  benchmark:2.5,  unit:"%", higherBetter:true  },
  { label:"Bounce rate",        value:2.1,  prev:2.4,  benchmark:2,    unit:"%", higherBetter:false },
  { label:"Unsubscribe rate",   value:0.31, prev:0.28, benchmark:0.5,  unit:"%", higherBetter:false },
  { label:"Spam complaint",     value:0.02, prev:0.03, benchmark:0.08, unit:"%", higherBetter:false },
];

function healthStatus(m) {
  const isGood = m.higherBetter ? m.value >= m.benchmark : m.value <= m.benchmark;
  const isWarn = m.higherBetter ? m.value >= m.benchmark * 0.85 : m.value <= m.benchmark * 1.4;
  if (isGood) return { color:"#40AF95", label:"On track", bg:"#DFF5F5" };
  if (isWarn) return { color:"#F59E0B", label:"Watch",    bg:"#FEF3C7" };
  return        { color:"#FF7070", label:"Poor",     bg:"#FFE2E2" };
}

const METRIC_CAMPAIGNS = {
  "Open through rate": [
    { name:"Welcome_Vip",              value:14.2, avg:21.5, unit:"%" },
    { name:"Lapsed_emails",            value:16.8, avg:21.5, unit:"%" },
    { name:"Onboarding_North America", value:17.1, avg:21.5, unit:"%" },
  ],
  "Conversion rate": [
    { name:"Summer_Sale_2025", value:0.4, avg:1.2, unit:"%" },
    { name:"Lapsed_emails",    value:0.6, avg:1.2, unit:"%" },
    { name:"Welcome_Vip",      value:0.7, avg:1.2, unit:"%" },
  ],
  "Click rate": [
    { name:"Welcome_Vip",   value:2.1, avg:4.8, unit:"%" },
    { name:"Lapsed_emails", value:1.8, avg:4.8, unit:"%" },
  ],
  "Bounce rate": [
    { name:"a_vipme_birthday_3", value:3.4, avg:2.1, unit:"%" },
    { name:"Onboarding",         value:2.9, avg:2.1, unit:"%" },
  ],
};

function ScoreGauge({ score }) {
  const R=54,CX=70,CY=70,START_ANGLE=-210,SWEEP=240;
  const toRad = d => d*Math.PI/180;
  const pt = a => ({x:CX+R*Math.cos(toRad(a)),y:CY+R*Math.sin(toRad(a))});
  const arcPath = (f,t) => {
    const s=pt(f),e=pt(t),large=t-f>180?1:0;
    return `M ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y}`;
  };
  const filled=START_ANGLE+(score/100)*SWEEP;
  const scoreColor=score>=75?"#40AF95":score>=50?"#F59E0B":"#FF7070";
  return (
    <svg width="140" height="100" viewBox="0 0 140 100">
      <path d={arcPath(START_ANGLE,START_ANGLE+SWEEP)} fill="none" stroke="#E8ECF0" strokeWidth="10" strokeLinecap="round"/>
      <path d={arcPath(START_ANGLE,filled)} fill="none" stroke={scoreColor} strokeWidth="10" strokeLinecap="round"/>
      <text x={CX} y={CY-2} textAnchor="middle" dominantBaseline="middle" fontSize="28" fontWeight="700" fill="#1F2041" fontFamily="Inter,sans-serif">{score}</text>
      <text x={CX} y={CY+18} textAnchor="middle" fontSize="11" fontWeight="500" fill="#677889" fontFamily="Inter,sans-serif">/ 100</text>
    </svg>
  );
}

function ExclamationCircle({ size=14, color="#FF7070" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
      <path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
    </svg>
  );
}

function CampaignHealth() {
  const [expanded, setExpanded] = useState({});
  const toggle = label => setExpanded(p => ({...p,[label]:!p[label]}));
  const overallStatus = HEALTH_SCORE>=75 ? {label:"Good",color:"#40AF95",bg:"#DFF5F5"}
                      : HEALTH_SCORE>=50 ? {label:"Fair",color:"#F59E0B",bg:"#FEF3C7"}
                      :                    {label:"At risk",color:"#FF7070",bg:"#FFE2E2"};
  const diff = HEALTH_SCORE - HEALTH_PREV;
  const poorCount = HEALTH_METRICS.filter(m => healthStatus(m).label==="Poor").length;

  return (
    <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow,padding:"20px 24px",display:"flex",flexDirection:"column"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy}}>Campaign Health</h2>
          <span style={{background:T.blue100,color:T.indigo,borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:600}}>vs. previous period</span>
          {poorCount>0 && (
            <span style={{display:"flex",alignItems:"center",gap:5,background:"#FFE2E2",color:"#FF7070",borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:600}}>
              <ExclamationCircle size={12} color="#FF7070"/>
              {poorCount} metric{poorCount>1?"s":""} need attention
            </span>
          )}
        </div>
        <span style={{fontSize:12,fontWeight:500,color:T.grey5}}>7 May – 3 Jun 2025</span>
      </div>
      <div style={{display:"flex",gap:32,alignItems:"flex-start"}}>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8,flexShrink:0,width:140,padding:"16px 0"}}>
          <ScoreGauge score={HEALTH_SCORE}/>
          <span style={{background:overallStatus.bg,color:overallStatus.color,borderRadius:18,padding:"3px 12px",fontSize:12,fontWeight:600}}>{overallStatus.label}</span>
          <span style={{fontSize:11,color:T.grey5,fontWeight:500,textAlign:"center",lineHeight:"16px"}}>{diff>=0?"▲":"▼"} {Math.abs(diff)} pts vs last period</span>
        </div>
        <div style={{width:1,background:T.border,alignSelf:"stretch",flexShrink:0}}/>
        <div style={{flex:1,display:"flex",flexDirection:"column"}}>
          <div style={{display:"grid",gridTemplateColumns:"180px 64px 64px 1fr 90px",gap:"0 12px",paddingBottom:8,borderBottom:`1px solid ${T.border}`,marginBottom:2}}>
            {["Metric","Current","Prev","vs. prev. period","Status"].map(h=>(
              <span key={h} style={{fontSize:11,fontWeight:600,color:T.grey5}}>{h}</span>
            ))}
          </div>
          {HEALTH_METRICS.map((m,i)=>{
            const st=healthStatus(m);
            const isPoor=st.label==="Poor";
            const isExp=!!expanded[m.label];
            const campaigns=METRIC_CAMPAIGNS[m.label];
            const trend=m.higherBetter?m.value>=m.prev:m.value<=m.prev;
            const trendColor=trend?"#40AF95":"#FF7070";
            const trendArrow=trend?"▲":"▼";
            const barMax=m.higherBetter?m.benchmark*1.3:m.benchmark*2.5;
            const valPct=Math.min((m.value/barMax)*100,100);
            const benkPct=Math.min((m.benchmark/barMax)*100,100);
            return (
              <div key={m.label}>
                <div style={{display:"grid",gridTemplateColumns:"180px 64px 64px 1fr 90px",gap:"0 12px",alignItems:"center",padding:"10px 0",paddingLeft:isPoor?10:0,borderBottom:(!isExp&&i<HEALTH_METRICS.length-1)?`1px solid ${T.border}`:"none",borderLeft:isPoor?"3px solid #FF7070":"3px solid transparent",background:isPoor?"rgba(255,112,112,0.03)":"transparent",marginLeft:-3}}>
                  <div style={{display:"flex",alignItems:"center",gap:5}}>
                    {isPoor && <ExclamationCircle size={13} color="#FF7070"/>}
                    <span style={{fontSize:13,fontWeight:isPoor?600:500,color:isPoor?"#FF7070":T.content}}>{m.label}</span>
                  </div>
                  <span style={{fontSize:14,fontWeight:700,color:isPoor?"#FF7070":T.content}}>{m.value}{m.unit}</span>
                  <span style={{fontSize:12,fontWeight:500,color:T.grey5}}>
                    <span style={{color:trendColor,marginRight:2,fontSize:9}}>{trendArrow}</span>{m.prev}{m.unit}
                  </span>
                  <div style={{position:"relative",height:24,display:"flex",alignItems:"center"}}>
                    <div style={{position:"absolute",left:0,right:0,height:6,background:"#EEF1F4",borderRadius:3}}/>
                    <div style={{position:"absolute",left:0,height:6,borderRadius:3,width:`${valPct}%`,background:st.color}}/>
                    <div style={{position:"absolute",left:`${benkPct}%`,width:2,height:14,background:T.indigo,borderRadius:1,transform:"translateX(-50%)",zIndex:2}}/>
                    <span style={{position:"absolute",left:`${benkPct}%`,top:-16,transform:"translateX(-50%)",fontSize:9,fontWeight:600,color:T.indigo,whiteSpace:"nowrap"}}>{m.benchmark}{m.unit}</span>
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:4}}>
                    <span style={{background:st.bg,color:st.color,borderRadius:18,padding:"2px 8px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>{st.label}</span>
                    {isPoor&&campaigns&&(
                      <button onClick={()=>toggle(m.label)} style={{background:"none",border:"none",padding:0,cursor:"pointer",fontSize:10,fontWeight:600,color:T.indigo,whiteSpace:"nowrap"}}>
                        {isExp?"Hide ▲":"See campaigns ▼"}
                      </button>
                    )}
                  </div>
                </div>
                {isExp&&campaigns&&(
                  <div style={{borderLeft:`3px solid #FF7070`,borderBottom:i<HEALTH_METRICS.length-1?`1px solid ${T.border}`:"none",background:"#FFFAFA",padding:"12px 16px 14px 13px"}}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 110px 110px 140px",gap:"0 12px",marginBottom:6,paddingBottom:6,borderBottom:`1px solid #FFD0D0`}}>
                      {["Campaign","This campaign","Account avg","vs. account avg"].map(h=>(
                        <span key={h} style={{fontSize:10,fontWeight:600,color:T.grey5}}>{h}</span>
                      ))}
                    </div>
                    <div style={{display:"flex",flexDirection:"column",gap:5}}>
                      {campaigns.map(c=>{
                        const diffNum=parseFloat((c.value-c.avg).toFixed(1));
                        return (
                          <div key={c.name} style={{display:"grid",gridTemplateColumns:"1fr 110px 110px 140px",alignItems:"center",gap:"0 12px",padding:"7px 10px",background:T.white,borderRadius:4,border:`1px solid #FFD0D0`}}>
                            <span style={{fontSize:12,fontWeight:600,color:T.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{c.name}</span>
                            <span style={{fontSize:13,fontWeight:700,color:"#FF7070"}}>{c.value}{c.unit}</span>
                            <span style={{fontSize:13,fontWeight:500,color:T.content}}>{c.avg}{c.unit}</span>
                            <span style={{display:"inline-flex",alignItems:"center",background:"#FFE2E2",color:"#FF7070",borderRadius:18,padding:"2px 9px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>↓ {Math.abs(diffNum)}{c.unit} below avg</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KpiCard({metric,isDefault,isActive,onClick}){
  const sel=isDefault||isActive;
  const stripe=isDefault?T.ORANGE:T.VIOLET;
  return (
    <button onClick={onClick} style={{flex:"1 1 0",minWidth:0,textAlign:"left",background:sel?T.subtle:T.white,border:`1px solid ${sel?T.borderStr:"transparent"}`,borderRadius:4,padding:16,cursor:isDefault?"default":"pointer",boxShadow:T.cardShadow,display:"flex",flexDirection:"column",justifyContent:"space-between",gap:8,position:"relative",outline:"none"}}>
      {sel&&<div style={{position:"absolute",top:0,left:0,right:0,height:3,background:stripe,borderRadius:"4px 4px 0 0"}}/>}
      <div style={{display:"flex",alignItems:"center",gap:4,marginTop:sel?6:0}}>
        <span style={{fontSize:13,fontWeight:500,color:T.content}}>{metric.label}</span>
        <InfoCircle/>
      </div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{fontSize:24,fontWeight:600,color:T.content}}>{metric.value}</span>
        <Tag text={metric.tag} pos={metric.pos}/>
      </div>
    </button>
  );
}

function FunnelMetric() {
  const stages = FUNNEL_STAGES;
  const max = stages[0].count;

  // Per-stage stats for the bottom row
  // pct = this stage / previous stage (conversion step rate)
  // bar fill = this stage / max (absolute proportion)
  const stepPct = stages.map((s,i) => i===0 ? 100 : (s.count / stages[i-1].count * 100));
  const dropPct = stages.map((s,i) => i===0 ? null : (100 - stepPct[i]).toFixed(1));
  const barFill  = stages.map(s => (s.count / max * 100).toFixed(1));

  // pill bg: green if >80%, yellow if >30%, red otherwise
  const pillBg = (pct) => pct >= 80 ? T.teal100 : pct >= 30 ? "#FEF3C7" : T.red100;

  return (
    <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow,padding:"20px 24px",display:"flex",flexDirection:"column",gap:16}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy,lineHeight:"24px"}}>Reach &amp; Engagement</h2>
        <ChannelSelectorSmall/>
      </div>

      {/* Funnel SVG */}
      <FunnelSVG/>

      {/* Divider */}
      <div style={{height:1,background:T.border,margin:"0 -24px"}}/>

      {/* Stats row */}
      <div style={{display:"flex"}}>
        {stages.map((s,i)=>(
          <div key={s.label} style={{
            flex:1, paddingLeft:i>0?20:0,
            borderLeft:i>0?`1px solid ${T.border}`:"none",
            position:"relative", display:"flex", flexDirection:"column", gap:5,
          }}>
            {/* Arrow between columns */}
            {i>0&&(
              <div style={{position:"absolute",left:-9,top:14,lineHeight:1}}>
                <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7h8M8 4.5l2.5 2.5L8 9.5" stroke={T.grey04} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}

            {/* Dot + label */}
            <div style={{display:"flex",alignItems:"center",gap:5}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:s.color,flexShrink:0,display:"inline-block"}}/>
              <span style={{fontSize:12,fontWeight:500,color:T.grey5}}>{s.label}</span>
            </div>

            {/* Big number */}
            <div style={{fontSize:18,fontWeight:700,color:T.content,lineHeight:"24px"}}>
              {s.count.toLocaleString()}
            </div>

            {/* Rate pill + drop-off */}
            <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
              {i===0
                ? <span style={{fontSize:11,color:T.grey5,fontWeight:500}}>100% — base</span>
                : <>
                    <span style={{background:pillBg(stepPct[i]),color:T.navy,borderRadius:18,padding:"2px 8px",fontSize:11,fontWeight:600}}>
                      {stepPct[i].toFixed(1)}%
                    </span>
                    <span style={{fontSize:11,color:T.grey5}}>↓{dropPct[i]}%</span>
                  </>
              }
            </div>

            {/* Progress bar */}
            <div style={{height:4,borderRadius:2,background:T.border,marginTop:2}}>
              <div style={{height:"100%",borderRadius:2,background:s.color,width:`${barFill[i]}%`}}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Compact channel selector for Reach & Engagement header */
function ChannelSelectorSmall(){
  const [active,setActive]=useState("email");
  const channels=[
    {id:"email",label:"Email",icon:(c)=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/></svg>},
    {id:"sms",  label:"SMS",  icon:(c)=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>},
    {id:"push", label:"Push", icon:(c)=><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="18" r="1" fill={c} stroke="none"/></svg>},
  ];
  return(
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      {channels.map((ch,i)=>{
        const isA=active===ch.id;
        return(
          <button key={ch.id} onClick={()=>setActive(ch.id)} style={{
            display:"flex",alignItems:"center",gap:6,height:31,padding:"0 14px",
            background:isA?T.indigo:"transparent",
            border:`1px solid ${isA?T.indigo:T.border}`,
            borderRadius:4,cursor:"pointer",fontFamily:"Inter,sans-serif",
            fontWeight:600,fontSize:11,color:isA?"#fff":T.content,
          }}>
            {ch.icon(isA?"#fff":T.grey5)}{ch.label}
          </button>
        );
      })}
    </div>
  );
}

/* ── Best Channel data ── */
const BEST_CHANNEL_DATA = [
  {
    id: "email",     label: "Email",     color: "#323499",
    totalSent: 13827188, costPerMsg: 0.002,  revenuePerMsg: 0.031, prevRpm: 0.027,
    deliveryRate: 95.4,  openRate: 23.8, conversionRate: 1.2,
    badge: null,
  },
  {
    id: "sms",       label: "SMS",       color: "#40AF95",
    totalSent: 284000,   costPerMsg: 0.048,  revenuePerMsg: 0.173, prevRpm: 0.159,
    deliveryRate: 98.1,  openRate: 91.2, conversionRate: 3.8,
    badge: null,
  },
  {
    id: "push",      label: "Push",      color: "#FF9900",
    totalSent: 1920000,  costPerMsg: 0.003,  revenuePerMsg: 0.012, prevRpm: 0.011,
    deliveryRate: 72.3,  openRate: 4.1,  conversionRate: 0.5,
    badge: null,
  },
  {
    id: "whatsapp",  label: "WhatsApp",  color: "#25D366",
    totalSent: 620000,   costPerMsg: 0.035,  revenuePerMsg: 0.198, prevRpm: 0.181,
    deliveryRate: 97.2,  openRate: 78.4, conversionRate: 4.9,
    badge: null,
  },
  {
    id: "rcs",       label: "RCS",       color: "#4285F4",
    totalSent: 390000,   costPerMsg: 0.012,  revenuePerMsg: 0.067, prevRpm: 0.058,
    deliveryRate: 88.5,  openRate: 45.3, conversionRate: 2.1,
    badge: null,
  },
];

function BestChannel() {
  const scored = BEST_CHANNEL_DATA.map(ch => {
    const roi = ch.revenuePerMsg / ch.costPerMsg;
    const score = ch.conversionRate * 0.4 + ch.openRate * 0.01 + ch.deliveryRate * 0.002 + roi * 0.3;
    return { ...ch, roi, score };
  });
  const bestId = scored.reduce((a, b) => a.score > b.score ? a : b).id;

  const icons = {
    email:    (c) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/></svg>,
    sms:      (c) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
    push:     (c) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="18" r="1" fill={c} stroke="none"/></svg>,
    whatsapp: (c) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>,
    rcs:      (c) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>,
  };

  const fmt = (n) => n >= 1000000 ? (n/1000000).toFixed(1)+"M" : n >= 1000 ? (n/1000).toFixed(0)+"K" : n;

  return (
    <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow,padding:"20px 24px",display:"flex",flexDirection:"column",gap:20}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy,lineHeight:"24px"}}>Best channel</h2>
        <span style={{background:T.blue100,color:T.indigo,borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:600}}>Cost vs. revenue per message</span>
      </div>

      {/* 5 cards */}
      <div style={{display:"flex",gap:16}}>
        {scored.map(ch => {
          const isBest = ch.id === bestId;
          const rpmChange = ch.revenuePerMsg - ch.prevRpm;
          const rpmPos = rpmChange >= 0;
          const totalCost = (ch.costPerMsg * ch.totalSent).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});
          const totalRev  = (ch.revenuePerMsg * ch.totalSent).toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});

          return (
            <div key={ch.id} style={{
              flex:1, borderRadius:4,
              border:`1px solid ${isBest ? "#F59E0B" : T.border}`,
              overflow:"hidden",
              boxShadow: isBest ? "0 0 0 1px #F59E0B, 0 2px 8px rgba(245,158,11,.12)" : "none",
            }}>
              {/* Gold top bar for best only */}
              {isBest && <div style={{height:3,background:"#F59E0B"}}/>}

              <div style={{padding:"16px 16px",display:"flex",flexDirection:"column",gap:14}}>

                {/* Channel icon + name + sent count */}
                <div style={{display:"flex",alignItems:"center",gap:7}}>
                  {icons[ch.id](ch.color)}
                  <span style={{fontSize:14,fontWeight:700,color:T.navy}}>{ch.label}</span>
                  <span style={{fontSize:11,fontWeight:500,color:T.grey5,marginLeft:2}}>{fmt(ch.totalSent)} sent</span>
                </div>

                {/* Secondary badge (non-best channels only) */}
                {!isBest && ch.badge && (
                  <span style={{alignSelf:"flex-start",background:T.subtle,color:T.grey5,borderRadius:18,padding:"2px 9px",fontSize:11,fontWeight:600}}>
                    {ch.badge}
                  </span>
                )}

                {/* Divider */}
                <div style={{height:1,background:T.border}}/>

                {/* Cost per message */}
                <div style={{display:"flex",flexDirection:"column",gap:3}}>
                  <span style={{fontSize:11,fontWeight:500,color:T.grey5}}>Cost per message</span>
                  <span style={{fontSize:16,fontWeight:700,color:T.content}}>${ch.costPerMsg.toFixed(3)}</span>
                  <span style={{fontSize:11,color:T.grey5}}>Total: {totalCost}</span>
                </div>

                {/* Revenue per message */}
                <div style={{display:"flex",flexDirection:"column",gap:3}}>
                  <span style={{fontSize:11,fontWeight:500,color:T.grey5}}>Revenue per message</span>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span style={{fontSize:16,fontWeight:700,color:T.content}}>${ch.revenuePerMsg.toFixed(3)}</span>
                    <span style={{background:rpmPos?T.teal100:T.red100,color:T.navy,borderRadius:18,padding:"1px 7px",fontSize:11,fontWeight:600}}>
                      {rpmPos?"↑":"↓"}{Math.abs((rpmChange/ch.prevRpm)*100).toFixed(1)}%
                    </span>
                  </div>
                  <span style={{fontSize:11,color:T.grey5}}>Total: {totalRev}</span>
                </div>

                {/* Divider */}
                <div style={{height:1,background:T.border}}/>

                {/* ROI — trophy badge inside best card */}
                <div style={{
                  display:"flex",alignItems:"center",justifyContent:"space-between",
                  background:isBest?"#FFFBEB":T.subtle,borderRadius:4,padding:"10px 12px",
                }}>
                  <div style={{display:"flex",alignItems:"center",gap:6}}>
                    <span style={{fontSize:12,fontWeight:600,color:isBest?"#D97706":T.grey5}}>ROI</span>
                    {isBest && <span style={{background:"#FEF3C7",color:"#D97706",borderRadius:18,padding:"1px 8px",fontSize:10,fontWeight:700}}>🏆 Best</span>}
                  </div>
                  <span style={{fontSize:20,fontWeight:700,color:isBest?"#D97706":T.content}}>{ch.roi.toFixed(1)}x</span>
                </div>

                {/* Supporting metrics */}
                <div style={{display:"flex"}}>
                  {[
                    {label:"Delivery", value:`${ch.deliveryRate}%`},
                    {label:"Open",     value:`${ch.openRate}%`},
                    {label:"Conv.",    value:`${ch.conversionRate}%`},
                  ].map((m,i) => (
                    <div key={m.label} style={{flex:1,textAlign:"center",borderLeft:i>0?`1px solid ${T.border}`:"none"}}>
                      <div style={{fontSize:13,fontWeight:700,color:T.content}}>{m.value}</div>
                      <div style={{fontSize:10,fontWeight:400,color:T.grey5,marginTop:2}}>{m.label}</div>
                    </div>
                  ))}
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Channel Selector ── */
function ChannelSelector(){
  const [active,setActive]=useState("email");
  const channels=[
    {id:"email", label:"Email",  icon:(color)=>(
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 7l10 7 10-7"/>
      </svg>
    )},
    {id:"sms",   label:"SMS",   icon:(color)=>(
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
      </svg>
    )},
    {id:"push",  label:"Push",  icon:(color)=>(
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="7" y="2" width="10" height="20" rx="2"/><circle cx="12" cy="18" r="1" fill={color} stroke="none"/>
      </svg>
    )},
  ];
  return(
    <div style={{display:"flex",alignItems:"center",gap:0}}>
      {channels.map((ch,i)=>{
        const isActive=active===ch.id;
        return(
          <button key={ch.id} onClick={()=>setActive(ch.id)} style={{
            display:"flex",alignItems:"center",gap:6,
            height:31,padding:"0 14px",
            background:isActive?T.indigo:"transparent",
            border:`1px solid ${isActive?T.indigo:T.border}`,
            marginLeft:i>0?-1:0,
            borderRadius:i===0?"4px 0 0 4px":i===channels.length-1?"0 4px 4px 0":"0",
            cursor:"pointer",fontFamily:"Inter,sans-serif",fontWeight:600,fontSize:11,
            color:isActive?"#fff":T.content,
            position:"relative",zIndex:isActive?1:0,
          }}>
            {ch.icon(isActive?"#fff":T.grey5)}
            {ch.label}
          </button>
        );
      })}
    </div>
  );
}

// Channel icon SVGs inline
function IconEmail(){
  return(
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={T.grey5} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="M2 7l10 7 10-7"/>
    </svg>
  );
}
function IconPhone({color}){
  return(
    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke={color||T.grey5} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>
      <rect x="7" y="2" width="10" height="20" rx="2"/>
      <circle cx="12" cy="18" r="1" fill={color||T.grey5} stroke="none"/>
    </svg>
  );
}

function ChannelIcons({channels}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:6}}>
      {channels.includes("email")&&<IconEmail/>}
      {channels.includes("push")&&<IconPhone color="#677889"/>}
      {channels.includes("sms")&&<IconPhone color="#AEBCC9"/>}
    </div>
  );
}

function SmallTag({text,pos}){
  return(
    <span style={{background:pos?T.teal100:T.red100,color:T.navy,borderRadius:18,padding:"2px 8px",fontSize:12,fontWeight:400,whiteSpace:"nowrap"}}>{text}</span>
  );
}

const COLS=[
  {key:"title",     label:"Campaign title",            width:220,sticky:true},
  {key:"start",     label:"Campaign start date",       width:158},
  {key:"status",    label:"Campaign status",           width:118},
  {key:"channel",   label:"Campaign\nChannel",         width:122},
  {key:"missing",   label:"Missing preferred language",width:130},
  // ── Email ──
  {key:"entries",   label:"Campaign entries",          width:150,group:"email"},
  {key:"sent",      label:"Email sent",                width:150,group:"email"},
  {key:"delivered", label:"Email delivered",           width:150,group:"email"},
  {key:"opened",    label:"Emails opened",             width:150,group:"email"},
  {key:"openedH",   label:"Emails opened (human)",     width:150,group:"email"},
  {key:"clicked",   label:"Emails clicked",            width:150,group:"email"},
  {key:"bounced",   label:"Emails bounced",            width:150,group:"email"},
  {key:"spam",      label:"Email spam complaints",     width:150,group:"email"},
  // ── SMS ──
  {key:"smsSent",   label:"SMS sent",                  width:150,group:"sms"},
  {key:"smsDlvd",   label:"SMS delivered",             width:150,group:"sms"},
  {key:"smsRead",   label:"SMS read",                  width:150,group:"sms"},
  {key:"smsClk",    label:"SMS clicked",               width:150,group:"sms"},
  {key:"smsFail",   label:"SMS failed",                width:150,group:"sms"},
  {key:"smsOptout", label:"SMS opt-out",               width:150,group:"sms"},
  // ── Push ──
  {key:"pushSent",  label:"Push sent",                 width:150,group:"push"},
  {key:"pushDlvd",  label:"Push delivered",            width:150,group:"push"},
  {key:"pushOpen",  label:"Push opened",               width:150,group:"push"},
  {key:"pushClk",   label:"Push clicked",              width:150,group:"push"},
  {key:"pushFail",  label:"Push failed",               width:150,group:"push"},
  {key:"pushOptout",label:"Push opt-out",              width:150,group:"push"},
];

const dn=(val)=>({val,tag:"↓6.63%",pos:false});
const up=(val)=>({val,tag:"↑0.08%",pos:true});
const no=(val)=>({val,tag:null,pos:null});

const TOTAL_ROW={
  start:"02 Mar 2026 13:27",status:"",channel:["email","push","sms"],missing:"0",
  entries:dn("130,002"),sent:no("1,350,234"),delivered:no("310,374"),
  opened:no("249,284"),openedH:no("212,238"),clicked:no("72,238"),
  bounced:no("1,238"),spam:no("38"),
  smsSent:no("284,000"),smsDlvd:no("278,520"),smsRead:no("253,962"),
  smsClk:no("11,360"),smsFail:no("5,480"),smsOptout:no("142"),
  pushSent:no("1,920,000"),pushDlvd:no("1,387,776"),pushOpen:no("56,966"),
  pushClk:no("19,200"),pushFail:no("532,224"),pushOptout:no("9,600"),
};

const TABLE_ROWS=[
  {title:"a_vipme_birthday_3_reminder",start:"02 Mar 2026 13:27",channel:["email","push","sms"],missing:"0",
   entries:dn("25,571"),sent:dn("25,571"),delivered:dn("25,571"),opened:dn("30,482"),openedH:dn("25,571"),clicked:dn("378"),bounced:dn("1"),spam:dn("2"),
   smsSent:dn("3,200"),smsDlvd:dn("3,136"),smsRead:dn("2,899"),smsClk:dn("128"),smsFail:dn("64"),smsOptout:dn("6"),
   pushSent:dn("18,400"),pushDlvd:dn("13,248"),pushOpen:dn("552"),pushClk:dn("184"),pushFail:dn("5,152"),pushOptout:dn("92")},

  {title:"Welcome_Vip",hl:true,start:"06 Feb 2026 16:33",channel:["email","sms"],missing:"0",
   entries:dn("27,363"),sent:dn("27,363"),delivered:dn("27,363"),opened:dn("18,763"),openedH:dn("27,363"),clicked:dn("214"),bounced:dn("3"),spam:dn("12"),
   smsSent:dn("4,800"),smsDlvd:dn("4,752"),smsRead:dn("4,349"),smsClk:dn("192"),smsFail:dn("48"),smsOptout:dn("14"),
   pushSent:no("—"),pushDlvd:no("—"),pushOpen:no("—"),pushClk:no("—"),pushFail:no("—"),pushOptout:no("—")},

  {title:"Lapsed_emails",start:"10 Feb 2026 10:22",channel:["email"],missing:"0",
   entries:up("25,363"),sent:up("25,363"),delivered:up("25,363"),opened:up("22,914"),openedH:up("25,363"),clicked:up("112"),bounced:up("4"),spam:up("43"),
   smsSent:no("—"),smsDlvd:no("—"),smsRead:no("—"),smsClk:no("—"),smsFail:no("—"),smsOptout:no("—"),
   pushSent:no("—"),pushDlvd:no("—"),pushOpen:no("—"),pushClk:no("—"),pushFail:no("—"),pushOptout:no("—")},

  {title:"Onboarding",start:"02 Mar 2026 13:27",channel:["email","push","sms"],missing:"0",
   entries:dn("24,363"),sent:dn("24,363"),delivered:dn("24,363"),opened:dn("27,630"),openedH:dn("24,363"),clicked:dn("487"),bounced:dn("15"),spam:dn("4"),
   smsSent:dn("5,100"),smsDlvd:dn("5,049"),smsRead:dn("4,595"),smsClk:dn("204"),smsFail:dn("51"),smsOptout:dn("18"),
   pushSent:dn("22,000"),pushDlvd:dn("15,840"),pushOpen:dn("660"),pushClk:dn("220"),pushFail:dn("6,160"),pushOptout:dn("110")},

  {title:"Onboarding_North America",start:"23 Feb 2026 15:24",channel:["email","push"],missing:"0",
   entries:dn("23,363"),sent:dn("23,363"),delivered:dn("23,363"),opened:dn("19,857"),openedH:dn("23,363"),clicked:dn("254"),bounced:dn("1"),spam:dn("21"),
   smsSent:no("—"),smsDlvd:no("—"),smsRead:no("—"),smsClk:no("—"),smsFail:no("—"),smsOptout:no("—"),
   pushSent:dn("9,800"),pushDlvd:dn("7,056"),pushOpen:dn("294"),pushClk:dn("98"),pushFail:dn("2,744"),pushOptout:dn("49")},

  {title:"Welcome_EMEA",start:"02 Jan 2026 18:44",channel:["push"],missing:"0",
   entries:dn("25,323"),sent:dn("25,323"),delivered:dn("25,323"),opened:dn("34,205"),openedH:dn("25,323"),clicked:dn("399"),bounced:dn("7"),spam:dn("14"),
   smsSent:no("—"),smsDlvd:no("—"),smsRead:no("—"),smsClk:no("—"),smsFail:no("—"),smsOptout:no("—"),
   pushSent:dn("25,323"),pushDlvd:dn("18,233"),pushOpen:dn("759"),pushClk:dn("253"),pushFail:dn("7,090"),pushOptout:dn("127")},
];

// ─── Device Attribution ──────────────────────────────────────────
const DEVICE_DATA = [
  { label:"Mobile",  dot:"#ff9e80", orders:280,   aov:"£43.23",  revenue:"£12,104.07", clicks:43856, pct:42 },
  { label:"Desktop", dot:"#ffcdd2", orders:447,   aov:"£49.10",  revenue:"£21,945.57", clicks:32182, pct:31 },
  { label:"Tablet",  dot:"#ffe0b2", orders:267,   aov:"£42.68",  revenue:"£11,396.38", clicks:27587, pct:27 },
  { label:"Unknown", dot:null,      orders:3986,  aov:"£28.05",  revenue:"£111,807.40",clicks:null,  pct:null },
];

function DeviceAttribution() {
  return (
    <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow,padding:"20px 24px",display:"flex",flexDirection:"column",gap:16}}>

      {/* Title */}
      <span style={{fontSize:18,fontWeight:600,color:T.navy,lineHeight:"24px"}}>Device attribution</span>

      {/* Proportional bar */}
      <div style={{display:"flex",gap:2,height:10,width:"100%"}}>
        {DEVICE_DATA.filter(d=>d.dot&&d.pct).map(d=>(
          <div key={d.label} style={{flex:`${d.pct} 0 0`,background:d.dot,borderRadius:3,minWidth:1}}/>
        ))}
      </div>

      {/* Legend */}
      <div style={{display:"flex",gap:16,flexWrap:"wrap"}}>
        {DEVICE_DATA.filter(d=>d.dot).map(d=>(
          <div key={d.label} style={{display:"flex",alignItems:"center",gap:5}}>
            <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:d.dot,flexShrink:0}}/>
            <span style={{fontSize:12,color:T.grey5}}>{d.label} {d.clicks?.toLocaleString()} Clicks ({d.pct}%)</span>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div style={{height:1,background:T.border,width:"100%"}}/>

      {/* Column headers */}
      <div style={{display:"flex",width:"100%"}}>
        <div style={{flex:"1 1 0",minWidth:120}}/>
        {[{label:"Orders",w:120},{label:"AOV",w:120},{label:"Revenue",w:160}].map(h=>(
          <div key={h.label} style={{width:h.w,flexShrink:0,textAlign:"right",paddingBottom:8}}>
            <span style={{fontSize:11,fontWeight:600,color:T.grey5}}>{h.label}</span>
          </div>
        ))}
      </div>

      {/* Rows */}
      {DEVICE_DATA.map((d,i)=>(
        <div key={d.label} style={{
          display:"flex",alignItems:"center",
          height:40,borderRadius:4,width:"100%",
          background: i%2===0 ? T.subtle : T.white,
        }}>
          {/* Device name + dot */}
          <div style={{flex:"1 1 0",minWidth:120,display:"flex",alignItems:"center",gap:7,paddingLeft:8}}>
            {d.dot && <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:d.dot,flexShrink:0}}/>}
            <span style={{fontSize:13,fontWeight:500,color:T.content,whiteSpace:"nowrap"}}>{d.label}</span>
          </div>
          {/* Orders */}
          <div style={{width:120,flexShrink:0,textAlign:"right"}}>
            <span style={{fontSize:13,fontWeight:500,color:T.content}}>{d.orders.toLocaleString()}</span>
          </div>
          {/* AOV */}
          <div style={{width:120,flexShrink:0,textAlign:"right"}}>
            <span style={{fontSize:13,fontWeight:500,color:T.content}}>{d.aov}</span>
          </div>
          {/* Revenue */}
          <div style={{width:160,flexShrink:0,textAlign:"right",paddingRight:8}}>
            <span style={{fontSize:13,fontWeight:500,color:T.content}}>{d.revenue}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CampaignTable(){
  // Anchor IDs for each channel group — used for scroll-to
  const GROUP_ANCHOR = { email:"col-anchor-email", sms:"col-anchor-sms", push:"col-anchor-push" };
  // First col key for each group
  const GROUP_FIRST  = { email:"entries", sms:"smsSent", push:"pushSent" };

  const scrollToGroup = (g) => {
    const el = document.getElementById(GROUP_ANCHOR[g]);
    if(el) el.scrollIntoView({behavior:"smooth", block:"nearest", inline:"start"});
  };

  const thS=(col)=>({
    padding:"10px 12px",fontWeight:600,fontSize:14,color:T.navy,textAlign:"left",
    lineHeight:"18px",verticalAlign:"bottom",background:T.white,
    position:col.sticky?"sticky":"static",left:col.sticky?0:"auto",
    zIndex:col.sticky?3:1,borderRight:col.sticky?`2px solid ${T.borderStr}`:"none",
    width:col.width,whiteSpace:col.key==="channel"?"pre":"normal",
  });
  const tdBase=(hl,sticky,bg)=>({
    padding:"0 12px",height:48,fontSize:14,fontWeight:600,color:T.navy,
    background:bg||T.subtle,
    borderRight:sticky?`2px solid ${T.borderStr}`:"none",whiteSpace:"nowrap",
    position:sticky?"sticky":"static",left:sticky?0:"auto",zIndex:sticky?2:0,
    verticalAlign:"middle",
  });

  // Per-row winning channel: compare clicked/sent ratio across active channels
  const winningChannel=(row)=>{
    const scores={};
    if(row.channel?.includes("email") && row.clicked?.val!=="—" && row.sent?.val!=="—"){
      const c=parseFloat((row.clicked.val||"0").replace(/,/g,""));
      const s=parseFloat((row.sent.val||"1").replace(/,/g,""));
      if(s>0) scores.email=c/s;
    }
    if(row.channel?.includes("sms") && row.smsClk?.val!=="—" && row.smsSent?.val!=="—"){
      const c=parseFloat((row.smsClk.val||"0").replace(/,/g,""));
      const s=parseFloat((row.smsSent.val||"1").replace(/,/g,""));
      if(s>0) scores.sms=c/s;
    }
    if(row.channel?.includes("push") && row.pushClk?.val!=="—" && row.pushSent?.val!=="—"){
      const c=parseFloat((row.pushClk.val||"0").replace(/,/g,""));
      const s=parseFloat((row.pushSent.val||"1").replace(/,/g,""));
      if(s>0) scores.push=c/s;
    }
    if(!Object.keys(scores).length) return null;
    return Object.entries(scores).reduce((a,b)=>a[1]>b[1]?a:b)[0];
  };

  const renderCell=(col,row,isTotal)=>{
    const hl=row.hl||false;
    const winner=isTotal?null:winningChannel(row);
    const bg=isTotal ? T.blue100 : (col.group && col.group===winner ? T.teal100 : undefined);
    const val=row[col.key];
    // Anchor th for first col of each group
    const anchorId = col.group && GROUP_FIRST[col.group]===col.key ? GROUP_ANCHOR[col.group] : undefined;

    if(col.key==="title")
      return <td key={col.key} style={tdBase(hl,true,bg)}>{isTotal?<span style={{float:"right",fontWeight:600}}>Total</span>:val}</td>;
    if(col.key==="status")
      return <td key={col.key} style={tdBase(hl,false,bg)}>
        {isTotal?null:<span style={{background:T.teal100,borderRadius:4,padding:"3px 8px",fontSize:13,fontWeight:400,color:T.navy}}>Active</span>}
      </td>;
    if(col.key==="channel")
      return <td key={col.key} style={tdBase(hl,false,bg)}>
        <ChannelIconsClickable channels={isTotal?["email","push","sms"]:val} onClickChannel={scrollToGroup}/>
      </td>;
    if(col.key==="missing")
      return <td key={col.key} style={tdBase(hl,false,bg)}>{isTotal?"0":val}</td>;
    if(typeof val==="object"&&val!==null)
      return <td key={col.key} id={anchorId} style={{...tdBase(hl,false,bg)}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
          <span style={{color:val.val==="—"?T.grey04:undefined}}>{val.val}</span>
          {val.tag&&val.val!=="—"&&<SmallTag text={val.tag} pos={val.pos}/>}
        </div>
      </td>;
    return <td key={col.key} id={anchorId} style={tdBase(hl,false,bg)}>{val}</td>;
  };

  return (
    <div style={{overflowX:"auto"}}>
      <table style={{borderCollapse:"separate",borderSpacing:"0 4px",minWidth:2200,width:"100%"}}>
        <thead>
          <tr>{COLS.map(col=>(
            <th key={col.key}
              id={col.group && GROUP_FIRST[col.group]===col.key ? GROUP_ANCHOR[col.group] : undefined}
              style={thS(col)}>
              <div style={{display:"flex",alignItems:"center",gap:4}}>
                {col.label}{col.key==="title"&&<SortIcon/>}
              </div>
            </th>
          ))}</tr>
          <tr>{COLS.map(col=>renderCell(col,TOTAL_ROW,true))}</tr>
        </thead>
        <tbody>
          {TABLE_ROWS.map((row,i)=>(
            <tr key={i}>{COLS.map(col=>renderCell(col,row,false))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Clickable version of ChannelIcons — each icon scrolls to its group
function ChannelIconsClickable({channels, onClickChannel}){
  const channelDef = [
    {id:"email", el:<IconEmail/>},
    {id:"push",  el:<IconPhone color="#677889"/>},
    {id:"sms",   el:<IconPhone color="#AEBCC9"/>},
  ];
  return(
    <div style={{display:"flex",alignItems:"center",gap:6}}>
      {channelDef.filter(c=>channels.includes(c.id)).map(c=>(
        <button key={c.id} onClick={()=>onClickChannel(c.id)} title={`Jump to ${c.id} columns`} style={{
          background:"none",border:"none",padding:2,cursor:"pointer",
          borderRadius:4,display:"flex",alignItems:"center",
          transition:"background 0.15s",
        }}
        onMouseEnter={e=>e.currentTarget.style.background=T.subtle}
        onMouseLeave={e=>e.currentTarget.style.background="none"}
        >
          {c.el}
        </button>
      ))}
    </div>
  );
}

const STORAGE_KEY="ai-summary-cache";
const REFRESH_HOURS=24;
const CAMPAIGNS_TO_WATCH=[
  {name:"Welcome_Vip",              issue:"Open through rate 34% below avg",                          level:"Critical"},
  {name:"Lapsed_emails",            issue:"Open through rate & Conversion rate both underperforming", level:"Critical"},
  {name:"Summer_Sale_2025",         issue:"Conversion rate 67% below avg",                            level:"Warning"},
  {name:"Onboarding_North America", issue:"Open through rate 20% below avg",                          level:"Warning"},
];
const AI_CONTEXT={
  period:"7 May – 3 Jun 2025",
  kpis:{
    totalRevenue:{value:"$45,031",change:"-8.42%"},
    conversionRate:{value:"20%",change:"-8.42%"},
    revenuePerEmail:{value:"$25",change:"+0.08%"},
  },
  healthScore:82,
  healthMetrics:HEALTH_METRICS.map(m=>({label:m.label,value:`${m.value}${m.unit}`,benchmark:`${m.benchmark}${m.unit}`,status:healthStatus(m).label})),
  funnel:{sending:"13.8M",delivery:"13.2M",open:"3.3M",click:"659K",conversion:"4.3K"},
};

function AISummary(){
  const [summary,setSummary]=useState(null);
  const [loading,setLoading]=useState(false);
  const [lastUpdated,setLastUpdated]=useState(null);
  const [error,setError]=useState(null);
  const hasRun=useRef(false);
  const hoursAgo=lastUpdated?Math.floor((Date.now()-lastUpdated)/36e5):null;
  const hoursUntilRefresh=lastUpdated?Math.max(0,REFRESH_HOURS-Math.floor((Date.now()-lastUpdated)/36e5)):0;

  const generate=async()=>{
    setLoading(true);setError(null);
    try{
      if(!hasRun.current){
        try{
          const cached=await window.storage.get(STORAGE_KEY);
          if(cached){
            const{text,ts}=JSON.parse(cached.value);
            if((Date.now()-ts)/36e5<REFRESH_HOURS){setSummary(text);setLastUpdated(ts);setLoading(false);hasRun.current=true;return;}
          }
        }catch(_){}
      }
      const prompt=`You are an email marketing analyst. Based on the following campaign performance data for ${AI_CONTEXT.period}, write a concise executive summary (3–4 sentences, plain English, no bullet points).

Then on a new line write "KEY SIGNALS:" followed by exactly 3 short tags (max 6 words each), each on its own line: one positive (✅), one warning (⚠️), one neutral (📊).

Data:
- Health score: ${AI_CONTEXT.healthScore}/100
- Revenue: ${AI_CONTEXT.kpis.totalRevenue.value} (${AI_CONTEXT.kpis.totalRevenue.change})
- Funnel: ${AI_CONTEXT.funnel.sending} sent → ${AI_CONTEXT.funnel.delivery} delivered → ${AI_CONTEXT.funnel.open} opened → ${AI_CONTEXT.funnel.click} clicked → ${AI_CONTEXT.funnel.conversion} converted
- Poor metrics: ${AI_CONTEXT.healthMetrics.filter(m=>m.status==="Poor").map(m=>`${m.label} (${m.value} vs ${m.benchmark})`).join(", ")}`;

      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:prompt}]})});
      const data=await res.json();
      const text=data.content?.[0]?.text||"";
      const ts=Date.now();
      setSummary(text);setLastUpdated(ts);
      try{await window.storage.set(STORAGE_KEY,JSON.stringify({text,ts}));}catch(_){}
      hasRun.current=true;
    }catch(e){setError("Failed to generate summary. Please try again.");}
    setLoading(false);
  };

  useEffect(()=>{generate();},[]);

  const paragraph=summary&&summary.includes("KEY SIGNALS:")?summary.split("KEY SIGNALS:")[0].trim():summary;
  const signals=summary&&summary.includes("KEY SIGNALS:")?summary.split("KEY SIGNALS:")[1].trim().split("\n").filter(Boolean).slice(0,3):[];

  return(
    <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow,padding:"20px 24px"}}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l2.4 7.2H22l-6.2 4.5 2.4 7.3L12 17l-6.2 4 2.4-7.3L2 9.2h7.6L12 2z" fill={T.indigo} opacity="0.9"/></svg>
          <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy}}>AI Summary</h2>
          <span style={{background:T.blue100,color:T.indigo,borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:600}}>7 May – 3 Jun 2025</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {lastUpdated&&<span style={{fontSize:11,color:T.grey5}}>{hoursAgo===0?"just now":`${hoursAgo}h ago`}{hoursUntilRefresh>0&&` · refreshes in ${hoursUntilRefresh}h`}</span>}
          <button onClick={generate} disabled={loading} style={{display:"flex",alignItems:"center",gap:6,background:loading?T.subtle:T.grey03,border:`1px solid ${T.borderStr}`,borderRadius:4,padding:"7px 12px",fontSize:12,fontWeight:600,color:loading?T.grey5:T.navy,cursor:loading?"not-allowed":"pointer",fontFamily:"Inter,sans-serif"}}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{animation:loading?"spin 1s linear infinite":"none"}}><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
            {loading?"Generating…":"Regenerate"}
          </button>
        </div>
      </div>
      <div style={{display:"flex",gap:24,alignItems:"flex-start"}}>
        <div style={{flex:"0 0 60%",display:"flex",flexDirection:"column",gap:14}}>
          {loading&&!summary&&(
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[100,88,72,55].map(w=><div key={w} style={{height:14,borderRadius:6,width:`${w}%`,background:"linear-gradient(90deg,#EEF1F4 25%,#E0E4E9 50%,#EEF1F4 75%)",backgroundSize:"200% 100%",animation:"shimmer 1.4s infinite"}}/>)}
            </div>
          )}
          {error&&<p style={{margin:0,fontSize:13,color:"#FF7070"}}>{error}</p>}
          {paragraph&&<p style={{margin:0,fontSize:14,lineHeight:"22px",color:T.content,opacity:loading?0.5:1}}>{paragraph}</p>}
          {signals.length>0&&(
            <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
              {signals.map((s,i)=>{
                const isGood=s.startsWith("✅");const isWarn=s.startsWith("⚠️");
                return <span key={i} style={{background:isGood?T.teal100:isWarn?"#FEF3C7":T.blue100,color:isGood?"#40AF95":isWarn?"#D97706":T.indigo,borderRadius:18,padding:"4px 12px",fontSize:12,fontWeight:600}}>{s.trim()}</span>;
              })}
            </div>
          )}
        </div>
        <div style={{width:1,background:T.border,alignSelf:"stretch",flexShrink:0}}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
          <span style={{fontSize:11,fontWeight:600,color:T.grey5,letterSpacing:"0.3px"}}>CAMPAIGNS TO WATCH</span>
          {CAMPAIGNS_TO_WATCH.map(c=>{
            const isCrit=c.level==="Critical";
            return(
              <div key={c.name} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"9px 12px",background:isCrit?"#FFFAFA":T.subtle,borderRadius:4,border:`1px solid ${isCrit?"#FFD0D0":T.border}`,borderLeft:`3px solid ${isCrit?"#FF7070":"#F59E0B"}`}}>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{fontSize:13,fontWeight:600,color:T.navy,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",marginBottom:2}}>{c.name}</div>
                  <div style={{fontSize:12,color:T.grey5,lineHeight:"16px"}}>{c.issue}</div>
                </div>
                <span style={{background:isCrit?"#FFE2E2":"#FEF3C7",color:isCrit?"#FF7070":"#D97706",borderRadius:18,padding:"2px 8px",fontSize:11,fontWeight:600,whiteSpace:"nowrap",flexShrink:0}}>{c.level}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function CampaignPerformance(){
  const [activeTab,setActiveTab]=useState(0);
  const [secondaryId,setSecondary]=useState(null);

  // ── Select Metrics Drawer ──────────────────────────────────────────────────
  const [drawerOpen,setDrawerOpen]=useState(false);
  const [pinnedIds,setPinnedIds]=useState(new Set(INITIAL_PRESET.metrics));
  const [activePreset,setActivePreset]=useState(INITIAL_PRESET.id);
  const [draftSelected,setDraftSelected]=useState(new Set(INITIAL_PRESET.metrics));
  const [draftPreset,setDraftPreset]=useState(INITIAL_PRESET.id);
  const [draftOrder,setDraftOrder]=useState(ALL_METRICS_DRAWER.map(m=>m.id));
  const [search,setSearch]=useState("");
  const [showPresetDrop,setShowPresetDrop]=useState(false);
  const [dragId,setDragId]=useState(null);
  const [dragOverId,setDragOverId]=useState(null);

  const openDrawer=()=>{setDraftSelected(new Set(pinnedIds));setDraftPreset(activePreset);setSearch("");setShowPresetDrop(false);setDrawerOpen(true);};
  const closeDrawer=()=>setDrawerOpen(false);
  const saveDrawer=()=>{
    const newOrder=draftOrder.filter(id=>draftSelected.has(id));
    setPinnedIds(new Set(draftSelected));
    setActivePreset(draftPreset);
    setDrawerOpen(false);
  };
  const toggleDraft=id=>{const s=new Set(draftSelected);s.has(id)?s.delete(id):s.add(id);setDraftSelected(s);setDraftPreset("custom");};
  const applyPreset=p=>{if(p.id!=="custom")setDraftSelected(new Set(p.metrics));setDraftPreset(p.id);setShowPresetDrop(false);};
  const filteredDraft=draftOrder.map(id=>ALL_METRICS_DRAWER.find(m=>m.id===id)).filter(m=>m&&m.label.toLowerCase().includes(search.toLowerCase()));
  const allChecked=filteredDraft.length>0&&filteredDraft.every(m=>draftSelected.has(m.id));
  const someChecked=filteredDraft.some(m=>draftSelected.has(m.id))&&!allChecked;
  const handleSelectAll=()=>{const s=new Set(draftSelected);allChecked?filteredDraft.forEach(m=>s.delete(m.id)):filteredDraft.forEach(m=>s.add(m.id));setDraftSelected(s);setDraftPreset("custom");};
  const handleDrop=targetId=>{if(!dragId||dragId===targetId){setDragId(null);setDragOverId(null);return;}const o=[...draftOrder];const fi=o.indexOf(dragId),ti=o.indexOf(targetId);o.splice(fi,1);o.splice(ti,0,dragId);setDraftOrder(o);setDragId(null);setDragOverId(null);};
  const currentDraftPreset=METRIC_PRESETS.find(p=>p.id===draftPreset);
  const currentActivePreset=METRIC_PRESETS.find(p=>p.id===activePreset);
  // ──────────────────────────────────────────────────────────────────────────
  const tabs=["Automation campaigns","Broadcast campaigns","Transactional emails","Subscribers report"];
  const handleCard=id=>{if(id==="sent")return;setSecondary(p=>p===id?null:id);};
  const primary=METRICS.find(m=>m.id==="sent");
  const secondary=secondaryId?METRICS.find(m=>m.id===secondaryId):null;
  const leg1=[{color:T.ORANGE,label:`${primary.label} (current)`,dashed:false},...(secondary?[{color:T.VIOLET,label:`${secondary.label} (current)`,dashed:false}]:[])];
  const leg2=[{color:T.ORANGE,label:`${primary.label} (compare)`,dashed:true},...(secondary?[{color:T.VIOLET,label:`${secondary.label} (compare)`,dashed:true}]:[])];
  const lines=[
    <Line key="sent_c" type="monotone" dataKey="sent_c" name={`${primary.label} (current)`} stroke={T.ORANGE} strokeWidth={2} dot={renderSolidDot(T.ORANGE)} activeDot={{r:6,fill:T.ORANGE,stroke:"#fff",strokeWidth:2}}/>,
    <Line key="sent_p" type="monotone" dataKey="sent_p" name={`${primary.label} (compare)`} stroke={T.ORANGE} strokeWidth={2} strokeDasharray="6 4" dot={renderSquareDot(T.ORANGE)} activeDot={{r:6,fill:"#fff",stroke:T.ORANGE,strokeWidth:2}}/>,
  ];
  if(secondary){
    lines.push(
      <Line key={`${secondary.id}_c`} type="monotone" dataKey={`${secondary.id}_c`} name={`${secondary.label} (current)`} stroke={T.VIOLET} strokeWidth={2} dot={renderSolidDot(T.VIOLET)} activeDot={{r:6,fill:T.VIOLET,stroke:"#fff",strokeWidth:2}}/>,
      <Line key={`${secondary.id}_p`} type="monotone" dataKey={`${secondary.id}_p`} name={`${secondary.label} (compare)`} stroke={T.VIOLET} strokeWidth={2} strokeDasharray="6 4" dot={renderSquareDot(T.VIOLET)} activeDot={{r:6,fill:"#fff",stroke:T.VIOLET,strokeWidth:2}}/>
    );
  }
  return(
    <div style={{fontFamily:"Inter,sans-serif",background:T.page,minHeight:"100vh"}}>
      <div style={{background:"#1a1b3a",height:40,display:"flex",alignItems:"center",padding:"0 16px",gap:20}}>
        <span style={{color:"#fff",fontWeight:700,fontSize:14}}>ometria</span>
        {["Overview","Campaigns ▾","Customer ▾","Reports ▾","Architect ▾","Realtime","Website Personalization"].map((t,i)=>
          <span key={i} style={{color:i===0?T.accent:"rgba(255,255,255,.65)",fontSize:12,cursor:"pointer",fontWeight:i===0?600:400}}>{t}</span>)}
        <span style={{marginLeft:"auto",color:"rgba(255,255,255,.65)",fontSize:12}}>Demosite: Fashion US ▾</span>
      </div>
      <div style={{background:T.tabBar,height:47,display:"flex",alignItems:"center",padding:"0 16px",borderBottom:`1px solid ${T.border}`,gap:12}}>
        <span style={{fontFamily:"Montserrat,sans-serif",fontWeight:600,fontSize:12,color:T.navy}}>Campaign performance</span>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:12}}>
          <span style={{background:T.accent,color:"#fff",borderRadius:3,padding:"5px 12px",fontSize:12,fontWeight:600}}>May 05, 2020–June 05, 2020</span>
          <span style={{fontSize:12,fontWeight:600,color:T.content}}>April 05, 2020–April 05, 2020</span>
          <button style={{background:T.white,border:"1px solid #dbdbda",borderRadius:4,padding:"0 10px",height:31,display:"flex",alignItems:"center",gap:8,fontSize:12,fontWeight:600,color:T.content,cursor:"pointer",minWidth:190,justifyContent:"space-between"}}>Showing all campaigns <ChevDown/></button>
        </div>
      </div>
      <div style={{background:T.white,height:46,display:"flex",alignItems:"center",justifyContent:"center",gap:32,borderBottom:`1px solid ${T.border}`}}>
        {tabs.map((tab,i)=><button key={i} onClick={()=>setActiveTab(i)} style={{background:"none",border:"none",borderBottom:i===activeTab?`2px solid ${T.accent}`:"2px solid transparent",padding:"12px 0",fontFamily:"Montserrat,sans-serif",fontWeight:600,fontSize:12,color:i===activeTab?T.accent:T.navy,cursor:"pointer"}}>{tab}</button>)}
      </div>
      <div style={{padding:"24px 40px 48px",display:"flex",flexDirection:"column",gap:28}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
          <h1 style={{margin:0,fontSize:24,fontWeight:600,color:T.navy}}>Automation campaigns overview</h1>
          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
            <span style={{fontSize:14,fontWeight:500,color:T.content}}>View by</span>
            <Dropdown label="7 May 2025 – 3 June 2025" wide/>
            <span style={{fontSize:14,fontWeight:500,color:T.content}}>VS</span>
            <Dropdown label="9 Apr 2025 – 6 May 2025" wide/>
          </div>
        </div>
        <AISummary/>
        <CampaignHealth/>
        <div style={{background:T.white,borderRadius:4,padding:20,display:"flex",flexDirection:"column",gap:20,boxShadow:T.cardShadow}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10}}>
            <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy,lineHeight:"24px",whiteSpace:"nowrap"}}>Pinned KPI</h2>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <ChannelSelector/>
              <span style={{display:"inline-block",width:16}}/>
              <span style={{fontSize:14,fontWeight:500,color:T.content,marginRight:4}}>View by</span>
              <Dropdown label="Day"/>
              <Btn tealBorder onClick={openDrawer}><span style={{fontSize:14,fontWeight:600}}>Select metrics</span><Badge n={pinnedIds.size}/></Btn>
              <Btn square><DlIcon/></Btn>
            </div>
          </div>
          <div style={{display:"flex",gap:16}}>{METRICS.slice(0,5).map(m=><KpiCard key={m.id} metric={m} isDefault={m.id==="sent"} isActive={secondaryId===m.id} onClick={()=>handleCard(m.id)}/>)}</div>
          <div style={{display:"flex",gap:16}}>{METRICS.slice(5).map(m=><KpiCard key={m.id} metric={m} isDefault={false} isActive={secondaryId===m.id} onClick={()=>handleCard(m.id)}/>)}</div>
          <div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={CHART_DATA} margin={{top:10,right:16,left:0,bottom:5}}>
                <CartesianGrid vertical={false} stroke="#DEE4EA"/>
                <XAxis dataKey="date" tick={{fontSize:13,fill:T.content}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:13,fill:T.content}} axisLine={false} tickLine={false} tickFormatter={v=>v.toLocaleString()} width={52}/>
                <Tooltip content={<ChartTip/>}/>
                {lines}
              </LineChart>
            </ResponsiveContainer>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,marginTop:12}}>
              <div style={{display:"flex",gap:24,flexWrap:"wrap",justifyContent:"center"}}>{leg1.map(i=><LegendChip key={i.label} color={i.color} label={i.label} dashed={i.dashed}/>)}</div>
              <div style={{display:"flex",gap:24,flexWrap:"wrap",justifyContent:"center"}}>{leg2.map(i=><LegendChip key={i.label} color={i.color} label={i.label} dashed={i.dashed}/>)}</div>
            </div>
          </div>
        </div>
        <FunnelMetric/>
        <BestChannel/>
        <DeviceAttribution/>
        <div style={{background:T.white,borderRadius:4,boxShadow:T.cardShadow}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 20px 0"}}>
            <h2 style={{margin:0,fontSize:18,fontWeight:600,color:T.navy}}>Campaign breakdown</h2>
            <div style={{display:"flex",alignItems:"center",gap:24}}>
              {/* Channel selector — 3 independent buttons, gap 8px */}
              <ChannelSelectorSmall/>
              {/* Right actions */}
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <Btn tealBorder><span style={{fontSize:14,fontWeight:600}}>Select metrics</span><Badge n={15}/></Btn>
                <Btn square><DlIcon/></Btn>
              </div>
            </div>
          </div>
          <div style={{padding:"16px 20px 20px"}}><CampaignTable/></div>
        </div>
      </div>

      {/* ── Overlay ── */}
      {drawerOpen&&<div onClick={closeDrawer} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.35)",zIndex:40}}/>}

      {/* ── Select Metrics Drawer ── */}
      <div style={{position:"fixed",top:0,right:0,bottom:0,width:416,zIndex:50,transform:drawerOpen?"translateX(0)":"translateX(100%)",transition:"transform 0.28s cubic-bezier(0.4,0,0.2,1)",background:T.white,display:"flex",flexDirection:"column",boxShadow:drawerOpen?"-4px 0 32px rgba(0,0,0,0.18)":"none",fontFamily:"Inter,sans-serif"}}>

        {/* Header */}
        <div style={{padding:"16px 24px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 3px 5px rgba(0,0,0,0.07)",flexShrink:0}}>
          <span style={{fontSize:20,fontWeight:600,color:T.content}}>Select and sort metrics</span>
          <div onClick={closeDrawer} style={{cursor:"pointer",color:T.grey5,fontSize:16,width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:4}}>✕</div>
        </div>

        {/* Body */}
        <div style={{flex:1,padding:24,display:"flex",flexDirection:"column",gap:10,overflow:"hidden",minHeight:0}}>

          {/* Preset dropdown */}
          <div style={{position:"relative",flexShrink:0}}>
            <div style={{fontSize:11,fontWeight:600,color:T.grey5,marginBottom:5,textTransform:"uppercase",letterSpacing:"0.6px"}}>Quick select by goal</div>
            <button onClick={()=>setShowPresetDrop(!showPresetDrop)} style={{width:"100%",padding:"9px 12px",border:`1px solid ${T.border}`,borderRadius:6,background:T.white,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:13.5,color:T.content,fontWeight:500}}>
              <span style={{display:"flex",alignItems:"center",gap:8}}>
                <span>{currentDraftPreset?.emoji}</span>
                <span style={{fontWeight:600}}>{currentDraftPreset?.label}</span>
                {draftPreset!=="custom"&&<span style={{fontSize:11,color:T.grey5,fontWeight:400}}>— {currentDraftPreset?.description}</span>}
              </span>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none" style={{transform:showPresetDrop?"rotate(180deg)":"none",transition:"transform 0.2s",color:T.grey5}}>
                <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {showPresetDrop&&(
              <div style={{position:"absolute",top:"100%",left:0,right:0,zIndex:20,background:T.white,border:`1px solid ${T.border}`,borderRadius:8,marginTop:4,boxShadow:"0 8px 24px rgba(0,0,0,0.14)",overflow:"hidden"}}>
                {METRIC_PRESETS.map((p,i)=>(
                  <button key={p.id} onClick={()=>applyPreset(p)} style={{width:"100%",padding:"9px 14px",textAlign:"left",border:"none",cursor:"pointer",display:"flex",alignItems:"center",gap:10,background:draftPreset===p.id?"#DEF5F4":"transparent",borderBottom:i<METRIC_PRESETS.length-1?`1px solid ${T.border}`:"none"}}>
                    <span style={{fontSize:15}}>{p.emoji}</span>
                    <div>
                      <div style={{fontSize:13,fontWeight:600,color:T.content}}>{p.label}</div>
                      <div style={{fontSize:11,color:T.grey5,marginTop:1}}>{p.description}</div>
                    </div>
                    {draftPreset===p.id&&(
                      <svg style={{marginLeft:"auto",flexShrink:0}} width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <polyline points="2,7 5.5,10.5 12,3.5" stroke={T.indigo} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div style={{fontSize:14,fontWeight:500,color:T.content,flexShrink:0}}>Metrics</div>

          {/* List */}
          <div style={{flex:1,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",display:"flex",flexDirection:"column",minHeight:0}}>
            <div style={{padding:"10px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search" style={{flex:1,border:"none",outline:"none",fontSize:14,color:T.content,background:"transparent",fontFamily:"Inter,sans-serif"}}/>
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" style={{color:T.grey5,flexShrink:0}}>
                <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M12.5 12.5L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div style={{padding:"7px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
              <DrawerCB checked={allChecked} indeterminate={someChecked} onChange={handleSelectAll}/>
              <span style={{fontSize:14,color:T.content}}>Select all</span>
            </div>
            <div style={{flex:1,overflowY:"auto",scrollbarWidth:"thin",scrollbarColor:`${T.border} transparent`}}>
              {filteredDraft.map(metric=>(
                <div key={metric.id} draggable
                  onDragStart={()=>setDragId(metric.id)}
                  onDragOver={e=>{e.preventDefault();setDragOverId(metric.id);}}
                  onDrop={()=>handleDrop(metric.id)}
                  onDragEnd={()=>{setDragId(null);setDragOverId(null);}}
                  style={{display:"flex",alignItems:"center",borderBottom:`1px solid ${T.border}`,opacity:dragId===metric.id?0.35:1,outline:dragOverId===metric.id?`2px solid ${T.indigo}`:"none",outlineOffset:-1}}>
                  <div style={{width:40,height:40,display:"flex",alignItems:"center",justifyContent:"center",cursor:"grab",flexShrink:0,borderRight:`1px solid ${T.border}`,color:T.borderStr}}>
                    <svg width="8" height="13" viewBox="0 0 8 14" fill="currentColor">
                      <circle cx="2" cy="2" r="1.4"/><circle cx="6" cy="2" r="1.4"/>
                      <circle cx="2" cy="7" r="1.4"/><circle cx="6" cy="7" r="1.4"/>
                      <circle cx="2" cy="12" r="1.4"/><circle cx="6" cy="12" r="1.4"/>
                    </svg>
                  </div>
                  <div onClick={()=>toggleDraft(metric.id)} style={{flex:1,padding:"8px 14px",display:"flex",alignItems:"center",gap:8,cursor:"pointer",background:draftSelected.has(metric.id)?"#DEF5F4":T.white,transition:"background 0.12s"}}>
                    <DrawerCB checked={draftSelected.has(metric.id)} indeterminate={false} onChange={()=>toggleDraft(metric.id)}/>
                    <span style={{fontSize:13.5,color:T.content}}>{metric.label}</span>
                    <span style={{marginLeft:"auto",fontSize:10,fontWeight:600,color:DRAWER_CH_COLOR[metric.channel],background:DRAWER_CH_BG[metric.channel],padding:"2px 6px",borderRadius:10,flexShrink:0,textTransform:"uppercase",letterSpacing:"0.4px"}}>{metric.channel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{padding:"14px 24px",borderTop:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10,flexShrink:0,boxShadow:"0 -1px 2px rgba(0,0,0,0.08)"}}>
          <span style={{fontSize:12,color:T.grey5,marginRight:"auto"}}>{draftSelected.size} selected</span>
          <button onClick={closeDrawer} style={{padding:"9px 16px",borderRadius:4,cursor:"pointer",border:`1px solid ${T.borderStr}`,background:T.subtle,fontSize:14,fontWeight:600,color:T.navy}}>Cancel</button>
          <button onClick={saveDrawer} style={{padding:"9px 16px",borderRadius:4,cursor:"pointer",border:"1px solid #173170",background:"#2D457D",fontSize:14,fontWeight:600,color:T.white}}>Save</button>
        </div>
      </div>

    </div>
  );
}
