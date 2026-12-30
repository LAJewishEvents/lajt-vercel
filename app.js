function detectRuntimeLayout(){
  try{
    const ua = navigator.userAgent || '';
    const width = Math.max(window.innerWidth || 0, document.documentElement.clientWidth || 0);
    const height = Math.max(window.innerHeight || 0, document.documentElement.clientHeight || 0);
    const isAndroidWV = /\bwv\b/i.test(ua) || /; wv\)/i.test(ua);
    const isIOSWV = /iPhone|iPad|iPod/i.test(ua) && !/Safari/i.test(ua);
    const isWebView = isAndroidWV || isIOSWV || location.protocol === 'content:';
    const root = document.documentElement;
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;
    const isDesktop = width >= 1024;
    const appMax = isMobile ? Math.max(320, width || 360) : (width >= 1280 ? 820 : isDesktop ? 760 : isTablet ? 600 : 460);
    const pagePad = isMobile ? 0 : width >= 1280 ? 24 : 18;
    [root, document.body].forEach(el => {
      if (!el) return;
      el.classList.toggle('runtime-webview', !!isWebView);
      el.classList.toggle('runtime-mobile', isMobile);
      el.classList.toggle('runtime-tablet', isTablet);
      el.classList.toggle('runtime-desktop', isDesktop);
    });
    root.style.setProperty('--app-shell-max', appMax + 'px');
    root.style.setProperty('--app-page-gutter', pagePad + 'px');
    root.style.setProperty('--runtime-vh', ((height || 1) * 0.01) + 'px');
  }catch(err){
    console.warn('detectRuntimeLayout failed', err);
  }
}
window.addEventListener('resize', detectRuntimeLayout, { passive:true });
window.addEventListener('orientationchange', detectRuntimeLayout, { passive:true });
document.addEventListener('DOMContentLoaded', detectRuntimeLayout);


const SUPABASE_URL = "https://sigivdodtiewgscokdmk.supabase.co";


const SUPABASE_KEY = "sb_publishable_gK-ytjOr7gd9mygiS2YHQA_qLhtCaCV";
let lajtSupabaseClient = null;

function isSupabaseUuid(value){
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ""));
}

function loadScriptOnce(src){
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-src="${src}"]`) || Array.from(document.scripts).find(s => s.src === src);
    if (existing){
      if (window.supabase?.createClient) return resolve();
      existing.addEventListener('load', () => resolve(), { once:true });
      existing.addEventListener('error', () => reject(new Error(`Script failed: ${src}`)), { once:true });
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.defer = true;
    s.crossOrigin = 'anonymous';
    s.referrerPolicy = 'no-referrer';
    s.setAttribute('data-src', src);
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Script failed: ${src}`));
    document.head.appendChild(s);
  });
}
let lajtClientPromise = null;
async function lajtV72PrivateFetch(url, options={}) {
  const client=await ensureSupabaseClient();
  const session=(await client?.auth?.getSession())?.data?.session;
  if(!session?.access_token) return new Response(JSON.stringify({message:'Sign in required'}),{status:401});
  const headers=new Headers(options.headers||{});
  headers.set('apikey',SUPABASE_KEY); headers.set('Authorization','Bearer '+session.access_token);
  return fetch(url,{...options,headers});
}
async function lajtV72Directory(client, query='', limit=50){
  const result=await client.rpc('lajt_verified_directory',{p_query:query,p_limit:limit});
  if(result.error) throw result.error;
  return result.data||[];
}

async function ensureSupabaseClient(){
  if (window.LAJT_V3.localPreview) return null;
  if (lajtSupabaseClient) return lajtSupabaseClient;
  if (!lajtClientPromise) lajtClientPromise = createLajtClient().finally(() => { lajtClientPromise = null; });
  return lajtClientPromise;
}
async function createLajtClient(){
  if (lajtSupabaseClient) return lajtSupabaseClient;
  if (!window.supabase?.createClient){
    const sources = [
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js',
      'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.js'
    ];
    let lastErr = null;
    for (const src of sources){
      try{
        await Promise.race([
          loadScriptOnce(src),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Supabase SDK timeout')), 5000))
        ]);
        if (window.supabase?.createClient) break;
      }catch(err){
        lastErr = err;
      }
    }
    if (!window.supabase?.createClient){
      console.warn('Supabase SDK unavailable, using REST fallback', lastErr);
      return null;
    }
  }
  if (window.supabase?.createClient) {
    lajtSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storage: window.localStorage }
    });
    return lajtSupabaseClient;
  }
  return null;
}
const PROFILE_STORAGE_KEY = "livefeed_profile_v1";
const ONBOARDING_PROFILE_STORAGE_KEY = "lajt_onboarding_profile_v1";
const PROFILE_BUCKET = "profile-photos";
const PENDING_WHATSAPP_INVITES_KEY = "livefeed_pending_whatsapp_invites_v1";
const ACTIONS_STORAGE_KEY = "livefeed_actions_v1";
const COMMENTS_STORAGE_KEY = "livefeed_comments_v1";
const VIEWER_STORAGE_KEY = "livefeed_viewer_v1";
const NOTIFICATIONS_STORAGE_KEY = "livefeed_notifications_v1";
const PENDING_INVITE_STORAGE_KEY = "livefeed_pending_invite_v1";
const EVENT_INVITES_STORAGE_KEY = "lajt_event_invites";
const PENDING_EVENT_INVITES_STORAGE_KEY = "lajt_pending_event_invites";
const FRIEND_ACTIVITY_STORAGE_KEY = "livefeed_friend_activity_v1";
const ORG_FOLLOWS_STORAGE_KEY = "lajt_followed_org_ids";
const ORG_SEEN_EVENTS_STORAGE_KEY = "lajt_seen_org_event_ids";
const ORG_SYNC_HASH_STORAGE_KEY = "lajt_last_org_sync_hash";
const ORG_SYNC_AT_STORAGE_KEY = "lajt_last_org_sync_at";

let allEvents = [];
let activeQuickFilter = 'all';
let activeOrgFilter = 'all';
let activeHoodFilter = '';
let selectedOrganizationId = '';
let expandedOrgId = '';
let allOrganizationsCache = [];
let backendOrganizationSearchResults = [];
let backendOrganizationSearchQuery = '';
let backendOrganizationSearchPromise = null;
let orgSyncTimer = null;
let orgSyncInFlight = false;
let orgFollowsLoadedFromSupabase = false;
let orgFollowsLoadedProfileId = '';
let orgFollowsLoadPromise = null;
let profileOrganizationRegistry = [];
let profileOrganizationSubscriptions = new Set();
const profileOrganizationSubscriptionBusy = new Set();
let profileOrganizationRegistryPromise = null;
let profileOrganizationRegistryProfileId = '';
let _feedSubTab = 'feed';
let feedEvents = [];
let filteredEvents = [];
let selectedCommunityFeedDay = 'tonight';
let communityFeedFallbackNotice = '';
let tonightEventsCache = [];
let thisWeekEventsCache = [];
function syncEventGlobals(){
  try{
    window.allEvents = Array.isArray(allEvents) ? allEvents : [];
    window.feedEvents = Array.isArray(feedEvents) ? feedEvents : [];
    window.filteredEvents = Array.isArray(filteredEvents) ? filteredEvents : [];
    window.tonightEventsCache = Array.isArray(tonightEventsCache) ? tonightEventsCache : [];
    window.thisWeekEventsCache = Array.isArray(thisWeekEventsCache) ? thisWeekEventsCache : [];
  }catch(err){
    console.warn('Event global sync skipped', err);
  }
}
function adoptWindowEventGlobals(){
  try{
    if ((!Array.isArray(allEvents) || !allEvents.length) && Array.isArray(window.allEvents) && window.allEvents.length) allEvents = window.allEvents;
    if ((!Array.isArray(feedEvents) || !feedEvents.length) && Array.isArray(window.feedEvents) && window.feedEvents.length) feedEvents = window.feedEvents;
    if ((!Array.isArray(filteredEvents) || !filteredEvents.length) && Array.isArray(window.filteredEvents) && window.filteredEvents.length) filteredEvents = window.filteredEvents;
    if ((!Array.isArray(tonightEventsCache) || !tonightEventsCache.length) && Array.isArray(window.tonightEventsCache) && window.tonightEventsCache.length) tonightEventsCache = window.tonightEventsCache;
    if ((!Array.isArray(thisWeekEventsCache) || !thisWeekEventsCache.length) && Array.isArray(window.thisWeekEventsCache) && window.thisWeekEventsCache.length) thisWeekEventsCache = window.thisWeekEventsCache;
  }catch(err){
    console.warn('Event global adoption skipped', err);
  }
}
let countsByEvent = {};
let profilesById = {};
let currentProfile = null;
let userRsvpEventIds = new Set();
let savedEventIds = new Set();
let rsvpRealtimeChannel = null;
let friendRealtimeChannel = null;
let rsvpCountsPollingTimer = null;
let rsvpCountsRefreshInFlight = false;
let friendRequestsCache = [];
let acceptedFriendshipsCache = [];
let friendCountsByProfile = {};
let friendBackendLastError = "";
let durableNotifications = [];
let notificationRealtimeChannel = null;
let durableNotificationsLoadPromise = null;
syncEventGlobals();
let localActions = {};
let localComments = {};
let localNotifications = [];
let friendActivityLog = [];
let orgEventNotifications = [];
let orgEventNotificationsLoadedProfileId = '';
let orgEventNotificationsLoadPromise = null;
let orgNewEventDetectionInFlight = false;
let currentModalEventId = null;
let inviteProcessing = false;

function safeDateValue(value){
  if (!value) return null;
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) return d;
  const retry = new Date(String(value).replace(" ", "T"));
  if (!Number.isNaN(retry.getTime())) return retry;
  return null;
}

function safeTimeMs(value, fallback){
  const d = safeDateValue(value);
  return d ? d.getTime() : fallback;
}

function firstPresentValue(obj, keys){
  for (const key of keys){
    if (obj && obj[key] !== undefined && obj[key] !== null && String(obj[key]).trim() !== '') return obj[key];
  }
  return '';
}

function normalizeSupabaseEventRow(row){
  if (!row || typeof row !== 'object') return null;
  const start = firstPresentValue(row, ['start_time','starts_at','start','start_at','startDate','start_date','date_time','datetime','event_start','google_start_time']);
  const end = firstPresentValue(row, ['end_time','ends_at','end','end_at','endDate','end_date','event_end','google_end_time']);
  const title = firstPresentValue(row, ['title','summary','name','event_name','calendar_title']);
  const location = firstPresentValue(row, ['location','venue','address','place','formatted_location']);
  const organization = firstPresentValue(row, ['organization','org','organizer','calendar_name','calendarName','source','host']);
  const url = firstPresentValue(row, ['public_event_url','event_url','google_event_url','google_calendar_url','source_url','url','rsvp_link','html_link','htmlLink']);
  const rsvp = firstPresentValue(row, ['registration_url','registration_link','rsvp_link','rsvp_url','ticket_url','ticket_link','checkout_url']);
  const id = firstPresentValue(row, ['id','event_id','google_event_id','uid']) || `${title}_${start}_${location}`;
  if (!title && !start) return null;
  return {
    ...row,
    id,
    title: title || 'Untitled event',
    description: firstPresentValue(row, ['description','details','body','notes']) || '',
    start_time: start || row.start_time || '',
    end_time: end || row.end_time || '',
    location: location || '',
    image_url: firstPresentValue(row, ['image_url','image','photo_url','thumbnail_url','flyer_url']) || row.image_url || '',
    rsvp_link: rsvp || '',
    category: firstPresentValue(row, ['category','event_type','type','tag']) || row.category || '',
    region: firstPresentValue(row, ['region','area','neighborhood','hood']) || row.region || '',
    organization: organization || 'Community',
    public_event_url: url || '',
    event_url: firstPresentValue(row, ['event_url','public_event_url','source_url','url']) || url || '',
    google_event_url: firstPresentValue(row, ['google_event_url','google_calendar_url','html_link','htmlLink']) || '',
    source_url: firstPresentValue(row, ['source_url','url','public_event_url','event_url']) || url || ''
  };
}

function normalizeSupabaseEventRows(rows){
  return dedupeEvents((Array.isArray(rows) ? rows : []).map(normalizeSupabaseEventRow).filter(Boolean));
}



async function lajtSupabaseProbe(){
  const diagnostics = [];
  const rows = await Promise.all([
    restSelectDebug('events', { columns:'*', limit:5 }, diagnostics),
    restSelectDebug('current_events_feed', { columns:'*', limit:5 }, diagnostics),
    restSelectDebug('tonight_events_feed', { columns:'*', limit:5 }, diagnostics),
    restSelectDebug('this_week_events_feed', { columns:'*', limit:5 }, diagnostics)
  ]);
  const normalized = upcomingOnly(rows.flat().map(normalizeSupabaseEventRow).filter(Boolean));
  console.table(diagnostics);
  console.log('LAJT Supabase probe upcoming rows:', normalized.length, normalized.slice(0,5));
  return { diagnostics, upcoming: normalized };
}
window.lajtSupabaseProbe = lajtSupabaseProbe;

async function fetchJsonSafe(path, fallback){
  try{
    return await fetchJson(path);
  }catch(err){
    console.error("Non-blocking fetch failed:", path, err);
    return fallback;
  }
}

async function restSelectDebug(source, options = {}, diagnostics = []){
  const {
    columns = '*',
    limit = 200,
    orderBy,
    ascending = true,
    gte,
    lte,
    lt,
    eq,
    notNull,
    ilike
  } = options;
  try{
    const url = new URL(`${SUPABASE_URL}/rest/v1/${source}`);
    url.searchParams.set('select', columns || '*');
    if (orderBy) url.searchParams.set('order', `${orderBy}.${ascending ? 'asc' : 'desc'}`);
    if (limit) url.searchParams.set('limit', String(limit));
    const addFilter = (kind, obj) => {
      if (obj?.column && obj.value != null) url.searchParams.append(obj.column, `${kind}.${obj.value}`);
    };
    addFilter('gte', gte); addFilter('lte', lte); addFilter('lt', lt);
    if (eq?.column && eq.value != null) url.searchParams.append(eq.column, `eq.${eq.value}`);
    if (notNull) url.searchParams.append(notNull, 'not.is.null');
    if (ilike?.column && ilike.value != null) url.searchParams.append(ilike.column, `ilike.${ilike.value}`);
    const resp = await fetch(url.toString(), { headers: { apikey: SUPABASE_KEY, Accept: 'application/json' }});
    let data = [];
    try { data = await resp.json(); } catch(_) { data = []; }
    const rows = Array.isArray(data) ? data : [];
    diagnostics.push({ path: source, ok: resp.ok, status: resp.status, count: rows.length, body: resp.ok ? '' : JSON.stringify(data).slice(0,180) });
    return rows;
  }catch(err){
    diagnostics.push({ path: source, ok: false, status: 'REST_ERR', count: 0, body: String(err).slice(0,180) });
    return [];
  }
}

function formatDate(dateString){
  if(!dateString) return "Date TBA";
  const d = safeDateValue(dateString);
  if (!d) return "Date TBA";
  return d.toLocaleString("en-US", {timeZone:"America/Los_Angeles",weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
}
function escapeHtml(str){
   
  const text = String(str || "");
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '/': '&#x2F;',
    '`': '&#x60;',
    '=': '&#x3D;'
  };
  return text.replace(/[&<>"'`=\/]/g, s => map[s]);
}

function showToast(text){
  const el = document.getElementById("toast");
  el.textContent = text;
  el.style.display = "block";
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.style.display = "none", 2400);
}


function normalizeClientPhone(phone){
  const cleaned = String(phone || '').trim().replace(/[\s().-]/g, '');
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) return cleaned;
  if (/^1\d{10}$/.test(cleaned)) return `+${cleaned}`;
  if (/^\d{10}$/.test(cleaned)) return `+1${cleaned}`;
  return '';
}
function setSmsStatus(message, type){
  const el = document.getElementById('smsStatus');
  if (!el) return;
  el.textContent = message || '';
  el.className = `sms-status ${type || ''}`.trim();
}

function closeSmsModal(){
  const backdrop = document.getElementById('smsModalBackdrop');
  if (backdrop){ backdrop.classList.remove('open'); backdrop.setAttribute('aria-hidden', 'true'); }
}
async function postSmsDemo(path, payload){
  const resp = await fetch(path, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify(payload) });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data.ok === false) throw new Error(data.error || 'SMS demo request failed');
  return data;
}
async function sendSmsReminder(){
  const event = window._smsSelectedEvent;
  const phone = normalizeClientPhone(document.getElementById('smsUserPhone')?.value || '');
  if (!phone) return setSmsStatus('Enter a valid phone number.', 'error');
  if (!event) return setSmsStatus('Choose an event first.', 'error');
  setSmsStatus('Sending reminder…', '');
  try{ await postSmsDemo('/api/twilio/send-reminder', { phone, event }); setSmsStatus('Reminder text sent.', 'success'); }
  catch(err){ setSmsStatus(err.message || 'SMS demo not configured.', 'error'); }
}
async function sendSmsInvite(){
  const event = window._smsSelectedEvent;
  const friendPhone = normalizeClientPhone(document.getElementById('smsFriendPhone')?.value || '');
  if (!friendPhone) return setSmsStatus('Enter a valid friend phone number.', 'error');
  if (!event) return setSmsStatus('Choose an event first.', 'error');
  setSmsStatus('Sending invite…', '');
  try{ await postSmsDemo('/api/twilio/invite-friend', { friendPhone, event, inviterName: currentProfile?.name || 'A friend' }); setSmsStatus('Friend invite sent.', 'success'); }
  catch(err){ setSmsStatus(err.message || 'SMS demo not configured.', 'error'); }
}


function getInitials(name){
  return (name || "LA").split(" ").map(x => x[0]).join("").slice(0,2).toUpperCase();
}
function saveLocalProfile(profile){
  if (!isSupabaseUuid(profile?.id) || !profile?.synced) return;
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  currentProfile = profile;
}
function loadLocalProfile(){
  try{
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    currentProfile = raw ? JSON.parse(raw) : null;
    if (!isSupabaseUuid(currentProfile?.id) || !currentProfile?.synced) { currentProfile = null; localStorage.removeItem(PROFILE_STORAGE_KEY); }
  }catch(e){ currentProfile = null; }
}
function isLajtMockUser(profileOrId){
  const profile = (profileOrId && typeof profileOrId === "object") ? profileOrId : { id: profileOrId };
  const id = String(profile?.id || profile?.profile_id || "");
  return profile?.is_mock === true
    || profile?.mock === true
    || profile?.demo === true
    || /^(mock_|demo_|hub_)/i.test(id);
}
function profileDisplayName(profile){
  const base = profile?.display_name || profile?.full_name || profile?.name || profile?.email?.split('@')[0] || "Community member";
  return isLajtMockUser(profile) && !/\bMOCK USER\b/i.test(String(base)) ? `${base} · MOCK USER` : base;
}
function profileAvatarUrl(profile){
  return profile?.avatar_url || profile?.photo_url || profile?.picture || "";
}
function profileNeighborhood(profile){
  return profile?.neighborhood || profile?.region || profile?.city || "Los Angeles";
}
function profileValue(value){
  return value !== undefined && value !== null && String(value).trim() !== "" ? value : null;
}
function missingProfileColumn(error){
  const text = `${error?.message || ""} ${error?.details || ""} ${error?.hint || ""}`;
  const patterns = [
    /Could not find the ['"]([^'"]+)['"] column/i,
    /column (?:profiles\.)?["']?([a-zA-Z0-9_]+)["']? does not exist/i,
    /schema cache[^\n]*?["']([a-zA-Z0-9_]+)["']/i
  ];
  for (const pattern of patterns){ const match = text.match(pattern); if (match) return match[1]; }
  return "";
}
async function persistAuthenticatedProfile(profile){
  const client = await ensureSupabaseClient();
  if (!client?.from || !client?.auth) throw new Error("Authenticated Supabase client unavailable");
  const { data:sessionData, error:sessionError } = await client.auth.getSession();
  if (sessionError || !sessionData?.session?.user) throw sessionError || new Error("No authenticated Profile session");
  const userId = String(sessionData.session.user.id || "");
  if (!userId || String(profile?.id || "") !== userId) throw new Error("Profile does not match authenticated user");
  const optional = new Set(["city","shul","zip_code","org_subscriptions","updated_at"]);
  const payload = {
    id:userId,
    name:profile?.name || null,
    neighborhood:profile?.neighborhood || null,
    city:profile?.city || null,
    shul:profile?.shul || null,
    zip_code:profile?.zip_code || null,
    photo_url:profile?.photo_url || null,
    bio:profile?.bio || null,
    org_subscriptions:Array.isArray(profile?.org_subscriptions) ? profile.org_subscriptions : [],
    updated_at:new Date().toISOString()
  };
  while (true){
    const { data, error } = await client.from("profiles").upsert(payload, { onConflict:"id" }).select("*").limit(1);
    if (!error) { const row = Array.isArray(data) ? data[0] : data; if (!row || row.id !== userId) throw new Error("Profile write not confirmed"); return row; }
    const column = missingProfileColumn(error);
    if (!column || !optional.has(column) || !(column in payload)) throw error;
    delete payload[column];
  }
}
async function ensureCurrentProfile(){
  try{
    const client = await ensureSupabaseClient();
    if (!client?.auth) return currentProfile || null;
    const { data:sessionData } = await client.auth.getSession();
    const user = sessionData?.session?.user || null;
    if (!user) return currentProfile || null;
    return await upsertProfileFromGoogleUser(user);
  }catch(err){
    console.warn("Authenticated Profile sync failure", err);
    
    return currentProfile || null;
  }
}
function getOnboardingProfile(){
  try{
    const raw = localStorage.getItem(ONBOARDING_PROFILE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(err){ return null; }
}

function getUserZip(){
  return String(currentProfile?.zip_code || currentProfile?.zip || getOnboardingProfile()?.zip || "").trim();
}
function inferNeighborhoodFromZip(zip){
  const key = String(zip || "").trim();
  const known = {
    "90024":"Westwood", "90025":"West LA", "90034":"Palms", "90035":"Pico-Robertson",
    "90036":"Fairfax", "90046":"Hollywood Hills", "90048":"Beverly Grove", "90049":"Brentwood",
    "90064":"Westside", "90066":"Mar Vista", "90067":"Century City", "90069":"West Hollywood",
    "90210":"Beverly Hills", "90211":"Beverly Hills", "90212":"Beverly Hills", "90230":"Culver City",
    "90232":"Culver City", "90272":"Pacific Palisades", "90401":"Santa Monica", "90402":"Santa Monica",
    "90403":"Santa Monica", "90404":"Santa Monica", "90405":"Santa Monica", "91604":"Studio City"
  };
  return known[key] || `Near ${key}`;
}



function maybeShowOnboardingModal(){
   
  return;}
function setBigAvatar(photoUrl, name){
  const big = document.getElementById("bigAvatar");
  if (photoUrl){
    big.innerHTML = `<img src="${escapeHtml(photoUrl)}" alt="">`;
  }else{
    big.textContent = getInitials(name);
  }
}

function loadLocalActions(){
  try{ localActions = JSON.parse(localStorage.getItem(ACTIONS_STORAGE_KEY) || "{}") || {}; }catch(e){ localActions = {}; }
}
function saveLocalActions(){
  localStorage.setItem(ACTIONS_STORAGE_KEY, JSON.stringify(localActions));
}
function loadLocalComments(){
  try{ localComments = JSON.parse(localStorage.getItem(COMMENTS_STORAGE_KEY) || "{}") || {}; }catch(e){ localComments = {}; }
}


function loadLocalNotifications(){
  try{ localNotifications = JSON.parse(localStorage.getItem(NOTIFICATIONS_STORAGE_KEY) || "[]") || []; }catch(e){ localNotifications = []; }
}
function saveLocalNotifications(){
  localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(localNotifications));
}
function loadFriendActivityLog(){
  try{ friendActivityLog = JSON.parse(localStorage.getItem(FRIEND_ACTIVITY_STORAGE_KEY) || "[]") || []; }catch(e){ friendActivityLog = []; }
}
function saveFriendActivityLog(){
  localStorage.setItem(FRIEND_ACTIVITY_STORAGE_KEY, JSON.stringify(friendActivityLog || []));
}
function pushFriendActivity(item){
  if (!item || !item.body) return;
  const row = {
    id: item.id || `fa_${Date.now()}_${Math.random().toString(36).slice(2,8)}`,
    type: item.type || "friend_update",
    body: String(item.body),
    event_id: item.event_id || null,
    created_at: item.created_at || new Date().toISOString()
  };
  if ((friendActivityLog || []).some(existing => String(existing.id || "") === String(row.id || ""))) return;
  friendActivityLog = [row].concat(friendActivityLog || []).slice(0, 40);
  saveFriendActivityLog();
}
function pushNotificationCard(notification){
  if (!notification) return;
  const existingIndex = (localNotifications || []).findIndex(item => {
    if (notification.id && String(item?.id || '') === String(notification.id)) return true;
    return notification.type === 'org_new_event'
      && item?.type === 'org_new_event'
      && String(item?.event_id || '') === String(notification.event_id || '')
      && String(item?.data?.organization_name || '') === String(notification.data?.organization_name || '');
  });
  const id = notification.id || (existingIndex >= 0 ? localNotifications[existingIndex].id : `note_${Date.now()}_${Math.random().toString(36).slice(2,8)}`);
  const next = { ...notification, id, created_at: notification.created_at || localNotifications?.[existingIndex]?.created_at || new Date().toISOString(), dismissed: false, read: notification?.read === true };
  localNotifications = existingIndex >= 0
    ? [next, ...(localNotifications || []).filter((_, index) => index !== existingIndex)].slice(0, 20)
    : [next, ...(localNotifications || [])].slice(0, 20);
  saveLocalNotifications();
}

function loadEventInvites(){
  try{ return JSON.parse(localStorage.getItem(EVENT_INVITES_STORAGE_KEY) || "[]") || []; }catch(_){ return []; }
}
function saveEventInvites(rows){
  try{ localStorage.setItem(EVENT_INVITES_STORAGE_KEY, JSON.stringify(Array.isArray(rows) ? rows : [])); }catch(_){}
}
function createEventInviteLink(eventId){
  const local=allEvents.find(e=>e.calendarOnly130&&String(e.id)===String(eventId));
  if(local)return getEventRegistrationLink(local);
  const u=new URL('https://lajewishtonight.com/');
  u.searchParams.set('event_invite','1');u.searchParams.set('event',String(eventId||''));return u.toString();
}

function processIncomingEventInvite(){
  const u=new URL(location.href);if(u.searchParams.get('event_invite')!=='1')return;
  const id=u.searchParams.get('event');if(!id||window.lajt7230OpenedShare===id)return;
  if((allEvents||[]).some(e=>String(e.id)===id)){window.lajt7230OpenedShare=id;openEventModal(id);}
}
function isSocialNetworkNotification(item){
  const type = String(item?.type || item?.entity_type || "").toLowerCase();
  const copy = `${item?.title || ""} ${item?.body || item?.message || ""}`.toLowerCase();
  return !!(
    item?.actor_profile_id || item?.friendId || item?.friend_id || item?.user_id || item?.profile_id_target
    || /friend|request|accept|connection|network|new_user|new user|joined|rsvp|going|invite|message|comment|like|follow|activity|whatsapp/.test(type)
    || /friend request|accepted|joined la jewish tonight|joined lajt|is going to|going to|invited you|sent you|new person joined|new member|message from/.test(copy)
  );
}
function automatedNotificationCountTodayByGroup(userId, social){
  const day = new Date().toISOString().slice(0,10);
  return (localNotifications || []).filter(n =>
    String(n?.userId || "") === String(userId || "")
    && !n?.manual
    && String(n?.createdAt || n?.created_at || "").slice(0,10) === day
    && isSocialNetworkNotification(n) === !!social
  ).length;
}

function notificationDedupeExists(dedupeKey){
  const key = String(dedupeKey || "");
  if (!key) return false;
  return (localNotifications || []).some(n => String(n?.dedupeKey || "") === key);
}

function maybeCreateNotification(payload){
  try{
    if (!payload?.message || !currentProfile?.id) return false;
    const dedupeKey = String(payload.dedupeKey || "");
    if (dedupeKey && notificationDedupeExists(dedupeKey)) return false;
    const candidate = { ...payload, body: payload.message, title: payload.title || "Notification" };
    const social = isSocialNetworkNotification(candidate);
    const bypass = !!payload.bypassCap;
    const dailyCap = social ? 10 : 2;
    if (!bypass && automatedNotificationCountTodayByGroup(currentProfile.id, social) >= dailyCap) return false;
    pushNotificationCard({
      id: payload.id || `note_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
      userId: currentProfile.id,
      type: payload.type || "nearby_event",
      event_id: payload.eventId || null,
      eventTitle: payload.eventTitle || "",
      friendId: payload.friendId || null,
      friendName: payload.friendName || "",
      user_id: payload.user_id || payload.userId || null,
      region: payload.region || "",
      eventTime: payload.eventTime || null,
      dedupeKey,
      priority: payload.priority || 10,
      message: payload.message,
      title: payload.title || "Notification",
      body: payload.message,
      read: false,
      manual: !!payload.manual,
      social_network_activity: social,
      createdAt: new Date().toISOString()
    });
    return true;
  }catch(err){ console.warn("Notification creation skipped safely", err); return false; }
}
function generateSmartNotifications(){
  if (!currentProfile?.id || !Array.isArray(allEvents) || !allEvents.length) return;
  const now = new Date();

  const recentSocialActivity = typeof buildRecentFriendActivity === "function" ? buildRecentFriendActivity(8) : (friendActivityLog || []).slice(0, 8);
  recentSocialActivity.forEach(activity => {
    if (!activity?.body) return;
    maybeCreateNotification({
      type: activity.type || "friend_activity",
      title: "Network activity",
      message: activity.body,
      eventId: activity.event_id || null,
      dedupeKey: `network_activity:${currentProfile.id}:${activity.id || activity.type || activity.body}`,
      bypassCap: true,
      priority: 1
    });
  });
  const today = now.toDateString();
  const region = currentProfile?.neighborhood || inferNeighborhoodFromZip(getUserZip()) || "Los Angeles";
  const myGoingIds = new Set(Object.entries(localActions || {}).filter(([_,v]) => v?.going).map(([k]) => String(k)));
  const mySavedIds = new Set(Object.entries(localActions || {}).filter(([_,v]) => v?.saved && !v?.going).map(([k]) => String(k)));
  const tonight = allEvents.filter(e => safeDateValue(e?.start_time)?.toDateString() === today).slice(0, 40);
  if (tonight.length){
    maybeCreateNotification({ type:"tonight_near_you", title:"Tonight near you", message:`Tonight near you: ${tonight[0]?.title || "Events"}${tonight.length > 1 ? ` and ${tonight.length-1} more events` : ""}.`, dedupeKey:`tonight_near_you:${currentProfile.id}:${now.toISOString().slice(0,10)}:${region}`, region, priority:3 });
    maybeCreateNotification({ type:"happening_tonight", title:"Happening tonight", message:`${tonight[0]?.title || "An event"} is tonight.`, eventId:tonight[0]?.id, eventTitle:tonight[0]?.title || "", dedupeKey:`happening_tonight:${currentProfile.id}:${String(tonight[0]?.id||'')}:${now.toISOString().slice(0,10)}`, priority:2 });
  }
  const tomorrowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const tomorrow = allEvents.filter(e => {
    const d = safeDateValue(e?.start_time); if (!d) return false;
    return d.toDateString() === tomorrowDate.toDateString();
  }).slice(0, 3);
  if (tomorrow.length){
    maybeCreateNotification({ type:"coming_tomorrow", title:"Coming up tomorrow", message:`${tomorrow[0]?.title || "An event"} is tomorrow.`, eventId:tomorrow[0]?.id, eventTitle:tomorrow[0]?.title || "", dedupeKey:`coming_tomorrow:${currentProfile.id}:${String(tomorrow[0]?.id||'')}:${now.toISOString().slice(0,10)}`, priority:3 });
  }
  const newUsers = Object.values(profilesById || {}).slice(0, 4);
  newUsers.forEach(u => {
    if (!u?.id || String(u.id) === String(currentProfile?.id || '')) return;
    maybeCreateNotification({ type:"new_user", title:"New person joined", message:`${profileDisplayName(u) || "Someone"} joined LA Jewish Tonight.`, user_id:u.id, userId:u.id, dedupeKey:`new_user:${currentProfile.id}:${u.id}`, bypassCap:true, priority:9 });
  });
  const day = now.getDay();
  if (day === 4 || day === 5){
    const week = `${now.getUTCFullYear()}-${Math.ceil((((now - new Date(Date.UTC(now.getUTCFullYear(),0,1))) / 86400000) + new Date(Date.UTC(now.getUTCFullYear(),0,1)).getUTCDay()+1)/7)}`;
    const weekend = allEvents.filter(e => { const d = safeDateValue(e?.start_time); if (!d) return false; const n = d.getDay(); return n >= 4 && n <= 0 ? false : n === 4 || n === 5 || n === 6 || n === 0; });
    if (weekend.length) maybeCreateNotification({ type:"weekend_preview", title:"Weekend preview", message:`Your Jewish LA weekend is filling up: ${weekend.length} events, including ${weekend[0]?.title || "new picks"}.`, dedupeKey:`weekend_preview:${currentProfile.id}:${week}`, region, priority:4 });
  }
  for (const e of allEvents.slice(0, 120)){
    const c = Number(countsByEvent?.[String(e.id)]?.rsvps || 0);
    const threshold = [50,20,10,5].find(t => c >= t);
    if (threshold) maybeCreateNotification({ type:"event_momentum", title:"Event momentum", message:`${e.title || "This event"} is getting popular: ${c} people are going.`, eventId:e.id, eventTitle:e.title, dedupeKey:`event_momentum:${e.id}:${threshold}`, priority:8 });
  }
  for (const eventId of mySavedIds){
    const e = allEvents.find(x => String(x.id) === String(eventId)); if (!e) continue;
    const ms = safeTimeMs(e.start_time, -1) - Date.now();
    if (ms > 0 && ms <= 24*3600*1000) maybeCreateNotification({ type:"saved_event_reminder", title:"Saved event reminder", message:`Reminder: your saved event ${e.title || "event"} is tomorrow.`, eventId:e.id, dedupeKey:`saved_event_reminder:${currentProfile.id}:${e.id}:24h`, bypassCap:true, priority:6 });
  }
  if (myGoingIds.size){
    for (const eventId of myGoingIds){
      const e = allEvents.find(x => String(x.id) === String(eventId)); if (!e) continue;
      const ms = safeTimeMs(e.start_time, -1) - Date.now();
      if (ms > 0 && ms <= 12*3600*1000) maybeCreateNotification({ type:"upcoming_event", title:"Upcoming event", message:`There’s still time to join ${e.title || "your event"} tonight.`, eventId:e.id, dedupeKey:`upcoming_event:${currentProfile.id}:${e.id}:same_day`, bypassCap:true, priority:2 });
    }
  }
}

function formatNotificationTime(value){
  const d = safeDateValue(value);
  if (!d) return "Just now";
  const diff = Date.now() - d.getTime();
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.max(1, Math.floor(diff / 60000))}m ago`;
  if (diff < 86400000) return `${Math.max(1, Math.floor(diff / 3600000))}h ago`;
  return d.toLocaleDateString([], { month:"short", day:"numeric" });
}
async function loadDurableNotifications(){
  if (!currentProfile?.id || !isSupabaseUuid(currentProfile.id)) {
    durableNotifications = [];
    return [];
  }
  if (durableNotificationsLoadPromise) return durableNotificationsLoadPromise;
  durableNotificationsLoadPromise = (async () => {
    try{
      const client = await ensureSupabaseClient();
      if (!client?.from) throw new Error("Supabase client unavailable");
      const { data, error } = await client
        .from("notifications")
        .select("id,profile_id,actor_profile_id,type,title,body,entity_type,entity_id,metadata,read_at,created_at")
        .eq("profile_id", currentProfile.id)
        .order("created_at", { ascending:false })
        .limit(40);
      if (error) throw error;
      durableNotifications = Array.isArray(data) ? data : [];
      return durableNotifications;
    }catch(err){
      console.warn("Durable notifications unavailable", err);
      durableNotifications = [];
      return [];
    }finally{
      durableNotificationsLoadPromise = null;
      refreshNotifDot();
    }
  })();
  return durableNotificationsLoadPromise;
}

async function refreshNotificationBellFromSupabase(){
  await loadDurableNotifications();
  refreshNotifDot();
  return durableNotifications;
}

function subscribeToNotifications(){
  if (!currentProfile?.id || !isSupabaseUuid(currentProfile.id) || !window.supabase?.createClient || !supabase) return;
  try{
    if (notificationRealtimeChannel) {
      try{ supabase.removeChannel(notificationRealtimeChannel); }catch(_){ }
      notificationRealtimeChannel = null;
    }
    notificationRealtimeChannel = supabase
      .channel(`public:notifications:${currentProfile.id}`)
      .on('postgres_changes', { event:'*', schema:'public', table:'notifications', filter:`profile_id=eq.${currentProfile.id}` }, async () => {
        await refreshNotificationBellFromSupabase();
        try{ renderNotificationPanel?.(); }catch(_){ }
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          console.warn('Notification realtime unavailable; durable notifications will refresh on load/action.', status);
          notificationRealtimeChannel = null;
        }
      });
  }catch(err){
    console.warn('Notification realtime setup failed', err);
    notificationRealtimeChannel = null;
  }
}

async function markNotificationsRead(notificationIds = []){
  const ids = (Array.isArray(notificationIds) ? notificationIds : [notificationIds]).map(String).filter(Boolean);
  if (!ids.length || !currentProfile?.id || !isSupabaseUuid(currentProfile.id)) return false;
  const readAt = new Date().toISOString();
  durableNotifications = (durableNotifications || []).map(item => ids.includes(String(item.id || '')) ? { ...item, read_at: item.read_at || readAt } : item);
  orgEventNotifications = (orgEventNotifications || []).map(item => ids.includes(String(item.id || '')) ? { ...item, read_at: item.read_at || readAt } : item);
  refreshNotifDot();
  try{
    const client = await ensureSupabaseClient();
    if (!client?.from) throw new Error("Supabase client unavailable");
    const { error } = await client
      .from("notifications")
      .update({ read_at: readAt })
      .eq("profile_id", currentProfile.id)
      .in("id", ids);
    if (error) throw error;
    await loadDurableNotifications();
  }catch(err){
    console.warn("Could not mark durable notifications read", err);
  }
  refreshNotifDot();
  return true;
}

function getUnreadNotificationCount(profileId){
  const activeProfileId = String(profileId || currentProfile?.id || "");
  const orgCount = (orgEventNotifications || []).filter(item => String(item.profile_id || activeProfileId || "") === activeProfileId && !item.read_at).length;
  const durableCount = (durableNotifications || []).filter(item => String(item.profile_id || activeProfileId || "") === activeProfileId && !item.read_at && item.type !== "org_new_event").length;
  const localUnread = (localNotifications || []).filter(item => !item.dismissed && item?.read !== true && !(durableCount && item?.type === "friend_request")).length;
  return orgCount + durableCount + localUnread;
}
async function getOrgEventNotifications(profileId){
  if (!profileId) return [];
  if (!isSupabaseUuid(profileId)) return [];
  if (orgEventNotificationsLoadedProfileId === String(profileId) && !orgEventNotificationsLoadPromise) return orgEventNotifications;
  if (orgEventNotificationsLoadPromise) return orgEventNotificationsLoadPromise;
  orgEventNotificationsLoadPromise = (async () => {
    try{
      const client = await ensureSupabaseClient();
      if (!client?.from) throw new Error("Supabase client unavailable");
      const { data, error } = await client
        .from("notifications")
        .select("id,profile_id,type,organization_id,event_id,title,body,data,read_at,created_at,organizations(name)")
        .eq("profile_id", profileId)
        .eq("type", "org_new_event")
        .order("created_at", { ascending:false })
        .limit(20);
      if (error) throw error;
      orgEventNotifications = Array.isArray(data) ? data : [];
      orgEventNotificationsLoadedProfileId = String(profileId);
      return orgEventNotifications;
    }catch(err){
      console.warn("Org event notifications unavailable", err);
      orgEventNotifications = [];
      return [];
    }finally{
      orgEventNotificationsLoadPromise = null;
      refreshNotifDot();
    }
  })();
  return orgEventNotificationsLoadPromise;
}
async function markNotificationRead(notificationId){
  const id = String(notificationId || "");
  if (!id) return false;
  const readAt = new Date().toISOString();
  orgEventNotifications = (orgEventNotifications || []).map(item => String(item.id) === id ? { ...item, read_at: item.read_at || readAt } : item);
  durableNotifications = (durableNotifications || []).map(item => String(item.id) === id ? { ...item, read_at: item.read_at || readAt } : item);
  refreshNotifDot();
  if (!isSupabaseUuid(currentProfile?.id)) return true;
  try{
    const client = await ensureSupabaseClient();
    if (!client?.from) throw new Error("Supabase client unavailable");
    const { error } = await client.from("notifications").update({ read_at: readAt }).eq("id", id).eq("profile_id", currentProfile?.id || "");
    if (error) throw error;
  }catch(err){
    console.warn("Could not mark notification read", err);
  }
  return true;
}
function markAllOrgNotificationsRead(){
  const unread = (orgEventNotifications || []).filter(item => !item.read_at).map(item => String(item.id || "")).filter(Boolean);
  Promise.all(unread.map(markNotificationRead)).then(() => { refreshNotifDot(); });
  return false;
}

function openNotificationEventDetails(eventRef){
  const resolved = resolveNotificationEventTarget(eventRef);
  const id = String(resolved?.id || "");
  if (resolved?.event && id){
    openEventModal(id);
    return false;
  }
  if (id){
    openNotificationFallbackEventModal(resolved?.item || eventRef, id);
    return false;
  }
  showToast("Event details are not loaded yet");
  showFeedView?.();
  return false;
}


function renderNotificationPanel(){
}
function readSeenOrgEventCache(){
  try{
    const parsed = JSON.parse(localStorage.getItem(ORG_SEEN_EVENTS_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  }catch(err){ return {}; }
}
function saveSeenOrgEventCache(cache){
  try{ localStorage.setItem(ORG_SEEN_EVENTS_STORAGE_KEY, JSON.stringify(cache || {})); }catch(err){}
}
function scheduleOrgNewEventDetection(){
  setTimeout(() => { detectOrgNewEventNotifications().catch(err => console.warn("Org new-event detection failed", err)); }, 0);
}
async function createOrgNewEventNotification(org, event){
  const eventId = String(event?.id || "");
  if (!eventId) return;
  const eventTitle = getOrganizationEventDisplayTitle(event);
  const eventStart = event?.start_time || event?.date || null;
  try{
    const client = await ensureSupabaseClient();
    if (!client?.rpc) throw new Error("Supabase RPC unavailable");
    const { error } = await client.rpc("create_org_event_notifications", {
      p_org_name: org.name,
      p_event_id: eventId,
      p_event_title: eventTitle,
      p_event_start: eventStart ? String(eventStart) : null
    });
    if (error) throw error;
    orgEventNotificationsLoadedProfileId = "";
    if (currentProfile?.id) await getOrgEventNotifications(currentProfile.id);
  }catch(err){
    console.warn("Org notification RPC unavailable; using local notification fallback", err);
    pushNotificationCard({
      type: "org_new_event",
      title: `New event from ${org.name || "Organization"}`,
      body: eventTitle,
      event_id: eventId,
      data: { event_title: eventTitle, event_start: eventStart, organization_name: org.name || "Organization" }
    });
  }
  renderNotificationPanel();
  refreshNotifDot();
}
async function detectOrgNewEventNotifications(){
  const organizationPreferences = typeof window.getOrganizationNotificationPreferences === "function"
    ? window.getOrganizationNotificationPreferences()
    : { newEvents:true, eventReminders:false };
  if (organizationPreferences.newEvents === false) return;
  if (orgNewEventDetectionInFlight || !currentProfile?.id || !allEvents?.length) return;
  orgNewEventDetectionInFlight = true;
  try{
    await loadFollowedOrganizations();
    const followedIds = new Set(getFollowedOrgIds());
    if (!followedIds.size) return;
    const orgs = buildOrganizationsFromEvents(allEvents).filter(org => followedIds.has(String(org.id)));
    if (!orgs.length) return;
    const cache = readSeenOrgEventCache();
    const profileKey = String(currentProfile.id);
    if (!cache[profileKey]) cache[profileKey] = {};
    for (const org of orgs){
      const orgKey = String(org.id);
      const eventIds = (org.events || org.upcomingEvents || []).map(event => String(event?.id || "")).filter(Boolean);
      if (!cache[profileKey][orgKey]){
        cache[profileKey][orgKey] = eventIds;
        continue;
      }
      const seen = new Set(cache[profileKey][orgKey] || []);
      for (const event of (org.events || org.upcomingEvents || [])){
        const eventId = String(event?.id || "");
        if (!eventId || seen.has(eventId)) continue;
        try{ await createOrgNewEventNotification(org, event); }catch(err){ console.warn("Could not create org new-event notification", err); }
        seen.add(eventId);
      }
      cache[profileKey][orgKey] = Array.from(seen).slice(-500);
    }
    saveSeenOrgEventCache(cache);
  }finally{
    orgNewEventDetectionInFlight = false;
  }
}
function persistPendingInviteData(data){
  try{
    localStorage.setItem(PENDING_INVITE_STORAGE_KEY, JSON.stringify(data || {}));
  }catch(e){}
}
function readPendingInviteData(){
  try{
    return JSON.parse(localStorage.getItem(PENDING_INVITE_STORAGE_KEY) || "null");
  }catch(e){
    return null;
  }
}
function clearPendingInviteData(){
  try{ localStorage.removeItem(PENDING_INVITE_STORAGE_KEY); }catch(e){}
}
function readPendingWhatsappInvites(){
  try{
    const rows = JSON.parse(localStorage.getItem(PENDING_WHATSAPP_INVITES_KEY) || "[]");
    return Array.isArray(rows) ? rows : [];
  }catch(e){ return []; }
}
function savePendingWhatsappInvites(rows){
  try{ localStorage.setItem(PENDING_WHATSAPP_INVITES_KEY, JSON.stringify(Array.isArray(rows) ? rows : [])); }catch(e){}
}

function upsertPendingWhatsappInvite(row){
  if (!row?.invite_code || !currentProfile?.id) return null;
  const me = String(currentProfile.id);
  const code = String(row.invite_code || "");
  const now = new Date().toISOString();
  const existingRows = readPendingWhatsappInvites();
  const existing = existingRows.find(item => String(item?.profile_id || "") === me && String(item?.invite_code || "") === code) || {};
  const nextRow = {
    ...existing,
    profile_id: me,
    invite_code: code,
    invitee_name: String(row.invitee_name || existing.invitee_name || "").trim(),
    source: "whatsapp",
    status: String(row.status || existing.status || "invite_sent"),
    request_id: row.request_id || existing.request_id || null,
    joined_profile_id: row.joined_profile_id || existing.joined_profile_id || null,
    created_at: existing.created_at || row.created_at || now,
    updated_at: now,
    joined_at: row.joined_at || existing.joined_at || null,
    accepted_at: row.accepted_at || existing.accepted_at || null
  };
  const next = existingRows.filter(item => String(item?.profile_id || "") !== me || String(item?.invite_code || "") !== code);
  next.unshift(nextRow);
  savePendingWhatsappInvites(next.slice(0, 80));
  return nextRow;
}


function getWhatsappInvitesForCurrentProfile(){
  if (!currentProfile?.id) return [];
  const me = String(currentProfile.id);
  return readPendingWhatsappInvites()
    .filter(item => String(item?.profile_id || "") === me)
    .sort((a,b) => safeTimeMs(b?.updated_at || b?.created_at, 0) - safeTimeMs(a?.updated_at || a?.created_at, 0));
}
function friendRequestSource(req){
  const raw = String(req?.source || req?.request_source || req?.invite_source || req?.metadata?.source || "").toLowerCase();
  if (raw === "whatsapp" || raw === "wa" || friendRequestInviteCode(req)) return "whatsapp";
  return "in_app";
}
function friendRequestInviteCode(req){
  return String(req?.invite_code || req?.metadata?.invite_code || req?.data?.invite_code || "");
}
function isWhatsappFriendRequest(req){
  return friendRequestSource(req) === "whatsapp";
}
function whatsappInviteStatusLabel(invite){
  const status = String(invite?.status || "invite_sent");
  if (status === "connected") return "Connected";
  if (status === "request_pending") return "Request pending";
  if (status === "joined") return "Joined LAJT";
  return "Invite sent";
}
function whatsappInvitePerson(invite){
  const pid = String(invite?.joined_profile_id || "");
  return pid ? (profilesById[pid] || {}) : {};
}

function reconcileWhatsappInviteTracking(requestRows){
  if (!currentProfile?.id) return;
  const me = String(currentProfile.id);
  const rows = Array.isArray(requestRows) ? requestRows : (friendRequestsCache || []);
  const invites = readPendingWhatsappInvites();
  const alreadyLinkedRequestIds = new Set(invites.map(item => String(item?.request_id || "")).filter(Boolean));
  let changed = false;
  const updated = invites.map(invite => {
    if (String(invite?.profile_id || "") !== me) return invite;
    const code = String(invite?.invite_code || "");
    if (!code) return invite;
    let req = rows.find(row => friendRequestInviteCode(row) === code && (requestFromProfileId(row) === me || requestToProfileId(row) === me));
    if (!req && invite?.request_id) req = rows.find(row => String(row?.id || "") === String(invite.request_id));
    if (!req) return invite;

    req.source = "whatsapp";
    if (!req.invite_code) req.invite_code = code;
    alreadyLinkedRequestIds.add(String(req.id || ""));

    const otherId = requestFromProfileId(req) === me ? requestToProfileId(req) : requestFromProfileId(req);
    const accepted = String(req?.status || "") === "accepted";
    const nextStatus = accepted ? "connected" : "request_pending";
    if (String(invite.status || "") === nextStatus && String(invite.request_id || "") === String(req.id || "")) return invite;
    changed = true;
    if (accepted && String(invite.status || "") !== "connected") {
      const other = profilesById[String(otherId)] || {};
      pushNotificationCard({
        id: `whatsapp_connected_${req.id || code}`,
        type: "whatsapp_invite_accepted",
        dedupeKey: `whatsapp_invite:${me}:${req.id || code}:accepted`,
        title: "WhatsApp invite connected",
        body: `${profileDisplayName(other) || "Your friend"} joined LA Jewish Tonight and you’re now connected.`
      });
    }
    return {
      ...invite,
      source: "whatsapp",
      status: nextStatus,
      request_id: req.id || invite.request_id || null,
      joined_profile_id: otherId || invite.joined_profile_id || null,
      joined_at: invite.joined_at || req.created_at || new Date().toISOString(),
      accepted_at: accepted ? (req.updated_at || new Date().toISOString()) : (invite.accepted_at || null),
      updated_at: new Date().toISOString()
    };
  });
  if (changed) savePendingWhatsappInvites(updated);
}
async function resolveInviteToProfileId(inviteCode){
  if (!inviteCode) return null;
  const fallbackMatch = String(inviteCode).match(/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-/i);
  const fallbackProfileId = fallbackMatch?.[1] || null;
  const client = await ensureSupabaseClient().catch(() => null);
  try{
    if (client?.rpc){
      const { data, error } = await client.rpc("resolve_invite_link", { p_invite_code: inviteCode });
      if (!error){
        const resolvedProfileId = data?.inviter_profile_id || data?.profile_id || data?.[0]?.inviter_profile_id || data?.[0]?.profile_id || null;
        if (resolvedProfileId) return resolvedProfileId;
      }
    }
  }catch(err){
    console.warn("resolve_invite_link via sdk failed", err);
  }
  try{
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/resolve_invite_link`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ p_invite_code: inviteCode })
    });
    if (!resp.ok) return fallbackProfileId;
    const data = await resp.json().catch(() => null);
    return data?.inviter_profile_id || data?.profile_id || data?.[0]?.inviter_profile_id || data?.[0]?.profile_id || fallbackProfileId;
  }catch(err){
    console.warn("resolve_invite_link via REST failed", err);
    return fallbackProfileId;
  }
}
async function processPendingInviteFlow(){
  if (inviteProcessing) return;
  if (!currentProfile?.id) return;
  const url = new URL(window.location.href);
  const addFriend = url.searchParams.get("add_friend");
  const invite = url.searchParams.get("invite");
  const ref = url.searchParams.get("ref");
  const stored = readPendingInviteData();
  const targetFromStored = stored?.target_profile_id || null;
  const inviteFromStored = stored?.invite_code || null;
  const inviteCode = invite || inviteFromStored || null;
  const targetProfileId = targetFromStored || (inviteCode ? await resolveInviteToProfileId(inviteCode) : null) || ref || null;

  if (!addFriend && !stored) return;
  if (!targetProfileId || String(targetProfileId) === String(currentProfile.id)){
    clearPendingInviteData();
    return;
  }

  inviteProcessing = true;
  persistPendingInviteData({ target_profile_id: targetProfileId, invite_code: inviteCode });
  try{
    const ok = await sendFriendRequestToProfile(targetProfileId, { source:"whatsapp", inviteCode });
    if (ok){
      pushNotificationCard({
        type: "request_sent",
        title: "Friend request sent",
        body: "Your friend invite was sent successfully."
      });
      clearPendingInviteData();
      url.searchParams.delete("add_friend");
      url.searchParams.delete("invite");
      url.searchParams.delete("ref");
      window.history.replaceState({}, "", url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : ""));
    }
  }finally{
    inviteProcessing = false;
  }
}


function reconcileFriendNotifications(previousRequests, nextRequests){
  reconcileWhatsappInviteTracking(nextRequests);
  const prevMap = new Map((previousRequests || []).map(r => [String(r.id), r]));
  (nextRequests || []).forEach(req => {
    const id = String(req.id || "");
    const prev = prevMap.get(id);
    const me = String(currentProfile?.id || "");
    if (!me) return;
    const viaWhatsapp = isWhatsappFriendRequest(req);
    if (requestFromProfileId(req) === me && String(req.status || "") === "accepted" && String(prev?.status || "") !== "accepted"){
      const receiver = profilesById[requestToProfileId(req)] || {};
      const receiverName = profileDisplayName(receiver) || "Someone";
      pushFriendActivity({
        id: `act_accept_${id}`,
        type: viaWhatsapp ? "whatsapp_invite_accepted" : "accepted",
        body: viaWhatsapp ? `${receiverName} connected with you from your WhatsApp invite.` : `${receiverName} accepted your friend request.`,
        created_at: new Date().toISOString()
      });
      pushNotificationCard({
        id: `accepted_${id}`,
        type: viaWhatsapp ? "whatsapp_invite_accepted" : "friend_request_accepted",
        dedupeKey: `friend_request:${me}:${id}:accepted`,
        title: viaWhatsapp ? "WhatsApp invite accepted" : "Friend request accepted",
        body: viaWhatsapp ? `${receiverName} joined through WhatsApp and you’re now connected.` : `${receiverName} accepted your friend request.`
      });
    }
    if (requestToProfileId(req) === me && String(req.status || "") === "pending" && (!prev || String(prev?.status || "") !== "pending")){
      const sender = profilesById[requestFromProfileId(req)] || {};
      const senderName = profileDisplayName(sender) || "Someone";
      pushNotificationCard({
        id: `incoming_${id}`,
        type: viaWhatsapp ? "whatsapp_invite_joined" : "friend_request_received",
        dedupeKey: `friend_request:${me}:${id}`,
        title: viaWhatsapp ? "Your WhatsApp invite was opened" : "New friend request",
        body: viaWhatsapp ? `${senderName} joined LA Jewish Tonight. Accept to connect.` : `${senderName} wants to add you as a friend.`
      });
    }
  });
}
function requireProfileOrGate(){
  if (!currentProfile){
    showGatePop();
    return false;
  }
  return true;
}



function eventActionState(eventId){
  return localActions[String(eventId)] || { going:false, liked:false, saved:false };
}
function localCommentList(eventId){
  return localComments[String(eventId)] || [];
}
async function loadUserRsvpsFromSupabase(){
  if (!currentProfile?.id){
    userRsvpEventIds = new Set();
    return [];
  }
  if (!isSupabaseUuid(currentProfile.id)) return [];
  const previousIds = new Set(Array.from(userRsvpEventIds || []).map(v => String(v)));
  try{
    const url = new URL(`${SUPABASE_URL}/rest/v1/rsvps`);
    url.searchParams.set("select", "event_id,profile_id");
    url.searchParams.append("profile_id", `eq.${currentProfile.id}`);
    const resp = await fetch(url.toString(), {
      headers: {
        apikey: SUPABASE_KEY,
        Accept: "application/json"
      }
    });
    if (!resp.ok){
      const body = await resp.text().catch(() => "");
      console.error("Failed loading user RSVPs", resp.status, body);
      userRsvpEventIds = previousIds;
      return [];
    }
    const rows = await resp.json().catch(() => []);
    if (Array.isArray(rows)){
      const merged = new Set([...previousIds, ...rows.map(row => String(row.event_id))]);
      userRsvpEventIds = merged;
    } else {
      userRsvpEventIds = previousIds;
    }
    return Array.isArray(rows) ? rows : [];
  }catch(err){
    console.error("Failed loading user RSVPs", err);
    userRsvpEventIds = previousIds;
    return [];
  }
}

async function loadSavedEventsFromSupabase(){
  if (!currentProfile?.id){ savedEventIds = new Set(); return []; }
  try{
    const rows = await fetchJsonSafe(`saved_events?select=event_id,profile_id&profile_id=eq.${encodeURIComponent(currentProfile.id)}&limit=500`, []);
    if (Array.isArray(rows)) savedEventIds = new Set(rows.map(r => String(r.event_id)).filter(Boolean));
    return rows || [];
  }catch(err){ console.warn('saved_events load unavailable', err); return []; }
}
async function loadProfilesFromSupabase(){
  try{
    const profiles = await fetchJsonSafe('profiles?select=*&limit=500', []);
    if (Array.isArray(profiles)) profilesById = Object.fromEntries(profiles.map(p => [String(p.id), p]));
    if (currentProfile?.id && profilesById[String(currentProfile.id)]) currentProfile = { ...currentProfile, ...profilesById[String(currentProfile.id)], name: profileDisplayName(profilesById[String(currentProfile.id)]), photo_url: profileAvatarUrl(profilesById[String(currentProfile.id)]) };
    return profiles;
  }catch(err){ console.warn('profiles load unavailable', err); return []; }
}

async function refreshRsvpCountsFromSupabase(){
  if (rsvpCountsRefreshInFlight) return false;
  rsvpCountsRefreshInFlight = true;
  try{
    const [rsvps, likes] = await Promise.all([
      lajtV49SocialRows('rsvps','event_id,profile_id,status',true),
      lajtV49SocialRows('likes','event_id,profile_id',false)
    ]);

    const rebuilt = {};
    (rsvps || []).forEach(r => {
      const key = String(r.event_id || '');
      if (!key || !isSupabaseUuid(r.profile_id) || profilesById[String(r.profile_id)]?.is_mock || String(r.status).toLowerCase() !== "going") return;
      if (!rebuilt[key]) rebuilt[key] = { rsvps: 0, likes: 0, profileIds: [] };
      if (!rebuilt[key].profileIds.includes(String(r.profile_id))) rebuilt[key].profileIds.push(String(r.profile_id));
      rebuilt[key].rsvps = rebuilt[key].profileIds.length;
    });
    (likes || []).forEach(l => {
      const key = String(l.event_id || '');
      if (!rebuilt[key]) rebuilt[key] = { rsvps: 0, likes: 0, profileIds: [] };
      rebuilt[key].likes += 1;
    });
    const signature = obj => JSON.stringify(Object.keys(obj||{}).sort().map(k=>[k,Number(obj[k].rsvps||0),Number(obj[k].likes||0),(obj[k].profileIds||[]).map(String).sort()]));
    const changed = signature(countsByEvent)!==signature(rebuilt);
    countsByEvent = rebuilt;
    if(changed) syncViews();
    return true;
  }catch(err){
    console.error('RSVP count refresh failed:', err);
    return false;
  }finally{
    rsvpCountsRefreshInFlight = false;
  }
}

function ensureRsvpCountSync(){
  if (!rsvpCountsPollingTimer){
    rsvpCountsPollingTimer = setInterval(() => {
      refreshRsvpCountsFromSupabase();
    }, 25000);
  }

  if (rsvpRealtimeChannel || !window.supabase?.createClient || !lajtSupabaseClient){
    return;
  }
  try{
    rsvpRealtimeChannel = lajtSupabaseClient
      .channel('public:social-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rsvps' }, () => { refreshRsvpCountsFromSupabase(); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, () => { loadFriendBackendData().then(() => { renderNetworkTab(); if (currentProfile) renderProfileDashboard(); }).catch(()=>{}); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accepted_friendships' }, () => { loadFriendBackendData().then(() => { renderNetworkTab(); if (currentProfile) renderProfileDashboard(); }).catch(()=>{}); })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => { loadProfilesFromSupabase().then(() => syncViews()).catch(()=>{}); })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          console.warn('RSVP realtime unavailable; using polling fallback.', status);
        }
      });
  }catch(err){
    console.warn('RSVP realtime setup failed; using polling fallback.', err);
  }
}

async function persistRsvpToSupabase(eventId){
  try { const c=await ensureSupabaseClient(); const {data,error}=await c.auth.getSession(); const id=data?.session?.user?.id;
    if(error||!id||id!==currentProfile?.id)return null;
    const result=await c.from('rsvps').upsert({event_id:String(eventId),profile_id:id,status:'going'},{onConflict:'event_id,profile_id'});
    if(result.error)throw result.error; return true;
  }catch(err){console.error('RSVP insert failed',err);return null;}
}
async function removeRsvpFromSupabase(eventId){
  try { const c=await ensureSupabaseClient(); const {data,error}=await c.auth.getSession(); const id=data?.session?.user?.id;
    if(error||!id||id!==currentProfile?.id)return null;
    const result=await c.from('rsvps').delete().eq('event_id',String(eventId)).eq('profile_id',id);
    if(result.error)throw result.error; return true;
  }catch(err){console.error('RSVP delete failed',err);return null;}
}

function countLocalLikedEvents(){
  return Object.values(localActions || {}).filter(v => v && v.liked).length;
}

function countLocalCommentEvents(){
  return Object.values(localComments || {}).reduce((n, list) => n + ((Array.isArray(list) ? list.length : 0)), 0);
}

function persistLikeToSupabase(eventId){
  if (!currentProfile?.id) return Promise.resolve();
  if (!isSupabaseUuid(currentProfile.id)) return Promise.resolve();
  return lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/likes`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify({ event_id: eventId, profile_id: currentProfile.id })
  }).catch(()=>null);
}
function syncViews(){
  renderHero(getNextUpcomingEvents(1)[0]);  
   
  if (!_shabbatActive) renderFeed(filterEvents(document.getElementById("searchInput")?.value || ""));
  renderTonightTab();
  if (currentProfile) renderProfileDashboard();
   
   
  const _pvEl = document.getElementById("plannerView");
  if (_pvEl && !_pvEl.classList.contains("hidden")) { if(typeof renderPlannerTab==="function") renderPlannerTab(); }
   
  const planOpenEl = document.getElementById("planView");
  if (planOpenEl && !planOpenEl.classList.contains("hidden")) renderPlan();
   
   
  const overlay = document.getElementById("eventModalOverlay");
  if (!overlay || !overlay.style.display || overlay.style.display === "none") return;
  if (currentModalEventId) openEventModal(currentModalEventId);
}
function whatsAppShareUrl(event){
  return 'https://wa.me/?text='+encodeURIComponent(lajt7231Message(event,'Hey! I thought you might enjoy this event. Want to go together? 😊'));
}
function lajt7231Message(event,note){
  return [note, String(event.title || '').replace(/^(?:\s*\[[^\]\r\n]+\]\s*)+/, '').trim() || 'Event', '📅 '+formatDate(event.start_time || event.starts_at), '📍 '+(event.location || 'Los Angeles'), 'View event on LA Jewish Tonight:', createEventInviteLink(event.id)].filter(Boolean).join('\n\n');
}
function lajt7231Compose(event){
  if(!event?.id){showToast('Event unavailable');return false;}
  void window.lajt7233Share(event);
  return false;
}

function bumpCardButton(btn){
  if (!btn || typeof btn.classList === "undefined") return;
  btn.classList.remove("tap-burst");
  void btn.offsetWidth;
  btn.classList.add("tap-burst");
}
async function handleGoing(eventId, btn){
  if(allEvents.some(e=>e.calendarOnly130&&String(e.id)===String(eventId))){
    if(!requireProfileOrGate())return false;
    const state=eventActionState(eventId);
    state.going=!state.going;localActions[eventId]=state;saveLocalActions();syncViews();
    showToast(state.going?'Added to plans on this device. RSVP with the organizer.':'Removed from local plans.');
    return false;
  }
  await ensureCurrentProfile();
  if (!currentProfile?.id || String(currentProfile.id).startsWith('lf_')){ showGatePop(); return false; }
  const key = String(eventId);
  const state = eventActionState(key);
  const nextGoing = !(state.going || userRsvpEventIds.has(key));
  state.going = nextGoing;
  localActions[key] = state;
  saveLocalActions();

  if (nextGoing) {
    userRsvpEventIds.add(String(eventId));
  } else {
    userRsvpEventIds.delete(String(eventId));
  }

  bumpCardButton(btn);
  syncViews();

  const resp = nextGoing
    ? await persistRsvpToSupabase(eventId)
    : await removeRsvpFromSupabase(eventId);

  if (!resp) {
    state.going = !nextGoing; localActions[key]=state; saveLocalActions();
    if(nextGoing) userRsvpEventIds.delete(key); else userRsvpEventIds.add(key);
    syncViews(); showToast("Could not update RSVP. Please try again."); return false;
  }

  const entry=countsByEvent[key] || (countsByEvent[key]={rsvps:0,likes:0,profileIds:[]});
  entry.profileIds=Array.from(new Set((entry.profileIds||[]).map(String).filter(id=>id!==String(currentProfile.id)).concat(nextGoing?[String(currentProfile.id)]:[])));
  entry.rsvps=entry.profileIds.length;
  syncViews();
  await refreshRsvpCountsFromSupabase();
  if (nextGoing) {
    var ev = getProfileEventSource().find(function(e){ return String(e.id) === String(eventId); }) ||
             allEvents.find(function(e){ return String(e.id) === String(eventId); }) ||
             tonightEventsCache.find(function(e){ return String(e.id) === String(eventId); });
    pushFriendActivity({
      type: "going",
      event_id: String(eventId),
      body: `You’re going to ${ev?.title || "an event"}.`,
      created_at: new Date().toISOString()
    });
    maybeCreateNotification({
      type: "friend_activity",
      title: "Going update",
      message: `You are going to ${ev?.title || "an event"}.`,
      eventId: eventId,
      eventTitle: ev?.title || "",
      dedupeKey: `friend_activity:${currentProfile?.id}:${currentProfile?.id}:${eventId}:going`,
      priority: 4
    });
     
    if (ev) {
      closeInviteModal();
      openEventModal(String(eventId));
      const content = document.getElementById('eventModalContent');
      if (content) {
        const confirmation = document.createElement('section');
        confirmation.className = 'v87-rsvp-confirmation';
        confirmation.setAttribute('role','status');
        confirmation.innerHTML = '<span class="v87-rsvp-check" aria-hidden="true">✓</span><div><strong>You’re going!</strong><span>Added to My Plans. Register with the organizer separately to secure your spot.</span></div>';
        content.prepend(confirmation);
      }
      const sheet = document.getElementById('eventModalSheet');
      if (sheet) sheet.scrollTop = 0;
    }
  }

  showToast(nextGoing ? "Added to My Plans ✓" : "Removed from My Plans");
  return false;
}

function handleSaveEvent(eventId, btn){
  if (!requireProfileOrGate()) return false;
  const key = String(eventId);
  const state = eventActionState(key);
  state.saved = !state.saved;
  localActions[key] = state;
  saveLocalActions();
  bumpCardButton(btn);
  syncViews();
  if (currentProfile) renderProfileDashboard();
  if (state.saved){
    const ev = getProfileEventSource().find(e => String(e.id) === key) || allEvents.find(e => String(e.id) === key);
    maybeCreateNotification({ type:"similar_event", title:"Saved", message:`Still thinking about ${ev?.title || "this event"}? It’s coming up soon.`, eventId:key, dedupeKey:`similar_event:${currentProfile?.id}:${key}:saved`, priority:9 });
  }
  showToast(state.saved ? "Saved to profile ✨" : "Removed from saved");
  return false;
}

function handleLike(eventId, btn){
  if (!requireProfileOrGate()) return false;
  const key = String(eventId);
  const state = eventActionState(key);
  state.liked = !state.liked;
  localActions[key] = state;
  saveLocalActions();
  if (state.liked) persistLikeToSupabase(eventId);
  bumpCardButton(btn);
  showToast(state.liked ? "Liked 💜" : "Like removed");
  syncViews();
  return false;
}



function faceHtml(profile){
  if (!profile) return "";
  const avatar = profileAvatarUrl(profile);
  const name = profileDisplayName(profile);
  return avatar
    ? `<div class="face"><img src="${escapeHtml(avatar)}" alt=""></div>`
    : `<div class="face">${escapeHtml(getInitials(name || "LA"))}</div>`;
}
function getSocialSnapshot(eventId){
  const key = String(eventId);
  const base = countsByEvent[key] || { rsvps: 0, likes: 0, profileIds: [] };
  const state = eventActionState(key);
  const commentCount = localCommentList(key).length;
  const me = String(currentProfile?.id || "");
  const baseIds = Array.from(new Set((base.profileIds || []).map(id => String(id || "")).filter(Boolean)));
  const baseHasMyRsvp = !!(me && baseIds.some(pid => pid === me));
  const likes = Number(base.likes || 0) + (state.liked ? 1 : 0);
  const rsvpIds = [...baseIds];
   
  const rsvps = rsvpIds.length;
  const comments = commentCount;
  const profiles = rsvpIds.map(id => profilesById[String(id)] || (id === me ? currentProfile : null)).filter(Boolean);
  const faces = profiles.slice(0,3).map(faceHtml).join("");
  const names = profiles.map(profileDisplayName).filter(Boolean);
  let text = `${rsvps} going · ${likes} likes`;
  if (names.length === 1) text = `${names[0]} is going`;
  else if (names.length === 2) text = `${names[0]} and ${names[1]} are going`;
  else if (names.length > 2) text = `${names[0]}, ${names[1]}, and ${Math.max(0, rsvps - 2)} others are going`;
  
  return { likes, rsvps, comments, faces, text, state };
}



function getAllUpcomingEventsForMap(){
   
  return (allEvents && allEvents.length ? allEvents : (tonightEventsCache || []).concat(thisWeekEventsCache||[]))
    .filter(function(e){ return e && (e.location || e.region); })
    .sort(function(a,b){ return safeTimeMs(a.start_time,Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time,Number.MAX_SAFE_INTEGER); });
}

function getProfileEventSource(){
  const snapshot = typeof readEventsSnapshot === "function" ? readEventsSnapshot() : [];
  const combined = [...(allEvents || []), ...(tonightEventsCache || []), ...(thisWeekEventsCache || []), ...snapshot];
  const seen = new Set();
  return combined.filter(e => {
    const id = String(e?.id || "");
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function getUpcomingEventsForProfile(limit = 3){
  const nowTs = Date.now();
  const goingIds = new Set([
    ...Array.from(userRsvpEventIds || []).map(v => String(v)),
    ...Object.entries(localActions || {}).filter(([_,v]) => v && v.going).map(([k]) => String(k))
  ]);
  return getProfileEventSource()
    .filter(e => goingIds.has(String(e.id)) && e.start_time && safeTimeMs(e.start_time, -1) >= nowTs)
    .sort((a,b) => safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER))
    .slice(0, limit);
}
function getRecommendedEventsForProfile(limit = 2){
  const nowTs = Date.now();
  const neighborhood = (currentProfile?.neighborhood || "").toLowerCase();
  const weekly = allEvents
    .filter(e => e.start_time && safeTimeMs(e.start_time, -1) >= nowTs)
    .sort((a,b) => safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));
  const matched = weekly.filter(e => `${e.location || ""} ${e.region || ""} ${e.description || ""}`.toLowerCase().includes(neighborhood));
  return (matched.length ? matched : weekly).slice(0, limit);
}

function getSavedEventsForProfile(limit = 3){
  const nowTs = Date.now();
  const savedIds = new Set([...Array.from(savedEventIds || []).map(String), ...Object.entries(localActions || {}).filter(([_,v]) => v && v.saved).map(([k]) => String(k))]);
  return getProfileEventSource()
    .filter(e => savedIds.has(String(e.id)) && e.start_time && safeTimeMs(e.start_time, -1) >= nowTs)
    .sort((a,b) => safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER))
    .slice(0, limit);
}

function profileEventHtml(e){
  const image = getEventCardImage(e);
  const imageHtml = image ? `<img src="${escapeHtml(image)}" alt="" onerror="handleEventImgError(this)">` : "";
  const key = String(e.id || "");
  const state = eventActionState(key);
  return `
    <div class="profile-event" style="${image ? '' : 'grid-template-columns:1fr;'}">
      ${imageHtml}
      <div>
        <div class="profile-event-title">${escapeHtml(lajtDisplayTitle(e.title || "Event"))}</div>
        <div class="profile-event-meta">${escapeHtml(formatDate(e.start_time))}</div>
        <div class="profile-event-meta">${escapeHtml(e.location || "Location TBA")}</div>
        <div class="profile-event-actions">
          <a class="profile-mini-btn" href="${escapeHtml(e.rsvp_link || "#")}" target="_blank" rel="noopener">Open Event</a>
          <button class="profile-mini-btn saved ${state.saved ? "active" : ""}" onclick="return handleSaveEvent('${escapeHtml(key)}', this)">${state.saved ? "Saved ✓" : "Save to Profile"}</button>
        </div>
      </div>
    </div>`;
}


function requestFromProfileId(req){
  return String(req?.from_profile_id || req?.requester_profile_id || req?.sender_profile_id || req?.from_id || "");
}
function requestToProfileId(req){
  return String(req?.to_profile_id || req?.recipient_profile_id || req?.receiver_profile_id || req?.to_id || "");
}
function friendshipUserA(row){
  return String(row?.user_a || row?.profile_id_a || row?.profile_one_id || row?.from_profile_id || "");
}
function friendshipUserB(row){
  return String(row?.user_b || row?.profile_id_b || row?.profile_two_id || row?.to_profile_id || "");
}

function getAcceptedFriendProfilesForCurrentProfile(){
  const ids = getAcceptedFriendIdsForCurrentProfile();
  return ids.map(id => profilesById[String(id)]).filter(Boolean);
}

function profileFriendAvatarMarkup(profile){
  const name = profileDisplayName(profile) || "Friend";
  const photo = profileAvatarUrl(profile);
  return photo
    ? `<div class="profile-friend-pill-avatar"><img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}"></div>`
    : `<div class="profile-friend-pill-avatar">${escapeHtml(getInitials(name))}</div>`;
}


function lajtMockFriendProfiles(){ return lajtOriginalExampleFriends(); }
function lajtOriginalExampleFriends(){
  return [
    { id:"mock_maya", name:"Maya Cohen · MOCK USER", neighborhood:"Pico-Robertson", city:"Los Angeles", shul:"YJP LA", photo_url:"https://i.pravatar.cc/160?img=47" },
    { id:"mock_daniel", name:"Daniel Levy · MOCK USER", neighborhood:"Venice", city:"Los Angeles", shul:"Moishe House Venice", photo_url:"https://i.pravatar.cc/160?img=12" },
    { id:"mock_sarah", name:"Sarah B. · MOCK USER", neighborhood:"West Hollywood", city:"Los Angeles", shul:"Village Synagogue", photo_url:"https://i.pravatar.cc/160?img=32" },
    { id:"mock_eli", name:"Eli Rosen · MOCK USER", neighborhood:"Brentwood", city:"Los Angeles", shul:"The BLVD", photo_url:"https://i.pravatar.cc/160?img=11" }
  ];
}
function profileFriendMiniCard(friend, isMock){
  const name = profileDisplayName(friend) || friend?.name || "Friend";
  const hood = profileNeighborhood(friend) || friend?.neighborhood || "Los Angeles";
  const shul = profileShul(friend) || friend?.shul || "Jewish LA";
  const photo = profileAvatarUrl(friend) || friend?.photo_url || "";
  const avatar = photo
    ? `<div class="profile-friend-mini-avatar"><img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}" onerror="this.closest('.profile-friend-mini-avatar').textContent='${escapeHtml(getInitials(name))}'"></div>`
    : `<div class="profile-friend-mini-avatar">${escapeHtml(getInitials(name))}</div>`;
  const click = isMock ? "return false" : `return openChatWithProfile('${escapeHtml(String(friend?.id || ""))}')`;
  return `<button type="button" class="profile-friend-mini-card" data-pal117="${escapeHtml(String(friend.id))}" ${isMock ? 'data-lajt-example="1" disabled' : ""} onclick="${click}" aria-label="${escapeHtml(name)} message">
    <div class="profile-friend-mini-cover"></div>
    ${avatar}
    <div class="profile-friend-mini-name">${escapeHtml(name)}</div><span class="msg117">Message</span>
    <div class="profile-friend-mini-meta">${escapeHtml(hood)}${friend?.city ? ` · ${escapeHtml(profileCity(friend))}` : ""}</div>
    <div class="profile-friend-mini-shul">${escapeHtml(shul)}</div>
  </button>`;
}

function renderProfileFriendsCircleCard(){
  const mount = document.getElementById("profileFriendsCircleCard");
  if (!mount || !currentProfile) return;
  mount.style.display = "";
  reconcileWhatsappInviteTracking(friendRequestsCache);

  const incomingAll = getPendingIncomingFriendRequests();
  const outgoingAll = getPendingOutgoingFriendRequests();
  const incomingInApp = incomingAll.filter(req => !isWhatsappFriendRequest(req));
  const outgoingInApp = outgoingAll.filter(req => !isWhatsappFriendRequest(req));
  const incomingWhatsapp = incomingAll.filter(isWhatsappFriendRequest);
  const outgoingWhatsapp = outgoingAll.filter(isWhatsappFriendRequest);
  const trackedWhatsappInvites = getWhatsappInvitesForCurrentProfile();
  const openWhatsappInvites = trackedWhatsappInvites.filter(invite => String(invite?.status || "invite_sent") !== "connected");

  const friendIds = getAcceptedFriendIdsForCurrentProfile();
  const realFriends = friendIds.map(id => profilesById[String(id)] || { id, name:"Friend" }).filter(Boolean);
  const mockFriends = [];
  const usingMock = false;
  const displayFriends = realFriends.slice(0,8);
  const realFriendCount = Number(friendCountsByProfile[String(currentProfile.id || "")] || realFriends.length || 0);
  const shownCount = usingMock ? mockFriends.length : realFriendCount;

  const requestRow = (req, kind) => {
    const incoming = requestToProfileId(req) === String(currentProfile.id);
    const otherId = incoming ? requestFromProfileId(req) : requestToProfileId(req);
    const person = profilesById[otherId] || {};
    const name = profileDisplayName(person) || (kind === "whatsapp" ? "WhatsApp invitee" : "Community member");
    const hood = profileNeighborhood(person) || "Los Angeles";
    const avatarUrl = profileAvatarUrl(person);
    const avatar = avatarUrl
      ? `<div class="profile-request-avatar"><img src="${escapeHtml(avatarUrl)}" alt=""></div>`
      : `<div class="profile-request-avatar${kind === "whatsapp" ? " invite" : ""}">${kind === "whatsapp" ? "💬" : escapeHtml(getInitials(name))}</div>`;
    const sourceBadge = `<span class="profile-request-source${kind === "whatsapp" ? " whatsapp" : ""}">${kind === "whatsapp" ? "WhatsApp invite" : "Inside LAJT"}</span>`;
    const action = incoming
      ? `<div class="profile-request-actions"><button class="pending-request-btn accept" onclick="return acceptFriendRequestFromProfile('${escapeHtml(String(req.id || ""))}')">Accept</button><button class="pending-request-btn decline" onclick="return declineFriendRequestById('${escapeHtml(String(req.id || ""))}')">Ignore</button></div>`
      : `<div class="profile-request-state requested${kind === "whatsapp" ? " whatsapp" : ""}">Request sent</div>`;
    return `<div class="profile-request-row">${avatar}<div class="profile-request-copy"><div class="profile-request-name">${escapeHtml(name)}</div><div class="profile-request-sub">${escapeHtml(hood)} · ${incoming ? "wants to connect" : "request sent"}</div>${sourceBadge}</div>${action}</div>`;
  };

  const inAppRows = [
    ...(incomingInApp.length ? [`<div class="profile-request-group-label">Incoming</div>`, ...incomingInApp.map(req => requestRow(req, "in_app"))] : []),
    ...(outgoingInApp.length ? [`<div class="profile-request-group-label">Sent in app</div>`, ...outgoingInApp.map(req => requestRow(req, "in_app"))] : [])
  ].join("");

  const linkedWhatsappRequestCodes = new Set([...incomingWhatsapp, ...outgoingWhatsapp].map(friendRequestInviteCode).filter(Boolean));
  const localInviteRows = openWhatsappInvites
    .filter(invite => !linkedWhatsappRequestCodes.has(String(invite?.invite_code || "")))
    .map(invite => {
      const person = whatsappInvitePerson(invite);
      const name = profileDisplayName(person) || String(invite?.invitee_name || "").trim() || "WhatsApp invite";
      const when = formatRelativeShort(invite?.updated_at || invite?.created_at) || "recently";
      const status = whatsappInviteStatusLabel(invite);
      return `<div class="profile-request-row"><div class="profile-request-avatar invite">💬</div><div class="profile-request-copy"><div class="profile-request-name">${escapeHtml(name)}</div><div class="profile-request-sub">Shared ${escapeHtml(when)} · waiting for them to join</div><span class="profile-request-source whatsapp">WhatsApp invite</span></div><div class="profile-request-state whatsapp">${escapeHtml(status)}</div></div>`;
    });
  const whatsappRows = [
    ...incomingWhatsapp.map(req => requestRow(req, "whatsapp")),
    ...outgoingWhatsapp.map(req => requestRow(req, "whatsapp")),
    ...localInviteRows
  ].join("");

  const realFriendRows = realFriends.slice(8).map(friend => {
    const name = profileDisplayName(friend) || "Friend";
    const hood = profileNeighborhood(friend);
    return `<div class="profile-request-row">${profileFriendAvatarMarkup(friend).replace("profile-friend-pill-avatar", "profile-request-avatar")}<div class="profile-request-copy"><div class="profile-request-name">${escapeHtml(name)}</div><div class="profile-request-sub">${escapeHtml(hood || "Los Angeles")} · connected</div></div><button class="friend-action-btn message" onclick="return openChatWithProfile('${escapeHtml(String(friend?.id || ""))}')">Message</button></div>`;
  }).join("");
  const recentActivity = buildRecentFriendActivity(3);
  const recentActivityHtml = recentActivity.length
    ? `<div class="profile-activity-panel"><div class="profile-requests-head"><div class="profile-requests-title-wrap"><div class="profile-requests-icon">👥</div><h3 class="profile-requests-title">Friend Activity</h3></div></div><div class="profile-requests-list">${recentActivity.map(item => `<div class="profile-activity-row"><div class="profile-activity-dot">•</div><div class="profile-request-copy"><div class="profile-request-name">${escapeHtml(item.body || "")}</div></div></div>`).join("")}</div></div>`
    : `<div class="profile-activity-panel"><div class="profile-requests-head"><div class="profile-requests-title-wrap"><div class="profile-requests-icon">👥</div><h3 class="profile-requests-title">Friend Activity</h3></div></div><div class="profile-activity-empty"><div class="profile-activity-empty-icon">♡</div><p class="profile-activity-empty-title">Your friends’ RSVPs and shared events will show here.</p><p class="profile-activity-empty-sub">Connect with more friends to see their activity and upcoming plans.</p></div></div>`;

  const inAppPendingCount = incomingInApp.length + outgoingInApp.length;
  const whatsappPendingCount = incomingWhatsapp.length + outgoingWhatsapp.length + localInviteRows.length;

  mount.innerHTML = `
    <div class="profile-friends-section" data-profile-friends-built-out="1">
      <div class="profile-friends-card profile-friends-premium">
        <div class="profile-friends-head">
          <div style="min-width:0;">
            <div class="profile-friends-title-row">
              <div class="profile-friends-icon">🤝</div>
              <div>
                <h2 class="profile-friends-title">Friends</h2>
                <div class="profile-friends-subtitle">Connect with people already on LAJT.</div>
              </div>
            </div>
          </div>
          <div style="display:grid;gap:6px;justify-items:end;">
            <div class="profile-friends-count-pill">${realFriendCount} ${realFriendCount === 1 ? "friend" : "friends"}</div>
            ${usingMock ? `<span class="lajt-example-label">Example profiles</span>` : ""}
          </div>
        </div>

        ${usingMock ? `<p class="lajt-example-note">No friends yet. These example profiles show how your circle will look once you connect.</p>` : ""}<div class="profile-friend-mini-grid">${displayFriends.map(friend => profileFriendMiniCard(friend, usingMock)).join("")}</div>

        <div class="profile-friends-actions">
          <a href="#" class="profile-friends-btn secondary" onclick="if (typeof showFeedView==='function') showFeedView(); if (typeof setFeedSubTab==='function') setFeedSubTab('agenda'); return false;">Find in LAJT</a>
        </div>

        <div class="profile-friends-stats">
          <div class="profile-friends-stat"><div class="profile-friends-stat-num">${realFriendCount}</div><div class="profile-friends-stat-label">Friends</div></div>
          <div class="profile-friends-stat"><div class="profile-friends-stat-num">${incomingInApp.length}</div><div class="profile-friends-stat-label">Incoming</div></div>
          <div class="profile-friends-stat"><div class="profile-friends-stat-num">${outgoingInApp.length}</div><div class="profile-friends-stat-label">Sent in app</div></div>
        </div>

        <div class="profile-requests-panel">
          <div class="profile-requests-head"><div class="profile-requests-title-wrap"><div class="profile-requests-icon">✉️</div><div><h3 class="profile-requests-title">In-app Friend Requests</h3><div class="profile-request-sub" style="margin-top:4px;">Requests between people who already have LAJT profiles.</div></div></div><div class="profile-requests-count">${inAppPendingCount}</div></div>
          <div class="profile-requests-list">${inAppRows || `<div class="profile-request-empty-row">No in-app requests waiting right now.</div>`}</div><div class="lajt64-wa"><div class="lajt64-wa-copy"><strong>Connect with friends on WhatsApp</strong><span>Share instantly in WhatsApp. Sign in with Google to include a verified personal connection link.</span></div><button type="button" class="lajt64-wa-btn" onclick="return addFriendViaWhatsapp(event)"> <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 21l1.6-4.9a8.5 8.5 0 1 1 15.9-4.3Z"/><path d="M8 7.5c-.8.3-1 1.6-.4 2.9 1 2.2 2.8 4 5 5 .9.4 2.3.4 2.8-.4l.5-1.2-2.5-1.2-.9 1c-1.5-.7-2.5-1.7-3.2-3.2l.8-.9L9 7.4Z"/></svg> Invite Friends via WhatsApp</button></div>
        </div>

        ${realFriendRows ? `<div class="profile-requests-panel"><div class="profile-requests-head"><div class="profile-requests-title-wrap"><div class="profile-requests-icon">🤝</div><h3 class="profile-requests-title">More friends</h3></div><div class="profile-requests-count">${realFriendCount}</div></div><div class="profile-requests-list">${realFriendRows}</div></div>` : ""}
        ${recentActivityHtml}
        <div class="profile-sub" style="background:#fff;border-radius:16px;padding:12px;margin:14px 0 0;">You’ll receive a notification when an in-app friend request is accepted.</div>
      </div>
    </div>`;
}

function renderProfilePendingRequestsCard(){
  const mount = document.getElementById("profilePendingRequestsCard");
  if (mount) mount.innerHTML = "";
}

function lajtWeekEndDateFromNow(){
  return new Date(Date.now() + 7*24*60*60*1000);
}
function lajtEventIsThisWeek(event){
  if (!event || !event.start_time) return false;
  const t = safeTimeMs(event.start_time, -1);
  return t >= Date.now() && t <= lajtWeekEndDateFromNow().getTime();
}
function lajtSharedEventForProfile(profileId){
  const pid = String(profileId || '');
  if (!pid) return null;
  const source = (typeof getProfileEventSource === 'function' ? getProfileEventSource() : (allEvents || []));
  const goingIds = new Set([
    ...Array.from(userRsvpEventIds || []).map(v => String(v)),
    ...Object.entries(localActions || {}).filter(([_,v]) => v && v.going).map(([k]) => String(k))
  ]);
  const thisWeek = (source || [])
    .filter(e => e && e.id && lajtEventIsThisWeek(e))
    .sort((a,b) => safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));
  const profileEvents = thisWeek.filter(e => {
    const ids = (((countsByEvent || {})[String(e.id)] || {}).profileIds || []).map(String);
    return ids.includes(pid);
  });
  return profileEvents.find(e => goingIds.has(String(e.id))) || profileEvents[0] || null;
}
window.lajtSharedEventForProfile = lajtSharedEventForProfile;
function lajtSharedEventLine(profileId){
  const shared = lajtSharedEventForProfile(profileId);
  if (!shared) return `<div class="profile-friend-meta">No shared event this week yet</div>`;
  return `<div class="profile-friend-meta">Also going this week: ${escapeHtml(shared.title || 'Community event')}</div>`;
}

function renderProfileFriendDiscovery(){
  const mount = document.getElementById("profileFriendDiscovery");
  if (!mount || !currentProfile?.id) return;
  const myId = String(currentProfile.id);
  const candidates = Object.values(profilesById || {}).filter(p => String(p?.id || "") !== myId).slice(0, 6);
  if (!candidates.length){
    mount.innerHTML = `<div class="profile-sub" style="margin:0;">Find friends from the Network tab as more profiles come online.</div>`;
    return;
  }
  mount.innerHTML = `
    <div class="pending-request-head" style="margin:0 0 8px;">
      <h3 class="pending-request-title" style="font-size:16px;">Discover People</h3>
      <a href="#" class="dashboard-link" onclick="return (typeof lajtOpenMyQr === 'function' ? lajtOpenMyQr(event) : false)">My QR</a>
    </div>
    ${candidates.map(p => `
      <div class="pending-request-row" style="padding:8px 0;border-top:1px solid #eee4d6;">
        ${p.photo_url ? `<div class="network-avatar"><img src="${escapeHtml(p.photo_url)}" alt=""></div>` : `<div class="network-avatar">${escapeHtml(getInitials(p.name || "FR"))}</div>`}
        <div class="pending-request-copy">
          <div class="pending-request-name">${escapeHtml(p.name || "Community member")}</div>
          <div class="profile-friend-meta">${escapeHtml(p.neighborhood || "Los Angeles")}</div>
          ${lajtSharedEventLine(p.id)}
        </div>
        ${friendActionButtonMarkup(p.id)}
      </div>
    `).join("")}`;
}

async function acceptFriendRequestFromProfile(requestId){
  const ok = await acceptFriendRequestById(requestId);
  if (ok){
    await loadFriendBackendData();
    renderProfileDashboard();
  }
  return false;
}

function renderProfileDashboard(){
  const dashboard = document.getElementById("profileDashboard");
  const upcomingEl = document.getElementById("profileUpcomingList");
  const savedEl = document.getElementById("profileSavedList");
  const recEl = document.getElementById("profileRecommendedList");
  const bioEl = document.getElementById("profileBioBlock");
  const recTitle = document.getElementById("recommendedNearTitle");
  if (!dashboard || !currentProfile) return;

  bioEl.textContent = currentProfile.bio || "Add a bio to introduce yourself.";
  renderProfileIdentityDetails();
  renderProfilePendingRequestsCard();
  renderProfileFriendsCircleCard();
  renderProfileFriendDiscovery();
  if (typeof window.renderEventbriteTicketCard === 'function') window.renderEventbriteTicketCard();
  if (typeof window.ensureEventbriteTicketDataLoaded === 'function') window.ensureEventbriteTicketDataLoaded();
  document.getElementById("statRsvps").textContent = String(userRsvpEventIds.size || 0);
  document.getElementById("statLikes").textContent = String(countLocalLikedEvents());
  document.getElementById("statComments").textContent = String(countLocalCommentEvents());
  const _streakStat = document.getElementById("statStreak"); if(_streakStat){ const _s=loadStreak(); _streakStat.textContent=String(_s.count||0); }

  const upcoming = getUpcomingEventsForProfile(3);
  upcomingEl.innerHTML = upcoming.length ? upcoming.map(profileEventHtml).join("") : `<div class="empty">No upcoming events yet.</div>`;

  const saved = getSavedEventsForProfile(3);
  if (savedEl) savedEl.innerHTML = saved.length ? saved.map(profileEventHtml).join("") : `<div class="empty">No saved events yet.</div>`;

  const rec = getRecommendedEventsForProfile(2);
  recTitle.textContent = `Recommended near ${currentProfile.neighborhood || "you"}`;
  recEl.innerHTML = rec.length ? rec.map(profileEventHtml).join("") : `<div class="empty">Add your neighborhood to personalize this section.</div>`;
}
function closeNotificationPopover(){
  const pop = document.getElementById('notificationPopover');
  if (pop) pop.classList.remove('open');
}
function notificationPayloadObject(value){
  if (!value) return {};
  if (typeof value === "object") return value;
  if (typeof value === "string"){
    try{ return JSON.parse(value) || {}; }catch(_){ return {}; }
  }
  return {};
}
function notificationPayload(item){
  const metadata = notificationPayloadObject(item?.metadata);
  const data = notificationPayloadObject(item?.data);
  return { ...data, ...metadata };
}
function notificationSearchText(item){
  const payload = notificationPayload(item);
  return [item?.eventTitle, item?.event_title, item?.title, item?.body, item?.message, payload.event_title, payload.title]
    .filter(Boolean).map(String).join(" ").trim();
}
function notificationEventId(item){
  const payload = notificationPayload(item);
  const direct = item?.event_id || item?.eventId || item?.eventID || item?.event?.id || payload.event_id || payload.eventId || payload.eventID;
  if (direct) return String(direct);
  if ((item?.entity_type === "event" || payload.entity_type === "event") && (item?.entity_id || payload.entity_id)) return String(item?.entity_id || payload.entity_id);
  return "";
}
function notificationPersonId(item){
  const payload = notificationPayload(item);
  if ((item?.entity_type === "profile" || item?.entity_type === "person" || item?.entity_type === "user") && item?.entity_id) return String(item.entity_id);
  const direct = item?.actor_profile_id || item?.from_profile_id || item?.target_profile_id || item?.friend_id || item?.friendId || item?.user_id || payload.actor_profile_id || payload.from_profile_id || payload.target_profile_id || payload.friend_id || payload.friendId || payload.user_id || payload.profile_id;
  if (direct) return String(direct);
  return "";
}
function resolveNotificationEventTarget(eventRef){
  const item = (eventRef && typeof eventRef === "object") ? eventRef : { event_id: eventRef };
  const sources = ([]).concat(allEvents || [], tonightEventsCache || [], thisWeekEventsCache || [], readEventsSnapshot());
  const id = notificationEventId(item);
  if (id){
    const event = sources.find(ev => String(ev?.id || "") === id) || null;
    return { id, event, item };
  }
  const now = new Date();
  const type = String(item?.type || item?.entity_type || "").toLowerCase();
  if (type.includes("tonight") || /\btonight\b/i.test(String(item?.title || "") + " " + String(item?.body || item?.message || ""))){
    const event = sources.find(ev => safeDateValue(ev?.start_time)?.toDateString() === now.toDateString()) || null;
    if (event?.id) return { id:String(event.id), event, item };
  }
  if (type.includes("tomorrow") || /\btomorrow\b/i.test(String(item?.title || "") + " " + String(item?.body || item?.message || ""))){
    const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const event = sources.find(ev => safeDateValue(ev?.start_time)?.toDateString() === t.toDateString()) || null;
    if (event?.id) return { id:String(event.id), event, item };
  }
  const hay = notificationSearchText(item).toLowerCase();
  if (hay){
    const event = sources.find(ev => {
      const title = String(ev?.title || "").toLowerCase();
      if (!title) return false;
      return hay.includes(title.slice(0, Math.min(title.length, 48))) || title.includes(hay.slice(0, Math.min(hay.length, 48)));
    }) || null;
    if (event?.id) return { id:String(event.id), event, item };
  }
  return { id:"", event:null, item };
}
function openNotificationFallbackEventModal(item, eventId){
  const payload = notificationPayload(item);
  const title = item?.eventTitle || item?.event_title || payload.event_title || item?.title || "Event";
  const body = item?.body || item?.message || payload.body || "Event details are still syncing. Open the feed to see the latest event card.";
  const start = item?.eventTime || payload.event_start || payload.start_time || null;
  const location = payload.location || item?.location || "Location TBA";
  currentModalEventId = String(eventId || "");
  const modal = document.getElementById("eventModalContent");
  const overlay = document.getElementById("eventModalOverlay");
  if (!modal || !overlay){ showFeedView?.(); return false; }
  modal.innerHTML = `
    <div class="card" style="box-shadow:none;border:none;margin:0;">
      <div class="card-copy" style="padding:0 0 12px;">
        <h3 class="title" style="margin-top:4px;">${escapeHtml(title)}</h3>
        <p class="desc">${escapeHtml(body)}</p>
      </div>
      <div class="details">${escapeHtml(start ? formatDate(start) : "Date syncing")} · ${escapeHtml(location)}</div>
      <div class="modal-actions" style="padding:14px 0 0;">
        <button class="modal-cal" onclick="closeEventModal({target:document.getElementById('eventModalOverlay')});showFeedView?.();">Back to Feed</button>
      </div>
    </div>`;
  overlay.style.display = "flex";
  document.body.classList.add("modal-open");
  return false;
}
function notificationTargetLabel(item){
  if (resolveNotificationEventTarget(item)?.id || notificationEventId(item)) return 'View event';
  if (notificationPersonId(item)) return 'View person';
  if (item?.type === 'friend_request' || String(item?.type || '').startsWith('friend_request') || String(item?.type || '').startsWith('whatsapp_invite') || item?.entity_type === 'friend_request') return 'View request';
  return 'Open';
}
function handleNotificationClick(kind, notificationId){
  const id = String(notificationId || '');
  let item = null;
  if (kind === 'org'){
    item = (orgEventNotifications || []).find(n => String(n?.id || '') === id);
    if (item){ markNotificationRead(id); openNotificationEventDetails(item); }
  }else if (kind === 'durable'){
    item = (durableNotifications || []).find(n => String(n?.id || '') === id);
    if (item){
      markNotificationsRead([id]);
      if (resolveNotificationEventTarget(item)?.id || notificationEventId(item)) openNotificationEventDetails(item);
      else if (notificationPersonId(item)) openNotificationUserDetails(notificationPersonId(item), item);
      else if (item?.entity_type === 'friend_request' || String(item?.type || '').startsWith('friend_request') || String(item?.type || '').startsWith('whatsapp_invite')) { showProfileView(); setTimeout(() => { try{ renderProfileDashboard(); }catch(_){} }, 50); }
      else { showToast(item?.body || item?.title || 'Notification'); }
    }
  }else{
    localNotifications = (localNotifications || []).map(n => String(n?.id || '') === id ? ({ ...n, read:true }) : n);
    saveLocalNotifications();
    item = (localNotifications || []).find(n => String(n?.id || '') === id);
    if (item){
      if (resolveNotificationEventTarget(item)?.id || notificationEventId(item)) openNotificationEventDetails(item);
      else if (notificationPersonId(item)) openNotificationUserDetails(notificationPersonId(item), item);
      else if (item?.type === 'friend_request' || String(item?.type || '').startsWith('whatsapp_invite')){ showProfileView(); setTimeout(() => { try{ renderProfileDashboard(); }catch(_){} }, 50); }
      else { showToast(item?.body || item?.message || 'Notification'); }
    }
  }
  closeNotificationPopover();
  refreshNotifDot();
  return false;
}
function openNotificationUserDetails(userId, item){
  const id = String(userId || '');
  if (!id){ showProfileView?.(); return false; }
  const payload = notificationPayload(item || {});
  const fallbackName = payload.name || payload.full_name || payload.display_name || item?.friendName || item?.actor_name || item?.title?.replace(/^New person joined\s*/i, '') || 'Community member';
  if (!profilesById[String(id)]){
    profilesById[String(id)] = { id, name:fallbackName, neighborhood:payload.neighborhood || 'Los Angeles', bio:payload.bio || 'LAJT community member', photo_url:payload.photo_url || payload.avatar_url || '' };
  }
  if (typeof lajtOpenPersonCard === 'function'){
    lajtOpenPersonCard(null, id, payload.context || item?.body || item?.message || 'Notification');
  }else{
    showProfileView?.();
    showToast(profilesById[String(id)]?.name || fallbackName);
  }
  try{
    loadProfilesFromSupabase?.().then(() => {
      if (typeof lajtOpenPersonCard === 'function' && profilesById[String(id)]) lajtOpenPersonCard(null, id, payload.context || item?.body || item?.message || 'Notification');
    });
  }catch(_){ }
  return false;
}
function markAllLocalNotificationsRead(){
  localNotifications = (localNotifications || []).map(item => item?.dismissed ? item : ({ ...item, read:true }));
  saveLocalNotifications();
  markAllOrgNotificationsRead();
  markNotificationsRead((durableNotifications || []).filter(item => !item.read_at).map(item => item.id));
  refreshNotifDot();
  return false;
}
function handleNotificationBellClick(ev){
  if (ev && ev.stopPropagation) ev.stopPropagation();
  try{ generateSmartNotifications(); }catch(err){ console.warn('Smart notifications skipped', err); }
  const pop = document.getElementById('notificationPopover');
  if (!pop) return false;

  const queue = [];
  (durableNotifications || []).filter(item => !item.read_at && item.type !== 'org_new_event').forEach(item => queue.push({ kind:'durable', item }));
  (localNotifications || []).filter(item => !item.dismissed).forEach(item => queue.push({ kind:'local', item }));
  (orgEventNotifications || []).filter(item => !item.read_at).forEach(item => queue.push({ kind:'org', item }));

  const seen = new Set();
  const unique = queue.filter(entry => {
    const item = entry.item || {};
    const key = String(item.id || item.dedupeKey || `${item.type}|${item.title}|${item.body || item.message}`);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a,b) => safeTimeMs(b.item?.created_at || b.item?.createdAt, 0) - safeTimeMs(a.item?.created_at || a.item?.createdAt, 0));

  const social = unique.filter(entry => isSocialNetworkNotification(entry.item));
  const nonSocial = unique.filter(entry => !isSocialNetworkNotification(entry.item));
  const selected = social.slice(0,10).concat(nonSocial.slice(0,2));  
  if (selected.length < 12){
    const already = new Set(selected.map(entry => String(entry.item?.id || entry.item?.dedupeKey || '')));
    unique.forEach(entry => {
      const key = String(entry.item?.id || entry.item?.dedupeKey || '');
      if (selected.length < 12 && !already.has(key)){ selected.push(entry); already.add(key); }
    });
  }
  selected.sort((a,b) => safeTimeMs(b.item?.created_at || b.item?.createdAt, 0) - safeTimeMs(a.item?.created_at || a.item?.createdAt, 0));

  const renderItem = ({ kind, item }) => {
    const body = item?.body || item?.message || '';
    const label = kind === 'org' ? 'View event' : notificationTargetLabel(item);
    const socialBadge = isSocialNetworkNotification(item) ? '<span class="notification-social-label">SOCIAL</span>' : '';
    return `<button type="button" class="notification-popover-item${isSocialNetworkNotification(item) ? ' social' : ''}" style="display:block;width:100%;text-align:left;background:none;border:0;cursor:pointer" onclick="return handleNotificationClick('${kind}','${escapeHtml(String(item.id || ''))}')"><strong>${escapeHtml(item.title || 'Notification')}</strong>${socialBadge}<br>${escapeHtml(body)}<br><span style="font-size:11px;color:var(--blue);font-weight:900">${escapeHtml(label)}</span></button>`;
  };
  const itemsHtml = selected.map(renderItem).join('');
  const markAll = selected.length ? `<a href="#" class="dashboard-link" onclick="return markAllLocalNotificationsRead()">Mark all read</a>` : '';
  pop.innerHTML = itemsHtml ? `<h3>Notifications</h3>${markAll}${itemsHtml}` : `<h3>No current notifications</h3><p>You’re all caught up.</p>`;
  pop.classList.toggle('open');
  refreshNotifDot();
  return false;
}
function refreshNotifDot(){
  const count = getUnreadNotificationCount(currentProfile?.id);
  var dot = document.getElementById('notifDot');
  if(dot){
    dot.textContent = count > 99 ? '99+' : String(count);
    dot.classList.toggle('visible', count > 0);
  }
  document.querySelectorAll('.notif-bell,.orgs-bell').forEach(el => el.classList.toggle('has-unread', count > 0));
}

function profileCity(profile){ return String(profile?.city || profile?.location_city || profile?.profile_city || "").trim(); }
function profileShul(profile){ return String(profile?.shul || profile?.synagogue || profile?.community || "").trim(); }

async function getAuthenticatedOrganizationSession(clientOverride){
  const client = clientOverride || await ensureSupabaseClient();
  if (!client?.auth) return { client, user:null };

  const sessionResult = await client.auth.getSession();
  if (sessionResult?.error) throw sessionResult.error;

  let user = sessionResult?.data?.session?.user || null;

   
   
  if (user && client.auth.getUser){
    const verified = await client.auth.getUser();
    if (!verified?.error && verified?.data?.user){
      user = verified.data.user;
    }
  }

  return { client, user };
}
async function loadProfileOrganizationRegistry(force = false){
  if (profileOrganizationRegistryPromise){
    return profileOrganizationRegistryPromise;
  }

  const requestedProfileId = String(currentProfile?.id || "");

  if (
    profileOrganizationRegistry.length &&
    profileOrganizationRegistryProfileId === requestedProfileId &&
    !force
  ){
    renderProfileOrganizationPicker();
    return profileOrganizationRegistry;
  }

  profileOrganizationRegistryPromise = (async () => {
    try{
      const client = await ensureSupabaseClient();
      if (!client?.from){
        throw new Error("Supabase client unavailable");
      }

      const authState =
        await getAuthenticatedOrganizationSession(client);
      const authenticatedProfileId =
        String(authState.user?.id || "");

      const organizations = await client
        .from("organizations")
        .select("*")
        .eq("active",true)
        .order("event_count",{ascending:false})
        .limit(1000);

      if (organizations.error) throw organizations.error;

      profileOrganizationRegistry =
        (organizations.data || []).map(org => ({
          ...org,
          organization_categories:{
            name:"Community Organizations",
            slug:"community",
            sort_order:90
          }
        }));

      const categories = await client
        .from("organization_categories")
        .select("*");

      if (!categories.error){
        const byId = new Map(
          (categories.data || []).map(category => [
            String(category.id),
            category
          ])
        );

        profileOrganizationRegistry =
          profileOrganizationRegistry.map(org => ({
            ...org,
            organization_categories:
              byId.get(String(org.category_id)) ||
              org.organization_categories
          }));
      }

      if (
        authenticatedProfileId &&
        isSupabaseUuid(authenticatedProfileId)
      ){
        const subscriptions = await client
          .from("profile_organization_subscriptions")
          .select("organization_id")
          .eq("profile_id",authenticatedProfileId);

        if (!subscriptions.error){
          synchronizeOrganizationSubscriptionState(
            (subscriptions.data || [])
              .map(row => row.organization_id)
          );
        }else{
          console.warn(
            "Organization subscription read failed",
            subscriptions.error
          );
          synchronizeOrganizationSubscriptionState(
            profileOrganizationSubscriptions
          );
        }
      }else{
        const rawSaved =
          currentProfile?.org_subscriptions ||
          currentProfile?.orgSubscriptions ||
          currentProfile?.orgs ||
          [];

        const savedNames = new Set(
          (
            Array.isArray(rawSaved)
              ? rawSaved
              : String(rawSaved).split(/[;,]/)
          )
            .map(value => String(value || "").trim())
            .filter(Boolean)
        );

        synchronizeOrganizationSubscriptionState(
          profileOrganizationRegistry
            .filter(org => savedNames.has(org.name))
            .map(org => org.id)
        );
      }
    }catch(err){
      console.warn(
        "Organization table core-load failure",
        err
      );

      const fallback =
        buildOrganizationsFromEvents(allEvents || []).map(
          org => ({
            ...org,
            id:String(org.id),
            organization_categories:{
              name:"Community Organizations",
              slug:"community",
              sort_order:90
            }
          })
        );

      if (fallback.length){
        profileOrganizationRegistry = fallback;
      }

      const rawSaved =
        currentProfile?.org_subscriptions || [];

      const savedNames = new Set(
        (Array.isArray(rawSaved) ? rawSaved : [])
          .map(String)
      );

      synchronizeOrganizationSubscriptionState(
        profileOrganizationRegistry
          .filter(org => savedNames.has(org.name))
          .map(org => org.id)
      );
    }finally{
      profileOrganizationRegistryProfileId =
        requestedProfileId;
      profileOrganizationRegistryPromise = null;
      renderOrganizationSubscriptionSurfaces();
    }

    return profileOrganizationRegistry;
  })();

  return profileOrganizationRegistryPromise;
}
function selectedProfileOrganizations(){
  if (typeof window.lajtGetFollowedDisplayOrganizations === "function"){
    const displayOrganizations = window.lajtGetFollowedDisplayOrganizations();
    if (Array.isArray(displayOrganizations)) return displayOrganizations;
  }
  return profileOrganizationRegistry.filter(org => profileOrganizationSubscriptions.has(String(org.id)));
}
function renderOrganizationSubscriptionSurfaces(){
  renderProfileOrganizationPicker();
  renderProfileIdentityDetails();
  if (typeof window.renderOrganizationSubscriptionsProfileCard === "function") window.renderOrganizationSubscriptionsProfileCard();
  if (typeof window.renderOrganizationManager === "function") window.renderOrganizationManager();
}
function synchronizeOrganizationSubscriptionState(ids, registry){
  if (Array.isArray(registry) && registry.length) profileOrganizationRegistry = registry;
  const authenticated = currentProfile?.id && isSupabaseUuid(currentProfile.id);
  const valid = Array.from(new Set(Array.from(ids || []).map(String).filter(id => !authenticated || isSupabaseUuid(id))));
  profileOrganizationSubscriptions = new Set(valid);
  if (typeof window.lajtSetOrganizationSubscriptionState === "function") window.lajtSetOrganizationSubscriptionState(valid, profileOrganizationRegistry);
  if (currentProfile){
    currentProfile.org_subscriptions = selectedProfileOrganizations().map(org => org.name).filter(Boolean);
    saveLocalProfile(currentProfile);
  }
  renderOrganizationSubscriptionSurfaces();
  return valid;
}
async function persistOrganizationSubscriptionChange(id, subscribed){
  const organizationId = String(id || "");

  if (!isSupabaseUuid(organizationId)){
    return false;
  }

  const authState =
    await getAuthenticatedOrganizationSession();
  const client = authState.client;
  const authenticatedProfileId =
    String(authState.user?.id || "");

  if (
    !authenticatedProfileId ||
    !isSupabaseUuid(authenticatedProfileId)
  ){
    const error = new Error(
      "Sign in with Google to follow organizations."
    );
    error.code = "AUTH_REQUIRED";
    throw error;
  }

  let rpcError = null;

   
  if (client?.rpc){
    try{
      const rpcResult = await client.rpc(
        "set_organization_subscription",
        {
          p_organization_id:organizationId,
          p_subscribed:Boolean(subscribed)
        }
      );

      if (!rpcResult?.error){
        return true;
      }

      rpcError = rpcResult.error;
    }catch(error){
      rpcError = error;
    }
  }

   
   
  let directResult;

  if (subscribed){
    directResult = await client
      .from("profile_organization_subscriptions")
      .upsert(
        {
          profile_id:authenticatedProfileId,
          organization_id:organizationId
        },
        {
          onConflict:"profile_id,organization_id"
        }
      );
  }else{
    directResult = await client
      .from("profile_organization_subscriptions")
      .delete()
      .eq("profile_id",authenticatedProfileId)
      .eq("organization_id",organizationId);
  }

  if (!directResult?.error){
    return true;
  }

  const detail = [
    rpcError?.message,
    directResult.error?.message
  ].filter(Boolean).join(" | ");

  const error = new Error(
    detail ||
    "Organization subscription write failed."
  );

  error.code =
    directResult.error?.code ||
    rpcError?.code ||
    "ORG_SUBSCRIPTION_WRITE_FAILED";

  error.rpcError = rpcError;
  error.directError = directResult.error;

  throw error;
}


function renderProfileOrganizationPicker(){
  const status = document.getElementById("orgSubscriptionsStatus");
  const launch = document.getElementById("orgSubscriptionsLaunchBtn");
  const count = selectedProfileOrganizations().length;

  if (status){
    status.textContent = count
      ? `${count} organization${count === 1 ? "" : "s"} selected.`
      : "Choose organizations to personalize your Profile and updates.";
  }

  if (launch){
    launch.textContent = count
      ? "Add or change organizations"
      : "Choose organizations";
  }
}
async function persistProfileOrganizationSubscriptions(){
  const profileId = String(currentProfile?.id || "");
  if (!profileId || !isSupabaseUuid(profileId)) return false;

  const client = await ensureSupabaseClient();
  const selected = new Set(Array.from(profileOrganizationSubscriptions).filter(isSupabaseUuid));
  const existingResult = await client.from("profile_organization_subscriptions").select("organization_id").eq("profile_id",currentProfile.id);
  if (existingResult.error){
    const compatible = profileOrganizationRegistry.filter(org => isSupabaseUuid(org.id)).map(org => client.rpc("set_organization_subscription",{p_organization_id:org.id,p_subscribed:selected.has(String(org.id))}).then(result => { if (result.error) throw result.error; }));
    await Promise.all(compatible);
    synchronizeOrganizationSubscriptionState(selected);
    return true;
  }
  const existing = new Set((existingResult.data || []).map(row => String(row.organization_id)));
  const changes = [];
  selected.forEach(id => { if (!existing.has(id)) changes.push(persistOrganizationSubscriptionChange(id,true)); });
  existing.forEach(id => { if (!selected.has(id)) changes.push(persistOrganizationSubscriptionChange(id,false)); });
  await Promise.all(changes);
  synchronizeOrganizationSubscriptionState(selected);
  return true;}
function profileOrgSubscriptions(profile){
  if (profile === currentProfile && profileOrganizationRegistry.length) return selectedProfileOrganizations().map(org => org.name).filter(Boolean);
  const raw = profile?.org_subscriptions || profile?.orgSubscriptions || profile?.orgs || "";
  if (Array.isArray(raw)) return raw.map(v => String(v || "").trim()).filter(Boolean);
  return String(raw || "").split(/[;,]/).map(v => v.trim()).filter(Boolean);
}
function renderProfileIdentityDetails(){
  const inline = document.getElementById("profileIdentityDetails");
  const card = document.getElementById("profileIdentityCard");
  const p = currentProfile || {};
  const neighborhood = profileNeighborhood(p) || "Add neighborhood";
  const city = profileCity(p) || "Los Angeles";
  const shul = profileShul(p) || "Add your shul";
  const orgs = profileOrgSubscriptions(p);
  const rows = [["City",city,"city"],["Neighborhood",neighborhood,"pin"],["Synagogue",shul,"shul"]];
  const icons = {city:'<path d="M3 21V8h9v13M12 21V3h9v18M6 12h3m-3 4h3m6-9h3m-3 4h3m-3 4h3M2 21h20"/>',pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',shul:'<path d="M3 21h18M5 21V9l7-6 7 6v12M10 21v-7h4v7"/>'};
  const details = rows.map(([label,value,key]) => `<div class="p29-row"><span class="p29-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icons[key]}</svg></span><span class="p29-label">${label}</span><strong>${escapeHtml(value)}</strong></div>`).join('');
  if (inline) inline.innerHTML = '';
  if (card) card.innerHTML = `<div class="p29-head"><div><small>YOUR COMMUNITY IDENTITY</small><h3>About you</h3></div><button type="button" class="p29-edit" onclick="openProfileEditor()">Edit profile</button></div>${details}<div class="p29-org"><div><strong>Organizations</strong><small>${orgs.length ? `${orgs.length} followed` : 'Find communities you love'}</small></div><button type="button" class="p29-edit" onclick="openOrganizationManager('add')">${orgs.length?'Discover more':'Explore'} →</button></div>`;

}

function refreshProfileUI(){
  const p = currentProfile;
  if (typeof updateHeaderGreeting === "function") updateHeaderGreeting();
  document.getElementById("nameInput").value = p?.name || "";
  document.getElementById("neighborhoodInput").value = p?.neighborhood || "";
  const cityInput = document.getElementById("cityInput"); if (cityInput) cityInput.value = profileCity(p);
  const shulInput = document.getElementById("shulInput"); if (shulInput) shulInput.value = profileShul(p);
  loadProfileOrganizationRegistry();
  document.getElementById("photoInput").value = "";
  document.getElementById("bioInput").value = p?.bio || "";
  document.getElementById("profileHeadline").textContent = p ? "Your profile" : "Create your profile";
  document.getElementById("profileNameTitle").textContent = p?.name || "Welcome";
  void lajtRefreshOwnGoogleBadge(p?.id);
  document.getElementById("profileSub").textContent = p
    ? `${profileNeighborhood(p)} · ${p.synced ? "Synced" : "Not synced"}`
    : "Create a simple profile so you can RSVP, like events, and appear in attendee circles.";
  document.getElementById("profileStatePill").textContent = p ? (p.synced ? "Saved + synced" : "Not synced") : "Google sign-in required";
  setBigAvatar(p?.photo_url, p?.name);
  renderProfileIdentityDetails();

  const saveBtn = document.getElementById("saveProfileBtn"); if(saveBtn) saveBtn.hidden = !p;
  const clearBtn = document.getElementById("clearProfileBtn"); if(clearBtn) clearBtn.hidden = true;
  const formWrap = document.getElementById("profileFormWrap");
  const dash = document.getElementById("profileDashboard");
  if (p){
    formWrap.classList.add("hidden");
    dash.classList.remove("hidden");
    renderProfileDashboard();
    Promise.allSettled([loadUserRsvpsFromSupabase(), loadSavedEventsFromSupabase()]).finally(() => renderProfileDashboard());
  } else {
    formWrap.classList.remove("hidden");
    dash.classList.add("hidden");
  }
}
function openProfileEditor(){
  if (!currentProfile?.synced) { void signInWithGoogleProfile(); return; }
  document.getElementById("profileFormWrap").classList.remove("hidden");
  document.getElementById("profileDashboard").classList.add("hidden");
}


function setGoogleButtonState(state){
  const btn = document.getElementById('googleProfileBtn');
  if (!btn) return;
  if (!btn.dataset.defaultLabel) btn.dataset.defaultLabel = btn.innerHTML;
  btn.disabled = state === 'loading' || state === 'redirecting' || state === 'connected';
  if (state === 'loading') btn.innerHTML = 'Checking Google…';
  else if (state === 'redirecting') btn.innerHTML = 'Redirecting to Google…';
  else if (state === 'connected') btn.innerHTML = 'Google Connected ✓';
  else btn.innerHTML = btn.dataset.defaultLabel;
}
let lajtAuthInitPromise = null;
let lajtProfileSyncPromise = null;
let lajtProfileSyncUser = null;
async function finalizeGoogleAuthIfNeeded(){
  const client = await ensureSupabaseClient();
  if (!client?.auth) throw new Error('Authentication service unavailable');
  const url = new URL(location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const callback = url.searchParams.has('code') || hash.has('access_token') || hash.has('error') || url.searchParams.has('error');
  const callbackError = url.searchParams.get('error_description') || hash.get('error_description') || url.searchParams.get('error') || hash.get('error');
  try {
     
    const {data,error} = await client.auth.getSession();
    if (callbackError) throw new Error(callbackError);
    if (error) throw error;
    if (callback && !data?.session?.user) throw new Error('Google returned without a valid session. Check redirect configuration and retry.');
    window.__lajtGoogleAuthJustCompleted = !!(callback && data?.session?.user);
    return data?.session?.user || null;
  } finally {
    localStorage.removeItem('lajt_google_auth_pending');
    if (callback) {
      ['code','state','error','error_code','error_description'].forEach(k=>url.searchParams.delete(k));
      if (hash.has('access_token') || hash.has('error') || hash.has('refresh_token')) url.hash='';
      history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    }
  }
}
function googleRedirectUrl(){
  if (!/^https?:$/.test(location.protocol)) throw new Error('Google sign-in requires a hosted website');
  return location.origin + location.pathname;
}

async function sendWelcomeEmailOnce(user){
  if (!user?.id || !user?.email) return { ok:false, skipped:true };
  const localKey = `lajt_welcome_email_v1_${user.id}`;
  if (localStorage.getItem(localKey) === 'sent') return { ok:true, already_sent:true };
  const client = await ensureSupabaseClient();
  const { data } = await client.auth.getSession();
  const accessToken = data?.session?.access_token;
  if (!accessToken) throw new Error('No authenticated session for welcome email');
  const response = await fetch(`${SUPABASE_URL}/functions/v1/send-welcome-email`, {
    method:'POST',
    headers:{
      apikey:SUPABASE_KEY,
      Authorization:`Bearer ${accessToken}`,
      'Content-Type':'application/json'
    },
    body:JSON.stringify({ name:user.user_metadata?.full_name || user.user_metadata?.name || currentProfile?.name || 'there' })
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error || `Welcome email failed (${response.status})`);
  localStorage.setItem(localKey, 'sent');
  return { ok:true, ...payload };
}
function closeGoogleSignupSuccess(){
  document.getElementById('lajtAuthSuccessOverlay')?.remove();
  document.body.classList.remove('modal-open');
}
function showGoogleSignupSuccess(user, emailResult){
   
  if(document.getElementById('lajtAuthSuccessOverlay')) closeGoogleSignupSuccess();
}
async function inviteThreeFriendsAfterGoogleAuth(ev){
  if (ev?.preventDefault) ev.preventDefault();
  closeGoogleSignupSuccess();
  return inviteViaWhatsAppFromFindFriends(ev);
}
window.closeGoogleSignupSuccess = closeGoogleSignupSuccess;
window.inviteThreeFriendsAfterGoogleAuth = inviteThreeFriendsAfterGoogleAuth;

async function upsertProfileFromGoogleUser(user){
  if (!user?.id) return null;
  if (lajtProfileSyncPromise && lajtProfileSyncUser === user.id) return lajtProfileSyncPromise;
  if (lajtProfileSyncPromise) await lajtProfileSyncPromise.catch(()=>{});
  lajtProfileSyncUser = user.id;
  const work = syncGoogleProfile(user);
  lajtProfileSyncPromise = work;
  try { return await work; } finally { if (lajtProfileSyncPromise === work) lajtProfileSyncPromise = null; }
}
async function syncGoogleProfile(user){
  if (!user) return null;
  const metadata = user.user_metadata || {};
  const client = await ensureSupabaseClient();
  let backend = null;
  let backendReadFailed = false;
  try{
    const result = await client.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (result.error) throw result.error;
    backend = result.data || null;
  }catch(err){
    backendReadFailed = true;
    console.warn("Authenticated Profile sync failure", err);
  }
  const local = String(currentProfile?.id || "") === String(user.id) ? currentProfile : {};
  const pick = (key, fallback = "") => profileValue(backend?.[key]) ?? profileValue(local?.[key]) ?? fallback;
  const googleName = metadata.full_name || metadata.name || metadata.user_name || user.email?.split("@")[0] || "Google User";
  const googlePhoto = metadata.avatar_url || metadata.picture || "";
  const profile = {
    ...local,
    ...(backend || {}),
    id:user.id,
    name:pick("name", googleName),
    neighborhood:pick("neighborhood", ""),
    city:pick("city", ""),
    shul:pick("shul", ""),
    zip_code:pick("zip_code", getUserZip() || ""),
    photo_url:pick("photo_url", googlePhoto),
    bio:pick("bio", ""),
    org_subscriptions:Array.isArray(backend?.org_subscriptions) ? backend.org_subscriptions : (Array.isArray(local?.org_subscriptions) ? local.org_subscriptions : []),
    synced:false,
    email:user.email || backend?.email || local?.email || null
  };
  try{
    if (backendReadFailed) throw new Error("Existing backend Profile could not be read safely");
    const saved = backend || await persistAuthenticatedProfile(profile);
    Object.assign(profile, saved || {});
    profile.synced = true;
  }catch(err){
    console.warn("Authenticated Profile sync failure", err);
    showToast("Google signed in, but profile creation failed. Please retry.");
    currentProfile = null; localStorage.removeItem(PROFILE_STORAGE_KEY); refreshProfileUI(); setGoogleButtonState("idle"); return null;
  }
  saveLocalProfile(profile);
  await loadProfileOrganizationRegistry(true);
  refreshProfileUI();
  if (typeof loadFriendBackendData === "function") loadFriendBackendData().then(() => renderNetworkTab());
  if (typeof loadUserRsvpsFromSupabase === "function") Promise.allSettled([loadUserRsvpsFromSupabase(), loadSavedEventsFromSupabase()]).finally(() => renderProfileDashboard());
  setGoogleButtonState("connected");
  if(profile.synced) { await window.lajtV7211CompleteProfile?.(user.id); void processPendingInviteFlow(); }
  if (window.__lajtGoogleAuthJustCompleted){
    let welcomeResult = { ok:false };
    try{ welcomeResult = await sendWelcomeEmailOnce(user); }catch(_){ }
    showGoogleSignupSuccess(user, welcomeResult);
    window.__lajtGoogleAuthJustCompleted = false;
  }
  return profile;
}
async function initGoogleAuthProfile(){
  if (window.LAJT_V3.localPreview) { setGoogleButtonState("idle"); return; }
  if (lajtAuthInitPromise) return lajtAuthInitPromise;
  lajtAuthInitPromise = (async()=>{
    setGoogleButtonState('loading');
    try {
      const user = await finalizeGoogleAuthIfNeeded();
      setGoogleButtonState(user ? 'connected' : 'idle');
      if (user) await upsertProfileFromGoogleUser(user);
      else if (currentProfile) { currentProfile=null; localStorage.removeItem(PROFILE_STORAGE_KEY); refreshProfileUI(); }
    } catch(err) {
      console.warn('Google authentication initialization',err);
      const client=await ensureSupabaseClient().catch(()=>null);
      const result=await client?.auth?.getSession().catch(()=>null);
      setGoogleButtonState(result?.data?.session?.user?'connected':'idle');
      showToast('Google sign-in: '+(err.message || 'Unable to restore session'));
    }
  })();
  try { return await lajtAuthInitPromise; } finally { lajtAuthInitPromise=null; }
}

async function signInWithGoogleProfile(){
  if (window.LAJT_V3.localPreview) { showToast("Google sign-in is disabled in preview mode. Open the production URL to sign in."); return false; }
  try{
    setGoogleButtonState('redirecting');
    const client = await ensureSupabaseClient();
    if (!client?.auth?.signInWithOAuth){
      setGoogleButtonState('idle');
      showToast('Google sign-in is not available yet');
      return false;
    }
    localStorage.setItem('lajt_google_auth_pending','1');
    const {data,error} = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: googleRedirectUrl(),
        queryParams: { prompt: 'select_account' }
      }
    });
    if (error) throw error;
    if (!data?.url) throw new Error('No Google authorization URL returned');
  }catch(err){
    localStorage.removeItem('lajt_google_auth_pending');
    console.error('Google sign-in failed', err);
    setGoogleButtonState('idle');
    showToast('Google sign-in failed: '+(err.message || 'Please retry'));
  }
  return false;
}

async function signOutGoogleProfile(){
  const dashboardLogoutBtn = document.getElementById('googleProfileLogoutBtn');
  try{
    if (dashboardLogoutBtn){
      dashboardLogoutBtn.disabled = true;
      dashboardLogoutBtn.textContent = 'Logging out…';
    }
    const client = await ensureSupabaseClient();
    if (!client?.auth?.signOut) throw new Error('Google logout is not available yet');

    


    localStorage.removeItem('lajt_google_auth_pending');

    const { error } = await client.auth.signOut();
    if (error) throw error;

    currentProfile = null;
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    setGoogleButtonState('idle');
    refreshProfileUI();
    if (typeof window.renderEventbriteTicketCard === 'function') window.renderEventbriteTicketCard();
    showToast('Logged out of Google');
  }catch(err){
    console.error('Google logout failed', err);
    showToast('Google logout failed');
    if (currentProfile){
      const client = await ensureSupabaseClient().catch(() => null);
      const session = client?.auth?.getSession ? (await client.auth.getSession().catch(() => ({data:{session:null}})))?.data?.session : null;
      if (session?.user){
        currentProfile = { ...currentProfile, synced:true };
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(currentProfile));
      }
    }
  }finally{
    if (dashboardLogoutBtn){
      dashboardLogoutBtn.disabled = false;
      dashboardLogoutBtn.textContent = 'Log out';
    }
    try{ refreshProfileUI(); }catch(_){ }
  }
  return false;
}
window.signOutGoogleProfile = signOutGoogleProfile;



async function loadMemberCount(){
  try{
    const res = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/profiles?select=id&name=not.is.null`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
        Prefer: "count=exact"
      }
    });
    const range = res.headers.get("content-range") || "";
    let total = 0;
    const match = range.match(/\/(\d+)$/);
    if (match) total = Number(match[1] || 0);
    else {
      const rows = await res.json().catch(() => []);
      total = Array.isArray(rows) ? rows.length : 0;
    }
    const networkBadge = document.getElementById("networkUserCountBadge");
    if (networkBadge) networkBadge.textContent = `${total} Users`;
  }catch(e){
    const networkBadge = document.getElementById("networkUserCountBadge");
    if (networkBadge) networkBadge.textContent = `Users: —`;
  }
}

async function handleSaveProfile(){
  const authClient = await ensureSupabaseClient().catch(()=>null);
  const authResult = await authClient?.auth?.getUser().catch(()=>null);
  const authUser = authResult?.data?.user;
  if (!authUser || authResult?.error) { showToast("Sign in with Google to create a profile"); return signInWithGoogleProfile(); }
  if (currentProfile?.id !== authUser.id) { await upsertProfileFromGoogleUser(authUser); }

  const name = document.getElementById("nameInput").value.trim();
  const neighborhood = document.getElementById("neighborhoodInput").value.trim();
  const city = (document.getElementById("cityInput")?.value || "").trim();
  const shul = (document.getElementById("shulInput")?.value || "").trim();
  const org_subscriptions = selectedProfileOrganizations().map(org => org.name).filter(Boolean);
  const photoFile = document.getElementById("photoInput").files[0];
  const bio = document.getElementById("bioInput").value.trim();
  if (!name){
    const nameEl = document.getElementById("nameInput");
    if (nameEl){ nameEl.classList.add("input-error"); setTimeout(() => nameEl.classList.remove("input-error"),600); nameEl.focus(); }
    showToast("A display name is required");
    return;
  }
  const profile = {...(currentProfile || {}),id:authUser.id,name,neighborhood,city,shul,org_subscriptions,zip_code:currentProfile?.zip_code || getUserZip() || "",photo_url:currentProfile?.photo_url || "",bio,synced:false};
  const authenticated = isSupabaseUuid(profile.id);
  if (photoFile){
    const ext = (photoFile.name.split(".").pop() || "jpg").toLowerCase();
    const storagePath = `${profile.id}.${ext}`;
    try{
      if (authenticated){
        const client = await ensureSupabaseClient();
        const upload = await client.storage.from(PROFILE_BUCKET).upload(storagePath,photoFile,{upsert:true});
        if (upload.error) throw upload.error;
        profile.photo_url = client.storage.from(PROFILE_BUCKET).getPublicUrl(storagePath).data.publicUrl;
      }else{
        const uploadRes = await fetch(`${SUPABASE_URL}/storage/v1/object/${PROFILE_BUCKET}/${storagePath}`,{method:"POST",headers:{apikey:SUPABASE_KEY,Authorization:`Bearer ${SUPABASE_KEY}`,"x-upsert":"true"},body:photoFile});
        if (!uploadRes.ok) throw new Error("Photo upload failed");
        profile.photo_url = `${SUPABASE_URL}/storage/v1/object/public/${PROFILE_BUCKET}/${storagePath}`;
      }
    }catch(err){ showToast("Photo upload failed — create the profile-photos bucket in Supabase Storage"); }
  }
  try{
    const saved = await persistAuthenticatedProfile(profile);
    Object.assign(profile,saved || {});
    profile.synced = true;
    saveLocalProfile(profile);
  }catch(err){
    console.warn("Authenticated Profile sync failure",err);
    showToast("Profile not saved — please retry");
    refreshProfileUI();
    return;  }
  try{
    await persistProfileOrganizationSubscriptions();
  }catch(err){
    console.warn("Organization subscription persistence failure",err);
    showToast("Profile saved, but organization subscriptions could not sync");
  }
  refreshProfileUI();
  renderTonightTab();
  loadMemberCount();
  loadFriendBackendData().then(() => renderNetworkTab());
  if (profile.synced) { showToast("Profile saved to Supabase"); await window.lajtV7211CompleteProfile?.(profile.id); void processPendingInviteFlow(); }
}
function clearProfile(){
  localStorage.removeItem(PROFILE_STORAGE_KEY);
  currentProfile = null;
  refreshProfileUI();
  renderTonightTab();
  showToast("Local profile cleared");
}


function attendeeInfo(eventId){
  return getSocialSnapshot(eventId);
}
function getFriendGoingProfilesForEvent(eventId){
  const me = String(currentProfile?.id || "");
  const friendIds = (typeof getAcceptedFriendIdsForCurrentProfile === "function" ? getAcceptedFriendIdsForCurrentProfile() : []).map(String);
  if (!me || !friendIds.length) return [];
  const ids = Array.from(new Set((((countsByEvent[String(eventId)] || {}).profileIds) || []).map(String)));
  return ids.filter(id => id !== me && friendIds.includes(id)).map(id => profilesById[String(id)] || { id, name: "Friend" });
}

function buildRecentFriendActivity(limit){
  const max = Number(limit || 4);
  const rows = [];
  const seen = new Set();
  (friendActivityLog || []).forEach(item => {
    const key = `${item.type}|${item.body}|${item.event_id || ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push(item);
  });
  const friendIds = (typeof getAcceptedFriendIdsForCurrentProfile === "function" ? getAcceptedFriendIdsForCurrentProfile() : []).map(String);
  if (friendIds.length){
    friendRequestsCache.filter(req => String(req.status || "") === "accepted").forEach(req => {
      const fromId = String(req.from_profile_id || "");
      const toId = String(req.to_profile_id || "");
      const me = String(currentProfile?.id || "");
      if (fromId !== me && toId !== me) return;
      const otherId = fromId === me ? toId : fromId;
      const friend = profilesById[otherId] || {};
      rows.push({ id: `accepted_${req.id}`, type: "accepted", body: `${friend.name || "Someone"} accepted your friend request.`, created_at: req.updated_at || req.created_at || new Date().toISOString() });
    });
  }
  return rows.sort((a,b) => safeTimeMs(b.created_at, 0) - safeTimeMs(a.created_at, 0)).slice(0, max);
}
function renderSocialHomepageStack(){
  const mount = document.getElementById("socialHomepageStack");
  if (!mount) return;
  const goingWeek = (allEvents || []).filter(e => {
    const ms = safeTimeMs(e?.start_time, -1);
    return ms >= Date.now() && ms <= Date.now() + 7*86400000;
  }).reduce((n,e) => n + Number(countsByEvent?.[String(e.id)]?.rsvps || 0), 0);
  const realFriendsGoing = (typeof getAcceptedFriendIdsForCurrentProfile === "function" ? getAcceptedFriendIdsForCurrentProfile() : []).length;
  const pendingRequests = (typeof getPendingIncomingFriendRequests === "function" ? getPendingIncomingFriendRequests().length : 0);
  const pulse = [];
  if (goingWeek > 0) pulse.push(`${goingWeek} RSVPs across this week`);
  if (realFriendsGoing > 0) pulse.push(`${realFriendsGoing} friends in your circle`);
  if (pendingRequests > 0) pulse.push(`${pendingRequests} new friend requests waiting`);
  const trending = (allEvents || []).slice().sort((a,b) => Number(countsByEvent?.[String(b.id)]?.rsvps || 0)-Number(countsByEvent?.[String(a.id)]?.rsvps || 0))[0];
  if (trending && Number(countsByEvent?.[String(trending.id)]?.rsvps || 0) > 0) pulse.push(`Trending tonight: ${trending.title || "Event"}`);
  const pulseHtml = pulse.length ? pulse.map(t => `<div class="social-pill">${escapeHtml(t)}</div>`).join("") : `<div class="person-sub">Add friends and RSVP to events to see your community pulse.</div>`;

  const myId = String(currentProfile?.id || "");
  const people = Object.values(profilesById || {}).filter(p => String(p?.id || "") !== myId).slice(0,3);
  const peopleHtml = people.length ? people.map(p => `
    <div class="person-item">
      ${profileAvatarUrl(p) ? `<div class="network-avatar"><img src="${escapeHtml(profileAvatarUrl(p))}" alt=""></div>` : `<div class="network-avatar">${escapeHtml(getInitials(profileDisplayName(p)))}</div>`}
      <div class="person-meta"><div class="person-name">${escapeHtml(profileDisplayName(p))}</div><div class="person-sub">${escapeHtml(p.neighborhood || p.region || "Los Angeles")}</div></div>
      ${friendActionButtonMarkup(p.id)}
    </div>`).join("") : `<div class="person-sub">Create your profile to find people going to the same events.</div>`;

  const activity = buildRecentFriendActivity(3);
  const activityHtml = activity.length ? activity.map(a => `<div class="person-item"><div class="network-avatar">•</div><div class="person-meta"><div class="person-sub">${escapeHtml(a.body || "")}</div></div></div>`).join("") : `<div class="person-sub">Add friends to see what they’re going to.</div>`;

  mount.innerHTML = `
    <div class="social-card"><h3>Community Pulse</h3><div class="social-pills">${pulseHtml}</div></div>
    <div class="social-card"><h3>Find Your People</h3><div class="people-row">${peopleHtml}</div></div>
    <div class="social-card"><h3>Friend Activity</h3><div class="people-row">${activityHtml}</div></div>
    <div class="social-card"><h3>Looking for plans?</h3><div class="social-cta-row"><button class="btn-secondary" onclick="showTonightView()">Find events tonight</button><button class="btn-secondary" onclick="showNetworkView()">See who’s going</button><button class="btn-secondary" onclick="return addFriendViaWhatsapp(event)">Invite a friend</button></div></div>
  `;
}



function fbHomeAvatar(profile, cls){
  const p = profile || {};
  const name = profileDisplayName(p);
  const avatar = profileAvatarUrl(p);
  const klass = cls || 'fb-avatar';
  return avatar
    ? `<div class="${klass}"><img src="${escapeHtml(avatar)}" alt=""></div>`
    : `<div class="${klass}">${escapeHtml(getInitials(name || 'LA'))}</div>`;
}
function fbHomeEventImage(event, cls){
  const klass = cls || 'fb-event-mini-img';
  const resolved = (typeof resolveEventCardImage === 'function')
    ? resolveEventCardImage(event || {})
    : { src: (event?.image_url || event?.image || event?.flyer_url || ''), source: 'real' };
  const fallback = (typeof eventPlaceholderImage === 'function') ? eventPlaceholderImage(event || {}) : '';
  const src = resolved?.src || fallback || '';
  if (!src) return `<div class="${klass} placeholder">✦</div>`;
  return `<img class="${klass}" src="${escapeHtml(src)}" data-placeholder-src="${escapeHtml(fallback || src)}" data-image-source="${escapeHtml(resolved?.source || 'placeholder')}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous">`;
}
function fbHomePopularEvents(limit){
  const now = Date.now();
  return (Array.isArray(allEvents) ? allEvents : [])
    .filter(e => safeTimeMs(e?.start_time, 0) >= now)
    .slice()
    .sort((a,b) => {
      const ar = Number(countsByEvent?.[String(a?.id)]?.rsvps || a?.rsvp_count || a?.official_rsvp_count || 0);
      const br = Number(countsByEvent?.[String(b?.id)]?.rsvps || b?.rsvp_count || b?.official_rsvp_count || 0);
      if (br !== ar) return br - ar;
      return safeTimeMs(a?.start_time, 0) - safeTimeMs(b?.start_time, 0);
    })
    .slice(0, limit || 5);
}
function fbHomeFriendIds(){
  try{ return (typeof getAcceptedFriendIdsForCurrentProfile === 'function' ? getAcceptedFriendIdsForCurrentProfile() : []).map(String); }
  catch(_){ return []; }
}
function fbHomeBuildActivity(limit){return buildRecentFriendActivity(limit).map(x=>({...x,profile:profilesById[x.profile_id],event:allEvents.find(e=>e.id===x.event_id)}));}

function fbHomeGoingPeopleStrip(event, rsvpCount){
  try{
    const eventId = String(event?.id || '');
    const ids = Array.from(new Set(((countsByEvent?.[eventId]?.profileIds) || []).map(String))).filter(Boolean);
    const people = ids.map(id => (profilesById || {})[id] || (String(currentProfile?.id || '') === id ? currentProfile : null)).filter(Boolean).slice(0, 4);
    const fallbackCount = Number(rsvpCount || event?.rsvp_count || event?.official_rsvp_count || 0);
    if (!people.length){
      if (fallbackCount > 0){
        return `<div class="fb-going-strip"><div class="fb-going-faces"><span class="fb-going-face">✓</span></div><div class="fb-going-copy"><strong>${fallbackCount}</strong> ${fallbackCount === 1 ? 'person is' : 'people are'} going</div></div>`;
      }
      return `<div class="fb-going-strip"><div class="fb-going-faces"><span class="fb-going-face">+</span></div><div class="fb-going-copy">Be the first in your circle to go</div></div>`;
    }
    const faces = people.slice(0,3).map(p => {
      const avatar = profileAvatarUrl(p);
      const name = profileDisplayName(p);
      return avatar
        ? `<span class="fb-going-face"><img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}"></span>`
        : `<span class="fb-going-face">${escapeHtml(getInitials(name || 'LA'))}</span>`;
    }).join('');
    const names = people.slice(0,2).map(p => profileDisplayName(p)).filter(Boolean);
    const extra = Math.max(0, fallbackCount - names.length);
    const text = names.length
      ? `<strong>${escapeHtml(names.join(', '))}</strong>${extra > 0 ? ` + ${extra} more` : ''} ${fallbackCount === 1 ? 'is' : 'are'} going`
      : `<strong>${fallbackCount || people.length}</strong> people are going`;
    return `<div class="fb-going-strip"><div class="fb-going-faces">${faces}</div><div class="fb-going-copy">${text}</div></div>`;
  }catch(_){ return ''; }
}

function fbHomeActivityRow(row){
  const event = row.event || null;
  const eventId = String(event?.id || '');
  const profile = row.profile || null;
  const name = profile ? profileDisplayName(profile) : 'Jewish LA';
  const avatar = profile ? fbHomeAvatar(profile) : `<div class="fb-avatar">LA</div>`;
  const rsvpCount = event ? Number(countsByEvent?.[eventId]?.rsvps || event?.rsvp_count || event?.official_rsvp_count || 0) : 0;
  const shareUrl = event ? whatsAppShareUrl(event) : '#';
  const meta = event
    ? `${escapeHtml(profileNeighborhood(profile) || event.region || 'Los Angeles')} · ${escapeHtml(event.category || 'Community')}`
    : escapeHtml(formatNotificationTime(row.created_at || new Date().toISOString()));
  const actionVerb = row.type === 'popular' ? 'is trending in the community' : (row.text || 'is going to');
  const line = row.body
    ? escapeHtml(row.body)
    : `<strong>${escapeHtml(name)}</strong> ${escapeHtml(actionVerb)}${event ? ` <strong>${escapeHtml(lajtDisplayTitle(event.title || 'an event'))}</strong>` : ''}`;
  const eventMini = event ? `<div class="fb-event-mini" onclick="event.stopPropagation(); openEventModal('${escapeHtml(eventId)}'); return false;">
    ${fbHomeEventImage(event)}
    <div class="fb-event-mini-body">
      <div class="fb-event-mini-title">${escapeHtml(lajtDisplayTitle(event.title || 'Event'))}</div>
      <div class="fb-event-mini-meta">${escapeHtml(formatDate(event.start_time || event.starts_at))} · ${escapeHtml(event.location || event.region || 'Los Angeles')}</div>
      <div class="fb-event-mini-actions">
        <button class="fb-mini-btn going" onclick="event.stopPropagation(); return handleGoing('${escapeHtml(eventId)}', this)">I’m going</button>
        <button class="fb-mini-btn" onclick="event.stopPropagation(); openEventModal('${escapeHtml(eventId)}'); return false;">Details</button>
      </div>
    </div>
  </div>` : '';
  return `<article class="fb-activity-row" ${eventId ? `onclick="openEventModal('${escapeHtml(eventId)}')"` : ''}>
    <div class="fb-post-head">
      ${avatar}
      <div class="fb-post-author">
        <div class="fb-post-name">${escapeHtml(name)}</div>
        <div class="fb-post-meta">${meta}</div>
      </div>
    </div>
    <div class="fb-activity-copy">
      <div class="fb-activity-line">${line}</div>
      ${eventMini}
      ${event ? fbHomeGoingPeopleStrip(event, rsvpCount) : ''}
      <div class="fb-post-actions">
        <button class="fb-post-action" onclick="event.stopPropagation();${eventId ? `return handleGoing('${escapeHtml(eventId)}', this)` : 'return false'}">✓ Going</button>
        <button class="fb-post-action" onclick="event.stopPropagation();${eventId ? `openEventModal('${escapeHtml(eventId)}');` : ''}return false;">Details</button>
        <button class="fb-post-action" onclick="event.stopPropagation();${eventId ? `window.open('${escapeHtml(shareUrl)}','_blank');` : ''}return false;">Share</button>
      </div>
    </div>
  </article>`;
}
function renderFacebookInspiredHome(){
  const mount = document.getElementById('facebookInspiredHome');
  if (!mount) return;
  try{
    ['theMoveWrap','hoodHeatRow','fomoStripWrap','happeningSoonWrap','featuredTonightWrap'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
  }catch(_){ }
  const my = currentProfile || {};
  const friendIds = fbHomeFriendIds();
  const activity = fbHomeBuildActivity(5);
  const popular = fbHomePopularEvents(3);
  const pending = typeof getPendingIncomingFriendRequests === 'function' ? getPendingIncomingFriendRequests().length : 0;
  const activityHtml = activity.length
    ? activity.map(fbHomeActivityRow).join('')
    : `<div class="fb-empty-social"><strong>Your community feed is ready.</strong><br>Add friends or tap “I’m going” on an event to see live plans here.</div>`;
  const quickPick = popular[0];
  const quickPickHtml = quickPick ? fbHomeActivityRow({ type:'popular', profile:null, event:quickPick, created_at:quickPick.start_time, sort:0, text:'is trending in the community' }) : '';
  mount.innerHTML = `
    <div class="fb-social-composer">
      ${fbHomeAvatar(my, 'fb-composer-avatar')}
      <div class="fb-composer-main" onclick="showNetworkView();return false;">
        <div class="fb-composer-title">See where your people are going</div>
        <div class="fb-composer-sub">A live feed of friends, RSVPs, and the best Jewish LA plans — event listings continue below.</div>
      </div>
      <button class="fb-composer-btn" onclick="showNetworkView();return false;">Friends${pending ? ` · ${pending}` : ''}</button>
    </div>
    <div class="fb-feed-grid">
      <div class="fb-feed-titlebar"><h2>Community feed</h2><span>Live</span></div>
      <div class="fb-activity-list">${activityHtml}${quickPickHtml && activity.length < 2 ? quickPickHtml : ''}</div>
    </div>`;
}
function premiumAttendeeStrip(eventId, opts){
  const options = opts || {};
  const ids = Array.from(new Set(((countsByEvent[String(eventId)]?.profileIds) || []).map(String)));
  const profiles = ids.map(id => profilesById[String(id)]).filter(Boolean);
  if (!profiles.length) return `<div class="premium-attendee-strip"><div class="premium-attendee-label">Who’s going</div><div class="premium-attendee-empty">No LAJT friends are marked going yet.</div></div>`;
  const visible = profiles.slice(0, options.limit || 6);
  const chips = visible.map(p => {
    const name = profileDisplayName(p);
    const avatar = profileAvatarUrl(p);
    const avatarHtml = avatar
      ? `<span class="premium-attendee-avatar"><img src="${escapeHtml(avatar)}" alt=""></span>`
      : `<span class="premium-attendee-avatar">${escapeHtml(getInitials(name || "LA"))}</span>`;
    return `<span class="premium-attendee-chip">${avatarHtml}<span class="premium-attendee-name">${escapeHtml(name)}</span></span>`;
  }).join("");
  const more = profiles.length > visible.length
    ? `<span class="premium-attendee-chip premium-attendee-more">+${profiles.length - visible.length} more</span>`
    : "";
  return `<div class="premium-attendee-strip"><div class="premium-attendee-label">Who’s going</div><div class="premium-attendee-scroll">${chips}${more}</div></div>`;
}




const QUICK_FILTER_KEYWORDS = {
  all: [],
  holiday: ["holiday","passover","pesach","seder","matzah","haggadah","hag","purim","shabbat","havdalah","jewish holiday"],
  shabbat: ["shabbat","friday night","kabbalat","havdalah","kiddush","shabbos","shabbos dinner"],
  social: ["social","mixer","party","happy hour","networking","singles","hang","meet people","cocktail","rooftop","game night","watch party"],
  learning: ["learning","class","discussion","series","workshop","study","torah","lecture","panel","text study","education"],
  outdoors: ["outdoors","hike","beach","picnic","park","run","walk","nature"],
  music: ["music","concert","jam","band","sound","singing","live music"],
  wellness: ["wellness","healing","meditation","yoga","mental health","therapy","mindfulness","sound bath"],
  food: ["food","dinner","brunch","supper","meal","seder","tasting","wine","snacks"],
  youngadults: ["young adult","young professionals","yjp","20s","30s","young jews","next gen","young leadership"]
};



function animateFeedRefresh(){
  const feedEl = document.getElementById("feed");
  const statusText = document.getElementById("statusText");
  if (!feedEl) return;

  feedEl.classList.remove("feed-refresh-enter");
  feedEl.classList.add("feed-refreshing");

  setTimeout(() => {
    feedEl.classList.remove("feed-refreshing");
    void feedEl.offsetWidth;
    feedEl.classList.add("feed-refresh-enter");
    if (statusText){
      statusText.classList.remove("feed-status-pulse");
      void statusText.offsetWidth;
      statusText.classList.add("feed-status-pulse");
      setTimeout(() => statusText.classList.remove("feed-status-pulse"), 500);
    }
    feedEl.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => feedEl.classList.remove("feed-refresh-enter"), 520);
  }, 210);
}

function activeFilterLabel(){
  const map = {all:"All events", tonight:"Tonight", free:"Free", westside:"Westside", "20s/30s":"20s/30s", shabbat:"Shabbat", outdoors:"Outdoors", social:"Social", learning:"Learning", music:"Music"};
  return map[activeQuickFilter] || "All events";
}
function getEventDate(event){
  if (!event?.start_time) return null;
  const d = new Date(event.start_time);
  return Number.isNaN(d.getTime()) ? null : d;
}
function dayStart(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function dayKeyFromDate(d){ return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function buildCommunityFeedDays(){
  const now = new Date();
  const days = [];
  for (let i=0; i<14; i++){
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    days.push({
      key: i === 0 ? 'tonight' : `day:${dayKeyFromDate(d)}`,
      label: i === 0 ? 'Tonight' : d.toLocaleDateString(undefined,{weekday:'short'}),
      kind: i === 0 ? 'today' : 'day',
      dateKey: dayKeyFromDate(d),
      date: d
    });
  }
  return days;
}
function isEventInCommunityFeedDay(event, selectedDay){
  const d = getEventDate(event);
  if (!d) return false;
  const now = new Date();
  const today = dayStart(now);
  const eventDay = dayStart(d);
  if (selectedDay === 'tonight') return eventDay.getTime() === today.getTime();
  if (selectedDay === 'tomorrow'){
    const t = new Date(today); t.setDate(t.getDate()+1);
    return eventDay.getTime() === t.getTime();
  }
  if (selectedDay === 'weekend'){
    const n = new Date(today);
    const next7 = new Date(today); next7.setDate(next7.getDate()+7);
    return d >= n && d < next7 && [5,6,0].includes(d.getDay());
  }
  if (String(selectedDay || '').startsWith('day:')){
    return dayKeyFromDate(d) === String(selectedDay).slice(4);
  }
  return true;
}
function filterCommunityFeedEventsByDay(events, selectedDay){
  const list = Array.isArray(events) ? events : [];
  return list.filter(e => {
    try { return isEventInCommunityFeedDay(e, selectedDay); }
    catch(_){ return false; }
  });
}
function eventCountForCalendarDay(day){
  const list = Array.isArray(allEvents) ? upcomingOnly(allEvents) : [];
  return list.filter(function(e){
    try { return isEventInCommunityFeedDay(e, day.key); }
    catch(_){ return false; }
  }).length;
}
function calendarLabelForSelected(key){
  const days = buildCommunityFeedDays();
  const found = days.find(d => d.key === key) || days[0];
  if (!found) return 'Upcoming events';
  if (found.key === 'tonight') return 'Tonight';
  const d = found.date || new Date(String(found.dateKey || '').replace(/-/g,'/'));
  try { return d.toLocaleDateString(undefined,{weekday:'long', month:'short', day:'numeric'}); }
  catch(_){ return found.label || 'Selected date'; }
}
function renderCommunityFeedDayPills(){
  const wrap = document.getElementById('communityDayBrowser');
  if (!wrap) return;
  const days = buildCommunityFeedDays();
  if (!days.some(d => d.key === selectedCommunityFeedDay)) selectedCommunityFeedDay = 'tonight';
  const total = Array.isArray(allEvents) ? upcomingOnly(allEvents).length : 0;
  const totalEl = document.getElementById('eventCalendarTotal');
  if (totalEl) totalEl.textContent = String(total);
  const selectedLabel = document.getElementById('eventCalendarSelectedLabel');
  const selectedDay = days.find(d => d.key === selectedCommunityFeedDay) || days[0];
  const selectedCount = selectedDay ? eventCountForCalendarDay(selectedDay) : 0;
  if (selectedLabel){
    const label = calendarLabelForSelected(selectedCommunityFeedDay);
    selectedLabel.innerHTML = `<span><strong>${escapeHtml(label)}</strong> · ${selectedCount} ${selectedCount === 1 ? 'event' : 'events'} below</span><button type="button" class="event-calendar-clear" onclick="window._clearMiniCalendarDate && window._clearMiniCalendarDate()">Next up</button>`;
  }
  wrap.innerHTML = days.map(function(d){
    const count = eventCountForCalendarDay(d);
    const date = d.date || new Date();
    const weekday = d.key === 'tonight' ? 'Today' : date.toLocaleDateString(undefined,{weekday:'short'});
    const dayNum = date.getDate();
    const month = date.toLocaleDateString(undefined,{month:'short'});
    return `<button type="button" class="event-calendar-day${d.key===selectedCommunityFeedDay?' active':''}${count ? '' : ' is-empty'}" data-feed-day="${escapeHtml(d.key)}" aria-label="${escapeHtml(weekday)} ${escapeHtml(month)} ${dayNum}, ${count} events"><span class="event-calendar-weekday">${escapeHtml(weekday)}</span><span class="event-calendar-date">${dayNum}</span><span class="event-calendar-month">${escapeHtml(month)}</span><span class="event-calendar-badge">${count}</span></button>`;
  }).join('');
}
window._clearMiniCalendarDate = function(){
  const days = buildCommunityFeedDays();
  const nextDay = days.find(function(d){ return eventCountForCalendarDay(d) > 0; }) || days[0];
  selectedCommunityFeedDay = nextDay ? nextDay.key : 'tonight';
  window.selectedCommunityFeedDay = selectedCommunityFeedDay;
  activeQuickFilter = 'all';
  window.activeQuickFilter = 'all';
  try { window._activeDateFilter = 'all'; } catch(_) {}
  if(typeof applyCurrentFilters==='function') applyCurrentFilters({ animate:true });
};
function filterEventsByChip(list, chip){
  const items = Array.isArray(list) ? list.slice() : [];
  const now = new Date();
  if (!chip || chip === "all") return items;
  return items.filter(e => {
    const text = `${e.title || ""} ${e.description || ""} ${e.location || ""} ${e.organization || ""} ${e.category || ""} ${e.region || ""}`.toLowerCase();
    const price = `${e.price || ""} ${e.cost || ""}`.toLowerCase();
    if (chip === "tonight"){
      const d = e.start_time ? new Date(e.start_time) : null;
      return d && d.toDateString() === now.toDateString();
    }
    if (chip === "free") return text.includes("free") || price.includes("free") || price.includes("$0");
    if (chip === "westside") return text.includes("westside") || text.includes("santa monica") || text.includes("venice") || text.includes("brentwood") || text.includes("west la") || text.includes("west hollywood");
    if (chip === "20s/30s") return text.includes("20s") || text.includes("30s") || text.includes("young adult") || text.includes("young professionals");
    if (chip === "shabbat") return text.includes("shabbat") || text.includes("seder") || text.includes("passover");
    if (chip === "outdoors") return text.includes("outdoor") || text.includes("outdoors") || text.includes("hike") || text.includes("beach") || text.includes("park") || text.includes("picnic");
    if (chip === "social") return text.includes("social") || text.includes("mixer") || text.includes("happy hour") || text.includes("singles") || text.includes("meetup") || text.includes("party");
    if (chip === "learning") return text.includes("learning") || text.includes("torah") || text.includes("class") || text.includes("lecture") || text.includes("study") || text.includes("shiur");
    if (chip === "music") return text.includes("music") || text.includes("concert") || text.includes("band") || text.includes("dj") || text.includes("live music");
    return true;
  });
}
function getVisibleEvents(query){
  const q = String(query || "").trim();
  let searched = filterEvents(q);
  if (_shabbatActive){
    searched = searched.filter(function(e){
      return safeTimeMs(e.start_time, 0) >= Date.now() && isShabbatLikeEvent(e);
    });
  }
   
  if (window._activeRegionFilter && window._activeRegionFilter !== 'all') {
    searched = window._applyRegionFilter(searched, window._activeRegionFilter);
  }
   
  if (window._activeDateFilter && window._activeDateFilter !== 'all') {
    searched = window._applyDateFilter(searched, window._activeDateFilter);
  }
  const chipFiltered = filterEventsByChip(searched, activeQuickFilter);
  if (q) return dedupeEvents(chipFiltered);
  return dedupeEvents(filterCommunityFeedEventsByDay(chipFiltered, selectedCommunityFeedDay));
}
function getNextUpcomingEvents(limit){
  return upcomingOnly(allEvents || []).slice(0, limit || 5);
}
function getDefaultFeedFallbackEvents(limit){
   
  return getNextUpcomingEvents(limit || 5);
}
function applyCurrentFilters(options){
  const shouldAnimate = !!(options && options.animate);
  const q = document.getElementById("searchInput")?.value || "";
  const statusText = document.getElementById("statusText");
  const filtered = getVisibleEvents(q);
  filteredEvents = Array.isArray(filtered) ? filtered : [];
  let displayEvents = filteredEvents;
  communityFeedFallbackNotice = '';
  const _noQ = !String(q || '').trim();
  const _noF = !activeQuickFilter || activeQuickFilter === 'all';
  if (_noQ && _noF && !filteredEvents.length){
    displayEvents = [];
    const _dayLbl = calendarLabelForSelected ? calendarLabelForSelected(selectedCommunityFeedDay) : (selectedCommunityFeedDay === 'tonight' ? 'tonight' : 'this date');
    communityFeedFallbackNotice = `No events listed for ${_dayLbl} yet. Try another date.`;
  }
  syncEventGlobals();
  renderCommunityFeedDayPills();
  renderHero(displayEvents[0] || getNextUpcomingEvents(1)[0]);
  renderFeed(displayEvents);
  if (statusText) statusText.textContent = communityFeedFallbackNotice ? `${displayEvents.length} loaded · fallback` : `${filteredEvents.length} ${activeFilterLabel().toLowerCase()}${selectedCommunityFeedDay === 'all' ? '' : ' · ' + (selectedCommunityFeedDay === 'tonight' ? 'tonight' : selectedCommunityFeedDay === 'tomorrow' ? 'tomorrow' : selectedCommunityFeedDay === 'weekend' ? 'weekend' : 'day')}`;
   
  if (shouldAnimate && allEvents.length) animateFeedRefresh();
  scheduleOrgNewEventDetection();
}

function parseEventTitleParts(event){
  const rawTitle = String(event?.title || event?.name || "").trim();
  const result = { eventTypeTag: "", organizationName: "", cleanEventTitle: rawTitle };
  if (!rawTitle) return result;

  let remainder = rawTitle;
  const tagMatch = remainder.match(/^\s*\[([^\]]+)\]\s*/);
  if (tagMatch){
    result.eventTypeTag = tagMatch[1].trim();
    remainder = remainder.slice(tagMatch[0].length).trim();
  }

  const splitIndex = remainder.indexOf(" - ");
  if (splitIndex === -1) return result;

  const organizationName = remainder.slice(0, splitIndex).trim();
  const cleanEventTitle = remainder.slice(splitIndex + 3).trim();
  if (organizationName) result.organizationName = organizationName;
  if (cleanEventTitle) result.cleanEventTitle = cleanEventTitle;
  return result;
}
function isGenericOrganizationName(name){
  const normalized = String(name || "").trim().toLowerCase();
  return !normalized || normalized === "la jewish events" || normalized === "community" || normalized === "community event";
}
function getEventOrganizationName(event){
  const explicitName = [event?.organization, event?.org, event?.organizer, event?.source, event?.calendar_name, event?.calendarName]
    .map(value => String(value || "").trim())
    .find(Boolean);
  const parsedName = parseEventTitleParts(event).organizationName;
  if (explicitName && !isGenericOrganizationName(explicitName)) return explicitName;

  return parsedName || explicitName || "Community";
}
function getOrganizationEventDisplayTitle(event){
  return parseEventTitleParts(event).cleanEventTitle || event?.title || event?.name || "Event";
}
function normalizeOrgId(name){
  const base = String(name || "Community")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "community";
}

 
var ORG_LOGO_URLS = {
  'chabad':               'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Chabad_logo.svg/240px-Chabad_logo.svg.png',
  'chabad of westwood':   'https://www.chabadinla.com/templates/articlecmsmanager/images/logo.png',
  'moishe house':         'https://moishehouse.org/wp-content/uploads/2023/01/MH-logo-primary-green.png',
  'ikar':                 'https://www.ikar-la.org/wp-content/uploads/2019/01/ikar-logo.png',
  'yjp':                  'https://yjpla.org/wp-content/uploads/2021/09/YJP-LA-logo.png',
  'yjp la':               'https://yjpla.org/wp-content/uploads/2021/09/YJP-LA-logo.png',
  'hillel':               'https://hillel.org/wp-content/themes/hillel/images/hillel-logo.png',
  'hillel at ucla':       'https://hillelucla.org/wp-content/uploads/2020/05/hillel-logo.png',
  'aish':                 'https://aish.com/wp-content/uploads/2020/07/Aish-Logo.png',
  'sinai temple':         'https://www.sinaitemple.org/wp-content/uploads/2019/01/sinai-logo.png',
  "beit t'shuvah":       'https://beittshuvah.org/wp-content/uploads/2020/01/BT-logo.png',
  'young israel':         'https://youngisrael.org/wp-content/uploads/2019/07/young-israel-logo.png',
  'jcc':                  'https://www.jccla.org/wp-content/uploads/2020/01/jcc-logo.png',
  'jcc of greater la':    'https://www.jccla.org/wp-content/uploads/2020/01/jcc-logo.png',
  'jewish federation':    'https://www.jewishla.org/wp-content/uploads/2020/01/federation-logo.png',
  'moishe house la':      'https://moishehouse.org/wp-content/uploads/2023/01/MH-logo-primary-green.png',
  'pico shul':            'https://www.picoshul.com/wp-content/uploads/2019/01/pico-shul-logo.png',
  'jewish free loan':     'https://jfla.org/wp-content/uploads/2019/01/jfla-logo.png',
  'neveh shalom':         'https://nevehshalom.org/wp-content/uploads/2019/01/ns-logo.png',
  'anshe emes':           'https://ansheemes.com/wp-content/uploads/2020/01/anshe-emes-logo.png',
  'wilshire boulevard temple': 'https://www.wbtla.org/wp-content/uploads/2019/01/wbt-logo.png',
  'temple israel':        'https://www.tioh.org/wp-content/uploads/2019/01/ti-logo.png',
  'leo baeck temple':     'https://www.leobaeck.org/wp-content/uploads/2019/01/lb-logo.png',
  'valley beth shalom':   'https://www.vbs.org/wp-content/uploads/2020/01/vbs-logo.png',
  'milken':               'https://www.milkencommunityschools.org/wp-content/uploads/2020/01/milken-logo.png',
};



 
function orgPlaceholderLogoUrl(org){
  var label = encodeURIComponent(String((org && (org.logoText || org.name)) || 'LA').slice(0,3).toUpperCase());
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#14385a"/><stop offset="1" stop-color="#2d5d9f"/></linearGradient></defs><rect width="120" height="120" rx="60" fill="url(#g)"/><circle cx="86" cy="32" r="28" fill="#e8c26a" opacity=".20"/><circle cx="30" cy="90" r="34" fill="#ffffff" opacity=".08"/><text x="60" y="70" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="800" fill="#fffaf0">' + label + '</text></svg>';
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}
function orgImageMarkup(org){
  org=org||{};
  var name=String(org.name||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  var domains=[['chabad of westwood','chabadinla.com'],['hillel at ucla','hillelucla.org'],['ucla hillel','hillelucla.org'],['fidf','fidf.org'],['friends of the idf','fidf.org'],['american jewish committee','ajc.org'],['ajc','ajc.org'],['anti defamation league','adl.org'],['adl','adl.org'],['moishe house','moishehouse.org'],['mem global','memglobal.org'],['sinai temple','sinaitemple.org'],['ikar','ikar.org'],['yjp','yjpla.org'],['pico shul','picoshul.com'],['jewish federation','jewishla.org'],['jewish free loan','jfla.org'],['wilshire boulevard temple','wbtla.org'],['temple israel of hollywood','tioh.org'],['leo baeck','leobaeck.org'],['valley beth shalom','vbs.org'],['beit t shuvah','beittshuvah.org'],['kehillat maarav','km-synagogue.org'],['kehillat ma arav','km-synagogue.org'],['aish','aish.com'],['hillel','hillel.org'],['chabad','chabad.org']];
  domains.unshift(['westside jewish young professionals','km-synagogue.org'],['westside jews','bethshirshalom.org'],['beth shir shalom','bethshirshalom.org'],['aishlit','aishla.com'],['myaish','aishla.com'],['aish los angeles','aishla.com'],['the light house','thelighthousela.com'],['sola','solajcc.org'],['young jewish professionals','yjplosangeles.com'],['nuroots','jewishla.org'],['jfedla','jewishla.org'],['westside jcc','westsidejcc.org'],['skirball','skirball.org'],['museum of tolerance','museumoftolerance.com'],['ncjw','ncjwla.org'],['simon wiesenthal','wiesenthal.com'],['temple emanuel','templeemanuelbh.com'],['temple isaiah','templeisaiah.com'],['happy minyan','happyminyan.org'],['westwood kehilla','kehilla.org'],['westwood village synagogue','villageshul.org'],['young israel of century city','yicc.org'],['b nai david','bnaidavid.com'],['bais bezalel','chabad.org'],['kehillat israel','kehillatisrael.com'],['chabad of west pico','chabadwestpico.com'],['chabad of santa monica','thechabadnik.org'],['chabad of north beverly hills','beverlyhillschabad.com'],['chabad of pacific palisades','chabadpp.org'],['adamah','adamah.org'],['one table','onetable.org'],['onetable','onetable.org'],['jewish world watch','jww.org'],['chabad online','chabadonline.com']);
  var urls=[]; function add(v){try{var u=new URL(v);if(u.protocol==='https:'&&!urls.includes(u.href))urls.push(u.href)}catch(_){}}
  function domain(v){try{var u=new URL(/^https?:\/\//i.test(v)?v:'https://'+v);if(u.hostname.includes('.')&&!/(^|\.)(instagram\.com|facebook\.com|eventbrite\.com|linktr\.ee|partiful\.com)$/.test(u.hostname))return u.hostname}catch(_){}return ''}
  [org.logo_url,org.logoUrl,org.image_url,org.logo,org.avatar_url,org.image,org.icon_url,org.photo_url,org.thumbnail_url].forEach(add);
  var host=domain(String(org.website_url||org.website||org.websiteUrl||org.url||org.homepage||org.domain||''));
  if(!host){var match=domains.find(function(d){return (' '+name+' ').includes(' '+d[0]+' ')});if(match)host=match[1]}
  if(ORG_LOGO_URLS[name])add(ORG_LOGO_URLS[name]);
  if(host){add('https://www.google.com/s2/favicons?domain='+encodeURIComponent(host)+'&sz=128');add('https://icons.duckduckgo.com/ip3/'+host+'.ico');add('https://'+host+'/favicon.ico')}
  if(!urls.length)return '';
  return '<img src="'+escapeHtml(urls.shift())+'" data-org-next="'+escapeHtml(JSON.stringify(urls))+'" alt="" decoding="async" referrerpolicy="no-referrer" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:white;padding:4px" onerror="var a=JSON.parse(this.dataset.orgNext);if(a.length){this.dataset.orgNext=JSON.stringify(a.slice(1));this.src=a[0]}else{this.remove()}">';
}
function renderOrgLogoHtml(org,width,height){
  return '<div class="orgs-logo" style="position:relative;width:'+(width||56)+'px;height:'+(height||56)+'px;border-radius:12px;overflow:hidden;display:grid;place-items:center;flex-shrink:0;background:#edf2f8;color:#142d49;font-weight:800">'+escapeHtml(orgLogoText(org.name))+orgImageMarkup(org)+'</div>';
}

function orgLogoText(name){
  return String(name || "Community").split(/\s+/).filter(Boolean).map(part => part[0]).join("").slice(0,2).toUpperCase() || "LA";
}
function deriveOrgRegion(events){
  const counts = {};
  (events || []).forEach(event => {
    const raw = event?.region || event?.area || event?.location || "LA Wide";
    const region = String(raw || "LA Wide").trim() || "LA Wide";
    counts[region] = (counts[region] || 0) + 1;
  });
  return Object.keys(counts).sort((a,b) => counts[b] - counts[a])[0] || "LA Wide";
}
function orgCategoryTagsForEvent(event){
  const hay = [event?.event_type, event?.category, event?.title, event?.description, event?.region, event?.area, event?.location]
    .filter(Boolean).join(" ").toLowerCase();
  const tags = [];
  if (/young|20s|30s|yjp|professionals|next gen/.test(hay)) tags.push("Young Professionals");
  if (/shabbat|havdalah|seder|friday night|challah/.test(hay)) tags.push("Shabbat");
  if (/learn|learning|class|torah|study|lecture|speaker|discussion/.test(hay)) tags.push("Learning");
  if (/social|party|mixer|happy hour|network|meetup|dinner|brunch/.test(hay)) tags.push("Social");
  if (/westside|west side|santa monica|venice|brentwood|west la|westwood|beverly hills|pico|fairfax/.test(hay)) tags.push("Westside");
  return tags;
}
function orgSlugFromName(name){
  return normalizeOrgId(name);
}
function buildOrganizationsFromEvents(events){
  const groups = new Map();
  (events || []).forEach(event => {
    if (!event) return;
    const name = getEventOrganizationName(event);
    const id = normalizeOrgId(name);
    if (!groups.has(id)) groups.set(id, { id, normalizedName: String(name || "Community").trim().toLowerCase(), slug: orgSlugFromName(name), name: String(name || "Community").trim() || "Community", events: [] });
    groups.get(id).events.push(event);
  });

  const now = Date.now();
  const organizations = Array.from(groups.values()).map(group => {
    const datedEvents = group.events.filter(event => safeDateValue(event?.start_time));
    const upcomingEvents = (datedEvents.length ? datedEvents.filter(event => safeTimeMs(event?.start_time, -1) >= now) : group.events.slice())
      .sort((a,b) => safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER));
    const tagCounts = {};
    group.events.forEach(event => orgCategoryTagsForEvent(event).forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; }));
    const categoryTags = Object.keys(tagCounts).sort((a,b) => tagCounts[b] - tagCounts[a]).slice(0, 3);
    const region = deriveOrgRegion(group.events);
    const followersEstimate = Math.max(18, group.events.length * 14 + (group.id.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 90));
    const tagText = categoryTags.length ? categoryTags.join(", ").toLowerCase() : "community";
    const lastSeenAt = group.events
      .map(event => safeTimeMs(event?.start_time, 0))
      .filter(Boolean)
      .sort((a,b) => b - a)[0] || now;
    return {
      id: group.id,
      normalizedName: group.normalizedName,
      slug: group.slug,
      name: group.name,
      region,
      categoryTags,
      logoText: orgLogoText(group.name),
      eventCount: group.events.length,
      events: group.events.slice().sort((a,b) => safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER)),
      upcomingEvents,
      lastSeenAt: new Date(lastSeenAt).toISOString(),
      followersEstimate,
      description: `${group.name} hosts ${tagText} events across ${region}.`
    };
  }).sort((a,b) => b.upcomingEvents.length - a.upcomingEvents.length || b.eventCount - a.eventCount || a.name.localeCompare(b.name));
  allOrganizationsCache = organizations;
  return organizations;
}
function orgSearchHaystack(org){
  return [org?.name, org?.normalizedName, org?.slug, org?.region, org?.description, ...(org?.categoryTags || []), ...(org?.events || []).map(event => event?.title || event?.name || "")]
    .join(" ")
    .toLowerCase();
}
function selectFeaturedOrganizations(organizations){
  const followed = new Set(getFollowedOrgIds());
  return (organizations || []).slice().sort((a,b) => {
    const af = followed.has(String(a.id));
    const bf = followed.has(String(b.id));
    if (af !== bf) return af ? -1 : 1;
    if ((b.upcomingEvents?.length || 0) !== (a.upcomingEvents?.length || 0)) return (b.upcomingEvents?.length || 0) - (a.upcomingEvents?.length || 0);
    const aSoon = safeTimeMs(a.upcomingEvents?.[0]?.start_time, Number.MAX_SAFE_INTEGER);
    const bSoon = safeTimeMs(b.upcomingEvents?.[0]?.start_time, Number.MAX_SAFE_INTEGER);
    if (aSoon !== bSoon) return aSoon - bSoon;
    if ((b.eventCount || 0) !== (a.eventCount || 0)) return (b.eventCount || 0) - (a.eventCount || 0);
    return String(a.name || "").localeCompare(String(b.name || ""));
  }).slice(0, 7);
}
function mergeOrganizations(primary, secondary){
  const merged = new Map();
  (primary || []).concat(secondary || []).forEach(org => {
    const key = String(org?.id || normalizeOrgId(org?.name || "")).trim();
    if (!key) return;
    if (!merged.has(key)) merged.set(key, { ...org, id: key, logoText: org?.logoText || orgLogoText(org?.name), events: org?.events || [], upcomingEvents: org?.upcomingEvents || [] });
  });
  return Array.from(merged.values());
}
function backendOrganizationToLocal(row){
  const name = row?.name || row?.normalized_name || row?.slug || "Organization";
  const id = normalizeOrgId(name);
  const categoryTags = Array.isArray(row?.category_tags) ? row.category_tags : [];
  return {
    id,
    normalizedName: row?.normalized_name || String(name).toLowerCase(),
    slug: row?.slug || id,
    name,
    region: row?.region || "LA Wide",
    categoryTags,
    logo_url: row?.logo_url, website_url: row?.website_url || row?.website, image_url: row?.image_url,
    logoText: orgLogoText(name),
    eventCount: Number(row?.event_count || 0),
    events: [],
    upcomingEvents: [],
    lastSeenAt: row?.last_seen_at || row?.updated_at || new Date().toISOString(),
    followersEstimate: Math.max(18, Number(row?.event_count || 0) * 14),
    description: row?.description || `${name} hosts Jewish community events across ${row?.region || "LA"}.`
  };
}
function scheduleBackendOrganizationSearch(query){
  const q = String(query || "").trim();
  if (!q || q === backendOrganizationSearchQuery) return;
  backendOrganizationSearchQuery = q;
  backendOrganizationSearchPromise = (async () => {
    try{
      const client = await ensureSupabaseClient();
      let rows = [];
      if (client?.rpc){
        const { data, error } = await client.rpc("search_organizations", { p_query: q, p_limit: 30 });
        if (error) throw error;
        rows = Array.isArray(data) ? data : [];
      } else {
        const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/search_organizations`, {
          method:"POST",
          headers:{ apikey: SUPABASE_KEY, "Content-Type":"application/json" },
          body: JSON.stringify({ p_query: q, p_limit: 30 })
        });
        if (!resp.ok) throw new Error(await resp.text().catch(() => "search_organizations failed"));
        rows = await resp.json().catch(() => []);
      }
      backendOrganizationSearchResults = (Array.isArray(rows) ? rows : []).map(backendOrganizationToLocal);
      if ((document.getElementById("organizationsSearchInput")?.value || "").trim() === q) renderOrganizationsView();
    }catch(err){
      console.warn("Backend organization search unavailable", err);
      backendOrganizationSearchResults = [];
    }finally{
      if (backendOrganizationSearchQuery === q) backendOrganizationSearchPromise = null;
    }
  })();
}




function orgFollowKey(orgOrId){
  if (orgOrId && typeof orgOrId === "object") return String(orgOrId.id || normalizeOrgId(orgOrId.name || "")).trim();
  return String(orgOrId || "").trim();
}
function getFollowedOrgIds(){
  try{
    const parsed = JSON.parse(localStorage.getItem(ORG_FOLLOWS_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : [];
  }catch(err){ return []; }
}
function saveFollowedOrgIds(ids){
  try{ localStorage.setItem(ORG_FOLLOWS_STORAGE_KEY, JSON.stringify(Array.from(new Set((ids || []).map(String).filter(Boolean))))); }catch(err){}
}
function sourceOrganizationsForFollowLookup(){
  if (Array.isArray(allOrganizationsCache) && allOrganizationsCache.length) return allOrganizationsCache;
  const source = (allEvents && allEvents.length) ? allEvents : readEventsSnapshot();
  return buildOrganizationsFromEvents(source);
}
function findOrganizationForFollow(orgOrId){
  if (orgOrId && typeof orgOrId === "object") return orgOrId;
  const key = orgFollowKey(orgOrId);
  return sourceOrganizationsForFollowLookup().find(org => String(org.id) === key || String(org.name) === key) || { id:key, name:key };
}
async function loadFollowedOrganizations(){
  if (!currentProfile?.id) return getFollowedOrgIds();
  if (!isSupabaseUuid(currentProfile.id)) return getFollowedOrgIds();
  if (orgFollowsLoadedProfileId !== String(currentProfile.id || '')) orgFollowsLoadedFromSupabase = false;
  if (orgFollowsLoadedFromSupabase) return getFollowedOrgIds();
  if (orgFollowsLoadPromise) return orgFollowsLoadPromise;
  orgFollowsLoadPromise = (async () => {
    try{
      const client = await ensureSupabaseClient();
      if (!client?.from) throw new Error("Supabase client unavailable");
      const { data, error } = await client
        .from("organization_follows")
        .select("organization_id, organizations(name, normalized_name, slug)")
        .eq("profile_id", currentProfile.id);
      if (error) throw error;
      const remoteIds = (Array.isArray(data) ? data : [])
        .map(row => row?.organizations?.name || row?.organizations?.normalized_name || row?.organizations?.slug || "")
        .map(name => normalizeOrgId(name))
        .filter(Boolean);
      saveFollowedOrgIds([...getFollowedOrgIds(), ...remoteIds]);
      orgFollowsLoadedFromSupabase = true;
      orgFollowsLoadedProfileId = String(currentProfile.id || '');
      return getFollowedOrgIds();
    }catch(err){
      console.warn("Organization follows Supabase load unavailable; using localStorage fallback", err);
      return getFollowedOrgIds();
    }finally{
      orgFollowsLoadPromise = null;
    }
  })();
  return orgFollowsLoadPromise;
}
function isOrgFollowed(orgOrId){
  return getFollowedOrgIds().includes(orgFollowKey(orgOrId));
}
async function callOrganizationFollowRpc(functionName, org){
  if (!currentProfile?.id) throw new Error("No profile for Supabase organization follow");
  if (!isSupabaseUuid(currentProfile.id)) throw new Error("Local profile cannot be used for Supabase organization follow");
  const orgName = String(org?.name || org?.id || "").trim();
  if (!orgName) throw new Error("Organization name is required");
  const client = await ensureSupabaseClient();
  if (client?.rpc){
    const { error } = await client.rpc(functionName, { p_profile_id: currentProfile.id, p_org_name: orgName });
    if (error) throw error;
    return true;
  }
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${functionName}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_profile_id: currentProfile.id, p_org_name: orgName })
  });
  if (!resp.ok) throw new Error(await resp.text().catch(() => `${functionName} failed`));
  return true;
}
async function followOrg(orgOrId){
  const org = findOrganizationForFollow(orgOrId);
  const key = orgFollowKey(org);
  if (!key) return false;
  saveFollowedOrgIds([...getFollowedOrgIds(), key]);
  if (currentProfile?.id){
    try{
      await callOrganizationFollowRpc("follow_organization", org);
    }catch(err){
      console.warn("Supabase organization follow failed; saved locally", err);
      showToast("Following saved on this device");
    }
  }
  return true;
}
async function unfollowOrg(orgOrId){
  const org = findOrganizationForFollow(orgOrId);
  const key = orgFollowKey(org);
  saveFollowedOrgIds(getFollowedOrgIds().filter(id => id !== key));
  if (currentProfile?.id){
    try{
      await callOrganizationFollowRpc("unfollow_organization", org);
    }catch(err){
      console.warn("Supabase organization unfollow failed; removed locally", err);
      showToast("Unfollow saved on this device");
    }
  }
  return true;
}
function toggleOrgFollow(orgId){
  const org = findOrganizationForFollow(orgId);
  if (isOrgFollowed(org)) unfollowOrg(org).finally(renderOrganizationsView);
  else followOrg(org).finally(renderOrganizationsView);
  renderOrganizationsView();
  return false;
}
function renderOrgFollowButton(org){
  const followed = isOrgFollowed(org);
  return `<button type="button" class="orgs-follow-btn${followed ? ' following' : ''}" onclick="event.stopPropagation();return toggleOrgFollow('${escapeHtml(org?.id || '')}')">${followed ? '✓ Following' : 'Follow'}</button>`;
}
function orgMatchesActiveFilter(org){
  if (!activeOrgFilter || activeOrgFilter === "all") return true;
  if (activeOrgFilter === "subscribed") return isOrgFollowed(org);
  const label = {
    "young-professionals": "Young Professionals",
    shabbat: "Shabbat",
    learning: "Learning",
    social: "Social",
    westside: "Westside"
  }[activeOrgFilter];
  return label ? (org.categoryTags || []).includes(label) : true;
}
function selectOrganization(orgId){
  selectedOrganizationId = String(orgId || "");
  renderOrganizationsView();
}
function toggleOrganizationEvents(orgId){
  const key = String(orgId || "");
  expandedOrgId = (expandedOrgId === key) ? "" : key;
  if (key) selectedOrganizationId = key;
  renderOrganizationsView();
  return false;
}
function focusPopularOrganizations(){
  const el = document.getElementById("popularOrganizationsList");
  if (el){ el.scrollIntoView({ behavior:"smooth", block:"nearest" }); el.focus({ preventScroll:true }); }
  return false;
}
function organizationCardHtml(org){
  const selected = String(selectedOrganizationId || "") === String(org.id || "");
  const category = (org.categoryTags || [])[0] || "Community";
  const logoHtml = renderOrgLogoHtml(org, 56, 56);
  return `<div class="orgs-popular-card${selected ? ' selected' : ''}" onclick="selectOrganization('${escapeHtml(org.id)}')">
    ${logoHtml}
    <div class="orgs-popular-name">${escapeHtml(org.name)}</div>
    <div class="orgs-popular-meta">${escapeHtml(org.region)}<br>${escapeHtml(category)}</div>
    ${renderOrgFollowButton(org)}
  </div>`;
}
function focusUpcomingOrganizations(){
  const el = document.getElementById("orgUpcomingList");
  if (el){ el.scrollIntoView({ behavior:"smooth", block:"nearest" }); el.focus({ preventScroll:true }); }
  return false;
}
function organizationUpcomingEventHtml(event, org){
  const rawKey = String(event?.id || "");
  const key = escapeHtml(rawKey);
  const d = safeDateValue(event?.start_time);
  const dateText = d ? formatDate(event?.start_time) : "Date TBA";
  const locationText = event?.region || event?.area || event?.location || org.region || "LA Wide";
  const img = getEventCardImage(event);
  const fallback = eventPlaceholderImage(event);
  const imageHtml = `<div class="orgs-event-image"><img src="${escapeHtml(img || fallback)}" data-placeholder-src="${escapeHtml(fallback)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous"></div>`;
  const state = eventActionState(rawKey);
  const orgLogoUrl = orgPlaceholderLogoUrl(org);
  const fromAvatarHtml = orgLogoUrl
    ? `<img class="orgs-from-avatar" src="${escapeHtml(orgLogoUrl)}" alt="" loading="lazy" decoding="async">`
    : '';
  return `<div class="orgs-upcoming-row">
    ${imageHtml}
    <div class="orgs-upcoming-main">
      <div class="orgs-from">${fromAvatarHtml}From ${escapeHtml(org.name)}</div>
      <div class="orgs-upcoming-title">${escapeHtml(getOrganizationEventDisplayTitle(event))}</div>
      <div class="orgs-upcoming-meta">${escapeHtml(dateText)}<br>${escapeHtml(locationText)}</div>
      <div class="orgs-upcoming-actions">
        <button type="button" class="orgs-event-btn primary" onclick="event.stopPropagation();openEventModal('${key}')">Details</button>
        ${rawKey ? `<button type="button" class="orgs-event-btn${state.going ? ' active' : ''}" onclick="event.stopPropagation();return handleGoing('${key}',this)">${state.going ? 'Going ✓' : 'RSVP'}</button>` : ""}
      </div>
    </div>
  </div>`;
}
function renderOrganizationEventDropdown(org){
  if (expandedOrgId !== String(org?.id || "")) return "";
  const events = (org?.events && org.events.length ? org.events : org?.upcomingEvents || [])
    .slice()
    .sort((a,b) => safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER));
  if (!events.length) return `<div class="orgs-empty" style="margin-top:10px"><strong>No upcoming events loaded for this organization yet.</strong></div>`;
  const rows = events.map(event => {
    const rawKey = String(event?.id || "");
    const key = escapeHtml(rawKey);
    const parsed = parseEventTitleParts(event);
    const title = getOrganizationEventDisplayTitle(event);
    const dateText = event?.start_time ? formatDate(event.start_time) : "Date TBA";
    const locationText = event?.location || event?.region || event?.area || org?.region || "LA Wide";
    const img = getEventCardImage(event);
    const fallback = eventPlaceholderImage(event);
    const state = eventActionState(rawKey);
    return `<div class="orgs-upcoming-row" style="margin-top:10px">
      <div class="orgs-event-image"><img src="${escapeHtml(img || fallback)}" data-placeholder-src="${escapeHtml(fallback)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous"></div>
      <div class="orgs-upcoming-main">
        ${parsed.eventTypeTag ? `<div class="orgs-from">${escapeHtml(parsed.eventTypeTag)}</div>` : `<div class="orgs-from">From ${escapeHtml(org?.name || 'Organization')}</div>`}
        <div class="orgs-upcoming-title">${escapeHtml(title)}</div>
        <div class="orgs-upcoming-meta">${escapeHtml(dateText)}<br>${escapeHtml(locationText)}</div>
        <div class="orgs-upcoming-actions">
          ${rawKey ? `<button type="button" class="orgs-event-btn primary" onclick="event.stopPropagation();openEventModal('${key}')">Details</button>` : ""}
          ${rawKey ? `<button type="button" class="orgs-event-btn${state.going ? ' active' : ''}" onclick="event.stopPropagation();return handleGoing('${key}',this)">${state.going ? 'Going ✓' : 'RSVP'}</button>` : ""}
        </div>
      </div>
    </div>`;
  }).join("");
  return `<div class="orgs-expanded-events" onclick="event.stopPropagation()" style="width:100%;margin-top:10px">${rows}</div>`;
}
function featuredOrgDescription(org){
  const tags = org?.categoryTags || [];
  if (tags.includes("Learning")) return "A Jewish community for events, connection, and learning.";
  if (tags.includes("Shabbat")) return "A Jewish community for Shabbat, events, and connection.";
  if (tags.includes("Young Professionals")) return "A Jewish community for young professionals, events, and connection.";
  return "A Jewish community for events, connection, and learning.";
}
function featuredOrgEventHtml(event){
  const key = escapeHtml(String(event?.id || ""));
  const img = getEventCardImage(event);
  const imageHtml = img ? `<div class="orgs-feature-thumb"><img src="${escapeHtml(img)}" onerror="this.closest('.orgs-feature-event')?.classList.add('no-image');this.closest('.orgs-feature-thumb')?.remove()" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous"></div>` : "";
  const dateText = event?.start_time ? formatDate(event.start_time) : "Date TBA";
  return `<div class="orgs-feature-event${img ? '' : ' no-image'}" onclick="openEventModal('${key}')">
    ${imageHtml}
    <div>
      <div class="orgs-feature-event-title">${escapeHtml(getOrganizationEventDisplayTitle(event))}</div>
      <div class="orgs-feature-event-meta">${escapeHtml(dateText)}</div>
    </div>
    <div class="orgs-feature-chevron">›</div>
  </div>`;
}
function renderFeaturedOrganizationCard(org){
  const nextEvents = (org.upcomingEvents || []).slice(0, 3);
  const eventsHtml = nextEvents.length
    ? nextEvents.map(featuredOrgEventHtml).join("")
    : `<div class="orgs-empty"><strong>No upcoming events loaded for this organization yet.</strong></div>`;
  const logoHtml = renderOrgLogoHtml(org, 72, 72);
  const upcomingCount = org.upcomingEvents.length;
  const followersK = org.followersEstimate >= 1000
    ? (org.followersEstimate / 1000).toFixed(1) + 'k'
    : String(org.followersEstimate);
  return `<div class="orgs-card orgs-feature">
    <div style="display:flex;flex-direction:column;align-items:center;text-align:center;padding-bottom:14px;border-bottom:1px solid rgba(255,255,255,.06);margin-bottom:14px">
      ${logoHtml}
      <div style="margin-top:10px;font-size:20px;font-weight:900;color:#fff;letter-spacing:-.02em">${escapeHtml(org.name)}</div>
      <div style="margin-top:5px;font-size:13px;color:rgba(255,255,255,.55);line-height:1.4;max-width:240px">${escapeHtml(featuredOrgDescription(org))}</div>
      ${renderOrgFollowButton(org)}
    </div>
    <div style="display:flex;gap:0;margin-bottom:14px">
      <div style="flex:1;text-align:center;border-right:1px solid rgba(255,255,255,.06)">
        <div style="font-size:22px;font-weight:900;color:#fff">${upcomingCount}</div>
        <div style="font-size:11px;color:rgba(255,255,255,.5);font-weight:700;margin-top:2px">Upcoming Events</div>
      </div>
      <div style="flex:1;text-align:center">
        <div style="font-size:22px;font-weight:900;color:#c9993a">${followersK}</div>
        <div style="font-size:11px;color:rgba(255,255,255,.5);font-weight:700;margin-top:2px">Followers</div>
      </div>
    </div>
    <div class="orgs-feature-events-title">Next events</div>
    <div class="orgs-feature-events">${eventsHtml}</div>
    <button type="button" class="orgs-view-all-events" onclick="event.stopPropagation();return toggleOrganizationEvents('${escapeHtml(org.id)}')">${expandedOrgId === String(org.id || '') ? 'Hide events' : 'View all events ›'}</button>
    ${renderOrganizationEventDropdown(org)}
  </div>`;
}
function renderOrganizationsViewUnsafe(){
  const source = (allEvents && allEvents.length) ? allEvents : readEventsSnapshot();
  const popularEl = document.getElementById("popularOrganizationsList");
  const upcomingEl = document.getElementById("orgUpcomingList");
  const featuredEl = document.getElementById("featuredOrganizationCard");
  if (!popularEl || !upcomingEl || !featuredEl) return;
  const query = (document.getElementById("organizationsSearchInput")?.value || "").trim().toLowerCase();
  const allOrganizations = buildOrganizationsFromEvents(source);
  let filterBase = allOrganizations.filter(org => orgMatchesActiveFilter(org));
  let organizations = [];
  if (query){
    scheduleBackendOrganizationSearch(query);
    const localMatches = filterBase.filter(org => orgSearchHaystack(org).includes(query));
    const remoteMatches = backendOrganizationSearchQuery === query ? backendOrganizationSearchResults.filter(org => orgMatchesActiveFilter(org)) : [];
    organizations = mergeOrganizations(localMatches, remoteMatches);
  } else {
    organizations = selectFeaturedOrganizations(filterBase);
  }

  const followedOrganizations = allOrganizations.filter(org => isOrgFollowed(org));
  const upcomingPairs = [];
  followedOrganizations.forEach(org => (org.upcomingEvents || []).slice(0, 2).forEach(event => upcomingPairs.push({ org, event })));
  upcomingPairs.sort((a,b) => safeTimeMs(a.event?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.event?.start_time, Number.MAX_SAFE_INTEGER));
  const upcomingCountEl = document.getElementById("upcomingOrganizationsCount");
  if (upcomingCountEl) upcomingCountEl.textContent = followedOrganizations.length ? `${upcomingPairs.length} upcoming` : "No followed orgs";
  upcomingEl.innerHTML = followedOrganizations.length
    ? (upcomingPairs.length
      ? upcomingPairs.slice(0, 4).map(item => organizationUpcomingEventHtml(item.event, item.org)).join("")
      : `<div class="orgs-empty"><strong>Your followed organizations don’t have upcoming events loaded yet.</strong></div>`)
    : `<div class="orgs-empty"><strong>Follow organizations to see their latest events here.</strong></div>`;

  const countEl = document.getElementById("popularOrganizationsCount");
  const visibleOrgCount = organizations.length;
  if (countEl) countEl.textContent = query
    ? (visibleOrgCount ? `${visibleOrgCount} result${visibleOrgCount === 1 ? "" : "s"}` : "No matches")
    : (visibleOrgCount ? `${visibleOrgCount} featured org${visibleOrgCount === 1 ? "" : "s"}` : ((Array.isArray(source) && source.length) ? "No matches" : "Loading"));

  if (!organizations.length){
    const hasSourceEvents = Array.isArray(source) && source.length > 0;
    const message = query
      ? "No organizations match this search yet."
      : (!hasSourceEvents
        ? "Organizations will appear here once events finish loading."
        : (activeOrgFilter === "subscribed"
          ? "Follow organizations to see them here."
          : "Organizations will appear here once events finish loading."));
    popularEl.innerHTML = `<div class="orgs-empty"><strong>${query ? "No organizations found." : "No organizations found."}</strong>${escapeHtml(message)}</div>`;
    featuredEl.innerHTML = `<div class="orgs-empty"><strong>No featured organization yet.</strong>Featured cards are derived from loaded events.</div>`;
    return;
  }

  const selectedStillVisible = organizations.some(org => String(org.id) === String(selectedOrganizationId));
  const visibleFollowedOrg = followedOrganizations.find(followedOrg => organizations.some(org => String(org.id) === String(followedOrg.id)));
  if (!selectedOrganizationId) {
    selectedOrganizationId = visibleFollowedOrg?.id || organizations[0]?.id || followedOrganizations[0]?.id || allOrganizations[0]?.id || "";
  } else if (!selectedStillVisible) {
    selectedOrganizationId = organizations[0]?.id || followedOrganizations[0]?.id || allOrganizations[0]?.id || "";
  }
  popularEl.innerHTML = organizations.map(organizationCardHtml).join("");

  const featured = organizations.find(org => String(org.id) === String(selectedOrganizationId)) || allOrganizations.find(org => String(org.id) === String(selectedOrganizationId)) || organizations[0];
  featuredEl.innerHTML = featured ? renderFeaturedOrganizationCard(featured) : `<div class="orgs-empty"><strong>No featured organization yet.</strong></div>`;
}
function renderOrganizationsView(){
  try{
    return renderOrganizationsViewUnsafe();
  }catch(err){
    console.warn("Organizations render failed", err);
    const targets = ["popularOrganizationsList", "orgUpcomingList", "featuredOrganizationCard"];
    targets.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<div class="orgs-empty"><strong>Organizations are temporarily unavailable.</strong>The rest of LA Jewish Tonight is still working.</div>`;
    });
  }
}


function isShabbatLikeEvent(event){
  const text = `${event?.title || ""} ${event?.category || ""} ${event?.description || ""}`.toLowerCase();
  return /shabbat|havdalah|friday night|shabbat dinner|kabbalat|erev shabbat|oneg/.test(text);
}


let lajtHeroStatsDataReady = false;
function renderHomeHeroStats(){
  const wrap = document.getElementById('heroStats');
  if (!wrap) return;
  const setStat = (key, value) => {
    const el = wrap.querySelector(`[data-stat="${key}"] .hero-stat-num`);
    if (el) el.textContent = value;
  };
  if (!lajtHeroStatsDataReady){
     
    setStat('tonight', '—');
    setStat('week', '—');
    setStat('upcoming', '—');
    setStat('shabbat', '—');
    return;
  }
  const now = new Date();
  const events = Array.isArray(allEvents) ? allEvents : [];
  const tonightCount = events.filter(e => {
    const d = safeDateValue(e?.start_time);
    return d && d.toDateString() === now.toDateString();
  }).length;
  const weekCount = (Array.isArray(thisWeekEventsCache) && thisWeekEventsCache.length ? thisWeekEventsCache : events).length;
  const upcomingCount = events.length;
  const shabbatCount = events.filter(e => {
    const d = safeDateValue(e?.start_time);
    return d && d.getTime() >= now.getTime() && (typeof isShabbatLikeEvent === 'function' ? isShabbatLikeEvent(e) : false);
  }).length;
  setStat('tonight', String(tonightCount));
  setStat('week', String(weekCount));
  setStat('upcoming', String(upcomingCount));
  setStat('shabbat', String(shabbatCount));
}
function renderHero(event){
  renderHomeHeroStats();
  renderFacebookInspiredHome();
  renderTheMoveHero();
  renderNeighborhoodHeat();
  renderFomoStrip();
}




function getEventLatLng(event){
  const pickNumber = values => {
    const raw = values.find(value => value !== undefined && value !== null && String(value).trim() !== "");
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  };
  const lat = pickNumber([event?.lat, event?.latitude, event?.location_lat]);
  const lng = pickNumber([event?.lng, event?.longitude, event?.location_lng]);
  if (lat !== null && lng !== null) return { lat, lng };
  return null;
}
function getEventLocationText(event){
  return String(event?.address || event?.full_address || event?.venue || event?.location || "").trim();
}
function getGoogleMapsQuery(event){
  const coords = getEventLatLng(event);
  if (coords) return `${coords.lat},${coords.lng}`;
  return getEventLocationText(event);
}
function getGoogleMapsUrl(event){
  const query = getGoogleMapsQuery(event);
  return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : "";
}
function getGoogleMapsEmbedUrl(event){
  const query = getGoogleMapsQuery(event);
  if (!query) return "";
   
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}
function renderEventMapPreview(event){
  const mapsUrl = getGoogleMapsUrl(event);
  const embedUrl = getGoogleMapsEmbedUrl(event);
  const locationText = getEventLocationText(event);
  const displayLocation = locationText || (getEventLatLng(event) ? "Event location" : "");
  if (!mapsUrl || !embedUrl || !displayLocation) return "";
  return `<div class="card-map-preview-wrap" onclick="event.stopPropagation()" aria-label="Map preview for ${escapeHtml(displayLocation)}">
    <iframe class="card-map-preview-frame" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${escapeHtml(embedUrl)}" title="Map preview for ${escapeHtml(displayLocation)}"></iframe>
    <a class="card-map-preview-overlay" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" aria-label="Open ${escapeHtml(displayLocation)} in Google Maps">
      <span class="card-map-preview-pill">📍 ${escapeHtml(displayLocation)}</span>
      <span class="card-map-preview-open">Open Map</span>
    </a>
  </div>`;
}

function getEventPriceLabel(event){
  const explicit = String(event?.price || event?.cost || event?.ticket_price || event?.admission || '').trim();
  if (explicit) return explicit;
  const text = String(event?.description || '');
  if (/\bfree\b|\$\s*0(?:\.00)?\b/i.test(text)) return 'Free';
  const range = text.match(/\$\s*\d+(?:\.\d{1,2})?(?:\s*[-–]\s*\$?\s*\d+(?:\.\d{1,2})?)?/);
  if (range) return range[0].replace(/\s+/g,' ');
  return 'See registration page';
}
function getEventRegistrationLink(event){
  if (!event) return '';
  function valid(raw){
    if(typeof raw !== 'string') return '';
    try {
      const u = new URL(raw.trim().replace(/&amp;/gi,'&').replace(/[),.;]+$/,''));
      if (!/^https?:$/.test(u.protocol) || u.username || u.password) return '';
      const host=u.hostname.toLowerCase(), path=u.pathname.toLowerCase();
      if (/(^|\.)(calendar\.google\.[a-z.]+|maps\.google\.[a-z.]+|cal\.page|calendar\.app\.google|goo\.gl|g\.co|maps\.app\.goo\.gl)$/.test(host)) return '';
      if (/(^|\.)google\.[a-z.]+$/.test(host) && /^\/(calendar|maps|url|search)(\/|$)/.test(path)) return '';
      if (/\.(png|jpe?g|webp|gif|svg|pdf|ics)$/i.test(path)) return '';
      return u.href;
    } catch (_) { return ''; }
  }
  const text=[event.description,event.notes,event.details,event.body].filter(Boolean).join('\n').replace(/&amp;/gi,'&').replace(/<br\s*\/?\s*>/gi,'\n');
  const labelled=text.matchAll(/(?:tickets?\s*(?:and|&|\/)\s*rsvp|rsvp|register(?: here)?|registration|tickets?|sign\s*up|buy tickets)(?:\s+(?:here|link|at|now|online))?\s*[:–—-]?\s*(?:<a\b[^>]*?href\s*=\s*["'])?(https?:\/\/[^\s<>"']+)/gi);
  for(const match of labelled){const url=valid(match[1]);if(url)return url;}
  for(const field of ['registration_url','registration_link','rsvp_link','rsvp_url','ticket_url','ticket_link','checkout_url']){
    const url=valid(event[field]); if(url) return url;
  }
  const urls=extractUrlFromTextBlock(text).map(valid).filter(Boolean);
  const ticket=urls.find(url=>/eventbrite\.|lu\.ma\/|luma\.com\/|ticket|register|registration|rsvp|jotform|partiful|zeffy|humanitix|forms\.gle|docs\.google\.com\/forms/i.test(url));
  if(ticket)return ticket;
  if(urls.length===1)return urls[0];
  return '';
}
function getEventRegistrationLabel(event){
  const link = getEventRegistrationLink(event);
  if (!link) return 'View details';
  return /free|\$\s*0/i.test(String(event?.price || event?.cost || event?.description || '')) ? 'RSVP with organizer ↗' : 'Register / RSVP ↗';
}

function v70SocialProof(eventId){
 const ids=Array.from(new Set(((countsByEvent[String(eventId)]?.profileIds)||[]).map(String).filter(Boolean)));
 if(!ids.length)return '';
 const people=ids.map(id=>profilesById[id]).filter(Boolean).slice(0,4);
 const friends=getFriendGoingProfilesForEvent(eventId);
 const faces=people.map(p=>{const url=profileAvatarUrl(p);return `<span class="v70-face">${url?`<img src="${escapeHtml(url)}" alt="">`:escapeHtml(getInitials(profileDisplayName(p)))}</span>`}).join('');
 return `<div class="v70-social"><div class="v70-faces">${faces}</div><span>${ids.length} ${ids.length===1?'person':'people'} going on LAJT${friends.length?` · ${friends.length} ${friends.length===1?'friend':'friends'}`:''}</span></div>`;
}
function eventCard(event){
  event = event || {};
  const eventId = String(event.id || '');
  const organizationName = String(event.organization || '');
  const org = organizationName.trim().toLowerCase() === 'la jewish events' ? '' : (organizationName || 'Community Event');
  const desc = String(event.description || 'Details coming soon.');
  const info = attendeeInfo(eventId);
  const registerLink = getEventRegistrationLink(event);
  const location = getEventLocationText(event) || event.region || 'Location TBA';
  const price = getEventPriceLabel(event);
  return `
  <article class="card lajt-clarity-card" onclick="openEventModal('${escapeHtml(eventId)}')">
    <div class="v70-cover">${renderEventImageTag(event, 'image', '', '', '')}</div>
    <div class="card-copy">
      <div class="v70-kicker">${escapeHtml(event.category || 'Community')} · ${escapeHtml(event.region || 'Los Angeles')}</div>
      <h3 class="title">${escapeHtml(lajtDisplayTitle(event.title || 'Event'))}</h3>
      <div class="v70-date">${escapeHtml(formatDate(event.start_time))}</div>
      <div class="v70-location">${escapeHtml(location)} · ${escapeHtml(price)}</div>
      ${org ? `<div class="v70-organizer">Hosted by ${escapeHtml(org)}</div>` : ''}
    </div>
    ${v70SocialProof(eventId)}
    <div class="lajt-registration-note">Registration is completed with the organizer.</div>
    <div class="lajt-primary-actions" onclick="event.stopPropagation()">
      ${registerLink ? `<a class="lajt-register-btn" href="${escapeHtml(registerLink)}" target="_blank" rel="noopener noreferrer">${escapeHtml(getEventRegistrationLabel(event))}</a>` : `<button type="button" class="lajt-register-btn" onclick="openEventModal('${escapeHtml(eventId)}')">View event details</button>`}
      <button type="button" class="lajt-plan-btn ${info.state.going ? 'active' : ''}" onclick="return handleGoing('${escapeHtml(eventId)}', this)">${info.state.going ? 'Going ✓' : 'Going'}</button>
      <button type="button" class="lajt-invite-btn" onclick="return openSendToFriend('${escapeHtml(eventId)}')">Invite Friends</button>
      <button type="button" class="lajt-details-btn" onclick="openEventModal('${escapeHtml(eventId)}');return false;">More details</button>
    </div>
  </article>`;
}

function renderFeed(events){
  adoptWindowEventGlobals();
  const feed = document.getElementById("feed");
  if (!feed) return;
  const safeEvents = Array.isArray(events) ? dedupeEvents(events).sort((a,b) => safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER)) : [];

   
   
  if (!safeEvents.length && lajtLiveFeedErrorReason && !(Array.isArray(allEvents) && allEvents.length)){
    feed.innerHTML = `<div class="feed-state feed-state-error">
      <div class="feed-state-icon">&#x26A0;&#xFE0F;</div>
      <div class="feed-state-title">We&rsquo;re having trouble loading live events.</div>
      <div class="feed-state-sub">Try refreshing in a moment.</div>
      <button class="feed-state-btn" onclick="window._refreshLiveEvents && window._refreshLiveEvents()">Refresh live events</button>
    </div>`;
    try{ window.dispatchEvent(new CustomEvent('lajt:events-rendered')); }catch(_){ }
    return;
  }

  if (!safeEvents.length){
    if (communityFeedFallbackNotice){
      feed.innerHTML = `<div class="empty h39-date-note" style="font-weight:700;color:var(--navy);font-size:13px;">${escapeHtml(communityFeedFallbackNotice)}</div>`;
      try{ window.dispatchEvent(new CustomEvent('lajt:events-rendered')); }catch(_){ }
      return;
    }
    const hasData = Array.isArray(allEvents) && allEvents.length > 0;
    const hasActiveFilter = (activeQuickFilter && activeQuickFilter !== 'all')
      || String(document.getElementById('searchInput')?.value || '').trim().length > 0;
    if (hasData && hasActiveFilter){
      feed.innerHTML = `<div class="smart-empty"><div class="smart-empty-icon">&#x1F50D;</div><div class="smart-empty-title">Nothing matches</div><div class="smart-empty-sub">Try a different vibe or clear your filters</div><div class="smart-empty-suggestions"><button class="smart-empty-pill" onclick="window._clearFeedFilter('shabbat')">&#x1F56F; Shabbat</button><button class="smart-empty-pill" onclick="window._clearFeedFilter('social')">&#x1F378; Social</button><button class="smart-empty-pill" onclick="window._clearFeedFilter('learning')">&#x1F4DA; Learning</button><button class="smart-empty-pill" onclick="window._clearFeedFilter('culture')">&#x1F3AD; Culture</button><button class="smart-empty-pill" onclick="window._clearFeedFilter('all')">Show all</button></div></div>`;
    } else if (hasData){
      const upcoming = typeof getDefaultFeedFallbackEvents === 'function' ? getDefaultFeedFallbackEvents(5) : (typeof getNextUpcomingEvents === 'function' ? getNextUpcomingEvents(5) : []);
      if (upcoming.length){
        const hasUpcomingFallback = typeof getNextUpcomingEvents === 'function' && getNextUpcomingEvents(1).length > 0;
        const noticeText = hasUpcomingFallback ? 'No events for this day yet &#x2014; here are the next upcoming:' : 'No upcoming events found &#x2014; check back soon:';
        const notice2 = `<div class="empty h39-date-note" style="font-weight:700;color:var(--navy);font-size:13px;">${noticeText}</div>`;
        const arr2 = dedupeEvents(upcoming).slice(0,5).map(ev=>{ try{ return eventCard(ev); }catch(e){ return ''; } }).filter(Boolean);
        feed.innerHTML = notice2 + arr2.join('');
      } else {
        feed.innerHTML = `<div class="empty">No upcoming events found &#x2014; check back soon.</div>`;
      }
    } else {
       
      feed.innerHTML = `<div class="feed-state feed-state-empty">
        <div class="feed-state-icon">&#x1F56F;&#xFE0F;</div>
        <div class="feed-state-title">No upcoming events found.</div>
        <div class="feed-state-sub">Try clearing filters or checking back soon.</div>
        <div class="feed-state-actions">
          <button class="feed-state-btn feed-state-btn-secondary" onclick="window._clearFeedFilter && window._clearFeedFilter('all')">Clear filters</button>
          <button class="feed-state-btn" onclick="window._refreshLiveEvents && window._refreshLiveEvents()">Refresh live events</button>
        </div>
      </div>`;
    }
    try{ window.dispatchEvent(new CustomEvent('lajt:events-rendered')); }catch(_){ }
    return;
  }
  const arr = safeEvents.slice(0,24).map(event => {
    try{ return eventCard(event); }
    catch(err){ console.warn("Skipping event card render failure", event?.id || event?.title, err); return ""; }
  }).filter(Boolean);
  const notice = communityFeedFallbackNotice ? `<div class="empty h39-date-note" style="font-weight:700;color:var(--navy);font-size:13px;">${escapeHtml(communityFeedFallbackNotice)}</div>` : '';
  feed.innerHTML = arr.length ? notice + arr.join("") : `<div class="empty">Events loaded but no cards could render.</div>`;
  try{ renderFacebookInspiredHome(); }catch(_){ }
  try{ window.dispatchEvent(new CustomEvent('lajt:events-rendered')); }catch(_){ }
}
function renderFeedSkeleton(){
  const feed = document.getElementById("feed");
  if (!feed) return;
   
   
  if (feed.querySelector('.card')) return;  
  const skeletonCard = `<div class="skeleton-card" aria-hidden="true">
    <div class="skeleton-bar skeleton-header"></div>
    <div class="skeleton-bar skeleton-text"></div>
    <div class="skeleton-bar skeleton-image"></div>
    <div class="skeleton-bar skeleton-text" style="width:46%"></div>
  </div>`;
  feed.innerHTML = skeletonCard.repeat(3);
}
window._refreshLiveEvents = function(){
  try{ clearLajtLiveFeedError(); }catch(_){}
  try{ renderFeedSkeleton(); }catch(_){}
  try{ loadEvents(); }catch(_){}
};
function filterEvents(query){
  const q = String(query || "").trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  if (!q) return upcomingOnly(allEvents);
  const toPieces = value => {
    if (value === null || value === undefined) return [];
    if (Array.isArray(value)) return value.flatMap(toPieces);
    if (typeof value === "object") return Object.values(value).flatMap(toPieces);
    return [String(value)];
  };
  const eventSearchText = e => toPieces([
    e?.title, e?.name, e?.organization, e?.org, e?.organizer, e?.source,
    e?.description, e?.location, e?.region, e?.category, e?.subcategory, e?.tags,
    e?.start_time, e?.end_time, formatDate(e?.start_time), e?.rsvp_link, e?.url,
    e?.venue, e?.address, e?.full_address, e?.calendar_name, e?.calendarName,
    e?.metadata, e?.meta
  ]).join(" ").toLowerCase();
  return upcomingOnly(allEvents).filter(e => {
    const haystack = eventSearchText(e);
    return terms.every(term => lajtHolidayNormalize(haystack).includes(lajtHolidayNormalize(term)));
  }).sort((a,b) => safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));
}
async function fetchJson(path){
  if (window.LAJT_V3.localPreview) return [];
  const url = `${SUPABASE_URL}/rest/v1/${path}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      Accept: "application/json",
      "Cache-Control": "no-cache, no-store, must-revalidate",
      Pragma: "no-cache"
    }
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} on ${path} ${text}`);
  }
  return res.json();
}

 
function lajtEventCanonicalTitle(value){
  return lajtDisplayTitle(value).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'');
}
function eventTitleTimeSignature(e){
  const title=lajtEventCanonicalTitle(e?.title || e?.name || e?.summary || '');
  const ms=safeTimeMs(e?.start_time || e?.starts_at,NaN);
  return title && Number.isFinite(ms) ? title+'_'+Math.floor(ms/60000) : '';
}
function dedupeEvents(list){
  const out=[], ids=new Set(), signatures=new Map();
  for(const e of (list || [])){
    if(!e) continue;
    const id=String(e.id||'');
    const sig=eventTitleTimeSignature(e);
    const loc=lajtEventCanonicalTitle(e.location||e.venue||e.address||'');
    const previous=signatures.get(sig)||[];
    if((id&&ids.has(id)) || (sig&&previous.some(p=>!p||!loc||p===loc))) continue;
    if(id) ids.add(id);
    if(sig) signatures.set(sig,[...previous,loc]);
    out.push(e);
  }
  return out;
}

function isUpcomingEvent(event){
  const startMs = safeTimeMs(event?.start_time, NaN);
  if (!Number.isFinite(startMs)) return false;
  const endMs = safeTimeMs(event?.end_time, startMs);
  const nowMs = Date.now();
   
  return Number.isFinite(endMs) ? endMs >= nowMs : startMs >= nowMs;
}
function upcomingOnly(list){
  return dedupeEvents(Array.isArray(list) ? list : [])
    .filter(isUpcomingEvent)
    .sort((a,b) => safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER) - safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER));
}
function sortEventsFutureFirst(list){
  const nowTs = Date.now();
  return dedupeEvents(list).sort((a,b) => {
    const aMs = safeTimeMs(a?.start_time, Number.MAX_SAFE_INTEGER);
    const bMs = safeTimeMs(b?.start_time, Number.MAX_SAFE_INTEGER);
    const aFuture = aMs >= nowTs ? 0 : 1;
    const bFuture = bMs >= nowTs ? 0 : 1;
    if (aFuture !== bFuture) return aFuture - bFuture;
    if (aFuture === 0) return aMs - bMs;
    return bMs - aMs;
  });
}
function saveEventsSnapshot(events){
  try{
    localStorage.setItem("livefeed_events_cache_v5", JSON.stringify({
      savedAt: Date.now(),
      events: (events || []).slice(0, 250)
    }));
  }catch(err){
    console.warn("Could not save events snapshot", err);
  }
}
function readEventsSnapshot(){
  try{
    const raw = localStorage.getItem("livefeed_events_cache_v5");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.events) ? parsed.events : [];
  }catch(err){
    console.warn("Could not read events snapshot", err);
    return [];
  }
}
function eventWindowsFrom(list){
  const nowTs = Date.now();
  const sevenDaysOut = nowTs + (7 * 24 * 60 * 60 * 1000);
  const fourteenDaysOut = nowTs + (14 * 24 * 60 * 60 * 1000);
  const sorted = upcomingOnly(list || []);
  return {
    future: sorted,
     
    activeOrRecent: [],
    thisWeek: sorted.filter(e => {
      const startMs = safeTimeMs(e?.start_time, -1);
      return startMs >= nowTs && startMs <= sevenDaysOut;
    }),
    nextTwoWeeks: sorted.filter(e => {
      const startMs = safeTimeMs(e?.start_time, -1);
      return startMs >= nowTs && startMs <= fourteenDaysOut;
    }),
    allSorted: sorted
  };
}


 

function ensureLajtEventCardRescue(reason){
  try{
     
     
     
    communityFeedFallbackNotice = '';
    const statusText = document.getElementById('statusText');
    if (statusText) statusText.textContent = 'Waiting for live events';
    if (!(Array.isArray(allEvents) && allEvents.length)) setLajtLiveFeedError(reason || 'live feed unavailable');
    return false;
  }catch(err){
    console.warn('LAJT event-card rescue suppressed safely', err);
    return false;
  }
}



let lajtLiveFeedErrorReason = '';
function setLajtLiveFeedError(reason){
  lajtLiveFeedErrorReason = reason || 'unknown';
  try{ renderFeed([]); }catch(_){}
}
function clearLajtLiveFeedError(){
  lajtLiveFeedErrorReason = '';
}

async function loadEvents(){
  if (window.lajtLiveFeedInFlight) return;
  adoptWindowEventGlobals();
  window.lajtLiveFeedInFlight = true;
  window.lajtLiveFeedSettled = false;
  const statusText = document.getElementById("statusText");
  const searchValue = document.getElementById("searchInput")?.value || "";

  function isRescueOrDemoEvent(event){
    const haystack = [event?.id, event?.title, event?.organization, event?.source_url, event?.public_event_url, event?.description]
      .map(v => String(v || '').toLowerCase()).join(' ');
    return !!(event?.is_rescue_event || /lajt_rescue_|demo-ready|mock event|sample event|test event|rescue/.test(haystack));
  }

  function realRowsOnly(rows){
    return (Array.isArray(rows) ? rows : []).filter(e => e && !isRescueOrDemoEvent(e));
  }

  function renderEventSurfaces(sourceLabel){
    const query = document.getElementById("searchInput")?.value || searchValue;
    if (!_shabbatActive) applyCurrentFilters(); else renderCommunityFeedDayPills();
    renderHero(getNextUpcomingEvents(1)[0]);
    renderTonightTab();
    renderNetworkTab();
    renderTheMoveHero();
    renderNeighborhoodHeat();
    renderFomoStrip();
    renderSocialHomepageStack();
    renderFeaturedTonight();
    try{ if(typeof renderNewHomepageFeatures==='function') renderNewHomepageFeatures(); }catch(e){}
    try{ generateSmartNotifications(); }catch(err){ console.warn("Notification generation skipped safely", err); }
    if (currentProfile) renderProfileDashboard();
    if (_feedSubTab === 'agenda') renderNetworkActivitySection();
    if (!document.getElementById('organizationsView')?.classList.contains('hidden')) renderOrganizationsView();
    if (_leafletMap && !document.getElementById('mapView')?.classList.contains('hidden')) {
      renderMapPins(getAllUpcomingEventsForMap());
    }
    if (statusText) {
      const visibleCount = getVisibleEvents(query).length;
      if (communityFeedFallbackNotice) {
        const fallbackCount = (typeof getDefaultFeedFallbackEvents === 'function' ? getDefaultFeedFallbackEvents(5).length : (typeof getNextUpcomingEvents === 'function' ? getNextUpcomingEvents(5).length : 0));
        statusText.textContent = fallbackCount ? `${fallbackCount} upcoming events · ${sourceLabel || 'fallback'}` : 'No matching events';
      } else {
        statusText.textContent = visibleCount
          ? `${visibleCount} ${activeFilterLabel().toLowerCase()}${sourceLabel ? ` · ${sourceLabel}` : ''}`
          : 'No matching events';
      }
    }
  }

  function applyUniverse(universe){
    const cleanUniverse = realRowsOnly(universe || []);
    const windows = eventWindowsFrom(cleanUniverse);
    allEvents = upcomingOnly([...(cleanUniverse || []), ...windows.future, ...windows.thisWeek, ...windows.allSorted]);
    feedEvents = upcomingOnly([...windows.future, ...windows.thisWeek, ...windows.allSorted]).slice(0, 220);
    tonightEventsCache = upcomingOnly([
      ...allEvents.filter(e => {
        const d = safeDateValue(e?.start_time);
        return d && d.toDateString() === new Date().toDateString();
      }),
      ...windows.thisWeek,
      ...windows.future
    ]).slice(0, 120);
    thisWeekEventsCache = upcomingOnly([...windows.thisWeek, ...windows.future, ...windows.nextTwoWeeks, ...windows.allSorted]).slice(0, 220);
    communityFeedFallbackNotice = '';
    syncEventGlobals();
     
  }


  if (window.LAJT_V3.localPreview) {
    try {
      await new Promise(resolve => setTimeout(resolve, 0));
      clearLajtLiveFeedError();
      const rows = window.LAJT_V3.featuredEvents.map(e => ({...e,id:e.google_event_id}));
      applyUniverse(sortEventsFutureFirst(rows));
      lajtHeroStatsDataReady = true;
      renderEventSurfaces('bundled snapshot');
      try { window.dispatchEvent(new CustomEvent('lajt:events-loaded')); } catch (_) {}
    } catch (err) {
      console.warn('Local preview render',err);
    } finally {
      window.lajtLiveFeedInFlight = false;
      window.lajtLiveFeedSettled = true;
    }
    return;
  }
  if (statusText) statusText.textContent = "Loading live events…";

   
   
   
   
  const cached = realRowsOnly(readEventsSnapshot());
  if (cached.length) {
    clearLajtLiveFeedError();
    applyUniverse(sortEventsFutureFirst(cached));
    renderEventSurfaces('cached real rows');
  } else {
    renderFeedSkeleton();
  }

  const diag = { startedAt: new Date().toISOString(), sources: [], errors: [], normalizedCount: 0, upcomingCount: 0, staleCount: 0, conclusion: '' };
  window.lajtLastLiveFeedDiagnostics = diag;

  async function fetchSourceWithDiagnostics(source, path, fallback){
    try {
      const rawRows = await fetchJson(path);
      const normalized = normalizeSupabaseEventRows(rawRows);
      const upcoming = upcomingOnly(normalized);
      const latestMs = normalized.reduce((max, e) => Math.max(max, safeTimeMs(e?.start_time, 0)), 0);
      const latest = latestMs ? new Date(latestMs).toISOString() : '';
      diag.sources.push({
        source,
        path,
        ok: true,
        rawCount: Array.isArray(rawRows) ? rawRows.length : 0,
        normalizedCount: normalized.length,
        upcomingCount: upcoming.length,
        latestStartTime: latest
      });
      return normalized;
    } catch (err) {
      const message = String(err?.message || err || '');
      diag.sources.push({ source, path, ok: false, rawCount: 0, normalizedCount: 0, upcomingCount: 0, error: message.slice(0,260) });
      diag.errors.push({ source, error: message.slice(0,260) });
      return fallback;
    }
  }

  async function probeEdgeFunction(name){
    const url = `${SUPABASE_URL}/functions/v1/${name}`;
    try{
      const resp = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Accept: 'application/json' }
      });
      let body = '';
      try { body = await resp.text(); } catch(_) {}
      diag.sources.push({ source:`edge:${name}`, path:url, ok:resp.ok, status:resp.status, rawCount:0, normalizedCount:0, upcomingCount:0, body:body.slice(0,260) });
      return { ok: resp.ok, status: resp.status, body };
    }catch(err){
      diag.sources.push({ source:`edge:${name}`, path:url, ok:false, status:'FETCH_ERR', rawCount:0, normalizedCount:0, upcomingCount:0, error:String(err).slice(0,260) });
      return { ok:false, error:String(err) };
    }
  }

  try {
    const now = new Date();
    const nowIso = now.toISOString();

     
     
    const liveEventSources = [
      ['current_events_feed', `current_events_feed?select=*&limit=1000`],
      ['this_week_events_feed', `this_week_events_feed?select=*&limit=1000`],
      ['events upcoming/start_time', `events?select=*&start_time=gte.${encodeURIComponent(nowIso)}&order=start_time.asc&limit=1000`],
       
       
       
      ['events full refresh', `events?select=*&limit=1000`]
    ];

    const eventResults = await Promise.allSettled(
      liveEventSources.map(([source, path]) => fetchSourceWithDiagnostics(source, path, []))
    );

     
     
    probeEdgeFunction('sync-google-events').catch(()=>{});
    probeEdgeFunction('sync-google-rsvp').catch(()=>{});

    const liveRows = eventResults.flatMap(result =>
      result.status === 'fulfilled' && Array.isArray(result.value) ? result.value : []
    );
    const combinedNormalized = dedupeEvents(realRowsOnly(liveRows));
    const universe = upcomingOnly(combinedNormalized);
    diag.normalizedCount = combinedNormalized.length;
    diag.upcomingCount = universe.length;
    diag.staleCount = combinedNormalized.length - universe.length;
    if (universe.length) {
      diag.conclusion = `OK: ${universe.length} upcoming real events recognized from Supabase.`;
    } else if (combinedNormalized.length) {
      diag.conclusion = `STALE_OR_DATE_FILTERED: Supabase returned ${combinedNormalized.length} real rows, but none survived upcoming-only filtering. Google Calendar sync may be stale, event dates may be in the past, or start/end times may be malformed.`;
    } else if (diag.errors.length) {
      diag.conclusion = `CONNECTION_OR_SCHEMA: No normalizable rows returned. Check RLS/API key/table names/view names. First error: ${diag.errors[0]?.source || ''} ${diag.errors[0]?.error || ''}`;
    } else {
      diag.conclusion = 'EMPTY: Supabase sources returned zero event rows.';
    }

    console.group('[LAJT live feed forensic diagnostics]');
    console.table(diag.sources);
    console.log(diag.conclusion, diag);
    console.groupEnd();

    if (universe.length) {
      clearLajtLiveFeedError();
      lajtHeroStatsDataReady = true;
      applyUniverse(sortEventsFutureFirst(universe));
      saveEventsSnapshot(allEvents);
      renderEventSurfaces('live Supabase');
      setTimeout(refreshEventImagesFromLinks, 30);
    } else if (!allEvents.length) {
      if (statusText) statusText.textContent = 'No upcoming live events recognized';
      setLajtLiveFeedError(diag.conclusion || 'no live rows');
    }

    const [rsvps, likes, profiles] = await Promise.all([
      lajtV49SocialRows('rsvps','event_id,profile_id,status',true),
      lajtV49SocialRows('likes','event_id,profile_id',false),
      fetchJsonSafe('profiles?select=id,name,photo_url,neighborhood,bio&limit=120', [])
    ]);

    profilesById = Object.fromEntries((profiles || []).map(p => [String(p.id), p]));
    countsByEvent = {};

    (rsvps || []).forEach(r => {
      const key = String(r.event_id || '');
      if (!countsByEvent[key]) countsByEvent[key] = { rsvps: 0, likes: 0, profileIds: [] };
      countsByEvent[key].rsvps += 1;
      if (r.profile_id) countsByEvent[key].profileIds.push(String(r.profile_id));
    });

    (likes || []).forEach(l => {
      const key = String(l.event_id || '');
      if (!countsByEvent[key]) countsByEvent[key] = { rsvps: 0, likes: 0, profileIds: [] };
      countsByEvent[key].likes += 1;
    });

    ensureRsvpCountSync();
    if (allEvents.length) { renderEventSurfaces(universe.length ? 'live Supabase' : 'cached real rows'); setTimeout(refreshEventImagesFromLinks, 30); }
    loadMemberCount();
  } catch (err) {
    console.error('[LAJT live feed] Load events error:', err);
    diag.conclusion = `LOAD_EXCEPTION: ${String(err?.message || err).slice(0,260)}`;

    const fallback = realRowsOnly(readEventsSnapshot());
    if (fallback.length) {
      clearLajtLiveFeedError();
      applyUniverse(sortEventsFutureFirst(fallback));
      renderEventSurfaces('cached real rows');
      setTimeout(refreshEventImagesFromLinks, 30);
      return;
    }

    if (!allEvents.length) {
      if (statusText) statusText.textContent = 'Live connection failed';
      setLajtLiveFeedError('connection fallback');
    }
  } finally {
    window.lajtLiveFeedInFlight = false;
    window.lajtLiveFeedSettled = true;
  }
}

window.lajtRunEventForensics = async function(){
  try{
    await loadEvents();
    return window.lajtLastLiveFeedDiagnostics || null;
  }catch(err){
    console.error('lajtRunEventForensics failed', err);
    return { error:String(err) };
  }
};

async function ensureFriendRequestProfilesLoaded(){
  try{
    const ids = new Set();
    (friendRequestsCache || []).forEach(row => {
      const fromId = requestFromProfileId(row);
      const toId = requestToProfileId(row);
      if (fromId) ids.add(fromId);
      if (toId) ids.add(toId);
    });
    (acceptedFriendshipsCache || []).forEach(row => {
      const a = friendshipUserA(row);
      const b = friendshipUserB(row);
      if (a) ids.add(a);
      if (b) ids.add(b);
    });
    const missing = Array.from(ids).filter(id => id && isSupabaseUuid(id) && !profilesById[String(id)]).slice(0, 80);
    if (!missing.length) return;
    const url = new URL(`${SUPABASE_URL}/rest/v1/profiles`);
    url.searchParams.set("select", "id,name,photo_url,neighborhood,bio");
    url.searchParams.set("id", `in.(${missing.join(",")})`);
    const resp = await fetch(url.toString(), { headers: { apikey: SUPABASE_KEY, Accept: "application/json" } });
    if (!resp.ok) return;
    const rows = await resp.json().catch(() => []);
    if (Array.isArray(rows)) rows.forEach(profile => {
      if (profile?.id) profilesById[String(profile.id)] = { ...(profilesById[String(profile.id)] || {}), ...profile };
    });
  }catch(err){
    console.warn("Could not hydrate friend request profiles", err);
  }
}

async function loadFriendBackendData(){
  if (!currentProfile?.id){
    friendRequestsCache = [];
    acceptedFriendshipsCache = [];
    friendCountsByProfile = {};
    friendBackendLastError = "";
    return;
  }
  if (!isSupabaseUuid(currentProfile.id)){
    friendRequestsCache = [];
    acceptedFriendshipsCache = [];
    friendCountsByProfile = {};
    friendBackendLastError = "";
    return;
  }
  const previousRequests = Array.isArray(friendRequestsCache) ? [...friendRequestsCache] : [];
  try{
    const [requestsRes, friendshipsRes, countsRes] = await Promise.allSettled([
      lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/friend_requests?select=*&or=(from_profile_id.eq.${currentProfile.id},to_profile_id.eq.${currentProfile.id})&order=created_at.desc&limit=100`, {
        headers: { apikey: SUPABASE_KEY, Accept: "application/json" }
      }),
      lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/accepted_friendships?select=*&or=(user_a.eq.${currentProfile.id},user_b.eq.${currentProfile.id})&order=created_at.desc&limit=100`, {
        headers: { apikey: SUPABASE_KEY, Accept: "application/json" }
      }),
      fetch(`${SUPABASE_URL}/rest/v1/profile_friend_counts?select=profile_id,friend_count&profile_id=eq.${currentProfile.id}&limit=1`, {
        headers: { apikey: SUPABASE_KEY, Accept: "application/json" }
      })
    ]);

    let requestsLoaded = false;
    if (requestsRes.status === "fulfilled" && requestsRes.value.ok) {
      friendRequestsCache = await requestsRes.value.json().catch(() => []);
      requestsLoaded = true;
    }
    if (friendshipsRes.status === "fulfilled" && friendshipsRes.value.ok) {
      acceptedFriendshipsCache = await friendshipsRes.value.json().catch(() => []);
    }
    if (countsRes.status === "fulfilled" && countsRes.value.ok) {
      const rows = await countsRes.value.json().catch(() => []);
      friendCountsByProfile = Object.fromEntries((Array.isArray(rows) ? rows : []).map(r => [String(r.profile_id), Number(r.friend_count || 0)]));
    }
    await ensureFriendRequestProfilesLoaded();
    reconcileWhatsappInviteTracking(friendRequestsCache);
    if (requestsLoaded) reconcileFriendNotifications(previousRequests, friendRequestsCache);
    const failed = [requestsRes, friendshipsRes, countsRes].some(result => result.status === "rejected" || (result.status === "fulfilled" && !result.value.ok));
    friendBackendLastError = failed ? "Some Supabase friend tables were not readable for this profile." : "";
    refreshNotifDot();
  }catch(err){
    friendBackendLastError = err?.message || "Friend backend load failed";
    console.error("Friend backend load failed", err);
  }
}

function ensureFriendRealtimeSync(){
  if (!currentProfile?.id || friendRealtimeChannel || !window.supabase?.createClient || !lajtSupabaseClient) return;
  try{
    friendRealtimeChannel = lajtSupabaseClient
      .channel(`public:friends:${currentProfile.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests' }, async () => {
        await loadFriendBackendData();
        await refreshNotificationBellFromSupabase();
        renderNetworkTab();
        if (currentProfile) renderProfileDashboard();
        refreshNotifDot();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accepted_friendships' }, async () => {
        await loadFriendBackendData();
        await refreshNotificationBellFromSupabase();
        renderNetworkTab();
        if (currentProfile) renderProfileDashboard();
        refreshNotifDot();
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          console.warn('Friend realtime unavailable; profile friends will refresh after actions and app reloads.', status);
          friendRealtimeChannel = null;
        }
      });
  }catch(err){
    console.warn('Friend realtime setup failed; using action-triggered refresh fallback.', err);
    friendRealtimeChannel = null;
  }
}



let conversationsCache = [];
let messagesByConversation = {};
let activeConversationId = null;
let activeConversationPeerId = null;
let _messagesPollTimer = null;


 
const LAJT_MOCK_MESSAGE_PEOPLE = [
  { id:'mock_sarah', name:'Sarah M. · MOCK USER', neighborhood:'Westwood', photo_url:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=260&h=260&fit=crop&crop=face' },
  { id:'mock_daniel', name:'Daniel R. · MOCK USER', neighborhood:'Pico-Robertson', photo_url:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=260&h=260&fit=crop&crop=face' }
];
const LAJT_MOCK_MESSAGE_TEXT = {
  mock_sarah: [
    { sender:'mock_sarah', body:'Are you going to the Westside Shabbat dinner this week?', minutesAgo:210 },
    { sender:'demo_andrew', body:'Thinking about it — send me the details?', minutesAgo:205 }
  ],
  mock_daniel: [
    { sender:'mock_daniel', body:'A few of us are looking at the learning event in Pico.', minutesAgo:390 }
  ]
};
function ensureMockMessagingDemoData(createDemoProfile){return;}
function isMockConversationId(conversationId){ return String(conversationId || '').startsWith('mock_conv_'); }
function mockConversationIdForPeer(peerId){ return `mock_conv_${String(peerId || '').replace(/^mock_conv_/, '')}`; }


function conversationKeyFor(idA, idB){
   
   
  const a = String(idA || ""), b = String(idB || "");
  return a < b ? [a, b] : [b, a];
}

async function loadConversationsList(){
  if (!currentProfile?.id) ensureMockMessagingDemoData(true);
  if (!currentProfile?.id) { conversationsCache = []; return; }
  try{
    const res = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/conversations?select=*&or=(user_a.eq.${currentProfile.id},user_b.eq.${currentProfile.id})&order=last_message_at.desc.nullslast&limit=100`, {
      headers: { apikey: SUPABASE_KEY, Accept: "application/json" }
    });
    if (res.ok) conversationsCache = await res.json().catch(() => []);
  }catch(err){
    console.error("Loading conversations failed", err);
  }
  ensureMockMessagingDemoData(true);
  conversationsCache = (conversationsCache || []).sort((a,b)=>safeTimeMs(b?.last_message_at,0)-safeTimeMs(a?.last_message_at,0));
}

function getOrCreateConversationId(peerId){
  if (!currentProfile?.id) ensureMockMessagingDemoData(true);
  if (!currentProfile?.id || !peerId) return null;
  ensureMockMessagingDemoData(true);
  const mockId = mockConversationIdForPeer(peerId);
  const mockExisting = (conversationsCache || []).find(c => String(c.id) === mockId || String(c.user_b) === String(peerId) && c.is_mock);
  if (mockExisting) return Promise.resolve(mockExisting.id);
  const [a, b] = conversationKeyFor(currentProfile.id, peerId);
  const existing = (conversationsCache || []).find(c => String(c.user_a) === a && String(c.user_b) === b);
  if (existing) return Promise.resolve(existing.id);

  return lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/conversations`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      "Content-Type": "application/json",
      Prefer: "return=representation,resolution=merge-duplicates"
    },
    body: JSON.stringify({ user_a: a, user_b: b })
  }).then(res => res.json()).then(rows => {
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (row?.id) conversationsCache = [row, ...(conversationsCache || [])];
    return row?.id || null;
  }).catch(err => {
    console.error("Creating conversation failed", err);
    return null;
  });
}

async function loadMessagesForConversation(conversationId){
  if (!conversationId) return [];
  ensureMockMessagingDemoData(true);
  if (isMockConversationId(conversationId)) return messagesByConversation[conversationId] || [];
  try{
    const res = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/messages?select=*&conversation_id=eq.${conversationId}&order=created_at.asc&limit=200`, {
      headers: { apikey: SUPABASE_KEY, Accept: "application/json" }
    });
    if (res.ok){
      const rows = await res.json().catch(() => []);
      messagesByConversation[conversationId] = rows;
      return rows;
    }
  }catch(err){
    console.error("Loading messages failed", err);
  }
  return messagesByConversation[conversationId] || [];
}

async function sendDirectMessage(conversationId, body){
  const text = String(body || "").trim();
  if (!currentProfile?.id) ensureMockMessagingDemoData(true);
  if (!text || !conversationId || !currentProfile?.id) return null;
  if (isMockConversationId(conversationId)) {
    const row = { id:`${conversationId}_${Date.now()}`, conversation_id:conversationId, sender_id:currentProfile.id, body:text, created_at:new Date().toISOString(), is_mock:true };
    conversationsCache = (conversationsCache || []).map(c => c.id === conversationId ? { ...c, last_message:text, last_message_at:row.created_at } : c);
    return row;
  }
  try{
    const res = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/messages`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify({ conversation_id: conversationId, sender_id: currentProfile.id, body: text })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json().catch(() => []);
    const row = Array.isArray(rows) ? rows[0] : rows;
     
     
    lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/conversations?id=eq.${conversationId}`, {
      method: "PATCH",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ last_message: text, last_message_at: new Date().toISOString() })
    }).catch(() => {});
    return row;
  }catch(err){
    console.error("Sending message failed", err);
    showToast("Couldn’t send — check your connection");
    return null;
  }
}



function renderMessageBubbles(conversationId){
  const list = messagesByConversation[conversationId] || [];
  const me = String(currentProfile?.id || "");
  if (!list.length){
    return `<div class="chat-empty">No messages yet — say hi 👋</div>`;
  }
  return list.map(m => {
    const mine = String(m.sender_id) === me;
    const time = m.created_at ? new Date(m.created_at).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"}) : "";
    return `<div class="chat-bubble-row ${mine ? "mine" : "theirs"}">
      <div class="chat-bubble">${escapeHtml(m.body || "")}</div>
      <div class="chat-bubble-time">${escapeHtml(time)}</div>
    </div>`;
  }).join("");
}

async function openChatWithProfile(profileId){if(!currentProfile?.id){showGatePop();return false;}
  if (!currentProfile?.id) ensureMockMessagingDemoData(true);
  ensureMockMessagingDemoData(true);
  const peer = profilesById[String(profileId)];
  if (!peer){ showToast("Profile not available"); return false; }

  await loadConversationsList();
  const conversationId = await getOrCreateConversationId(profileId);
  if (!conversationId){ showToast("Couldn’t open chat — try again"); return false; }

  activeConversationId = conversationId;
  activeConversationPeerId = String(profileId);

  document.getElementById("chatThreadPeerName").textContent = peer.name || "Friend";
  document.getElementById("chatThreadPeerAvatar").innerHTML = avatarMarkup({ name: peer.name || "Friend", initials: getInitials(peer.name || "FR"), photo: peer.photo_url });

  const bubbleWrap = document.getElementById("chatThreadMessages");
  bubbleWrap.innerHTML = `<div class="chat-empty">Loading…</div>`;
  document.getElementById("chatThreadOverlay").style.display = "flex";
  document.body.classList.add("modal-open");

  await loadMessagesForConversation(conversationId);
  bubbleWrap.innerHTML = renderMessageBubbles(conversationId);
  bubbleWrap.scrollTop = bubbleWrap.scrollHeight;

  clearInterval(_messagesPollTimer);
  _messagesPollTimer = setInterval(async () => {
    if (!activeConversationId) return;
    const before = (messagesByConversation[activeConversationId] || []).length;
    await loadMessagesForConversation(activeConversationId);
    const after = (messagesByConversation[activeConversationId] || []).length;
    if (after !== before){
      bubbleWrap.innerHTML = renderMessageBubbles(activeConversationId);
      bubbleWrap.scrollTop = bubbleWrap.scrollHeight;
    }
  }, 4000);

  return false;
}

function closeChatThread(ev){
  if (ev && ev.target.id !== "chatThreadOverlay") return;
  document.getElementById("chatThreadOverlay").style.display = "none";
  document.body.classList.remove("modal-open");
  clearInterval(_messagesPollTimer);
  activeConversationId = null;
  activeConversationPeerId = null;
}

async function submitChatMessage(){
  const input = document.getElementById("chatThreadInput");
  const text = (input.value || "").trim();
  if (!text || !activeConversationId) return false;
  input.value = "";
  input.disabled = true;
  const row = await sendDirectMessage(activeConversationId, text);
  input.disabled = false;
  input.focus();
  if (row){
    messagesByConversation[activeConversationId] = [...(messagesByConversation[activeConversationId] || []), row];
    const bubbleWrap = document.getElementById("chatThreadMessages");
    bubbleWrap.innerHTML = renderMessageBubbles(activeConversationId);
    bubbleWrap.scrollTop = bubbleWrap.scrollHeight;
     
    conversationsCache = (conversationsCache || []).map(c =>
      c.id === activeConversationId ? { ...c, last_message: text, last_message_at: new Date().toISOString() } : c
    );
  }
  return false;
}

function handleChatInputKeydown(ev){
  if (ev.key === "Enter" && !ev.shiftKey){
    ev.preventDefault();
    submitChatMessage();
  }
}

async function openConversationsList(){if(!currentProfile?.id){showGatePop();return false;}
  if (!currentProfile?.id) ensureMockMessagingDemoData(true);
  document.getElementById("conversationsListOverlay").style.display = "flex";
  document.body.classList.add("modal-open");
  const listEl = document.getElementById("conversationsListBody");
  listEl.innerHTML = `<div class="chat-empty">Loading…</div>`;
  await loadConversationsList();
  if (!conversationsCache.length){
    listEl.innerHTML = `<div class="chat-empty">No conversations yet. Message a friend from My Network to start one.</div>`;
    return false;
  }
  const me = String(currentProfile.id);
  listEl.innerHTML = conversationsCache.map(c => {
    let peerId = String(c.user_a) === me ? c.user_b : c.user_a;
    if (c.is_mock && String(c.id || '').startsWith('mock_conv_')) {
      const fromId = String(c.id).replace(/^mock_conv_/, '');
      if (profilesById[fromId]) peerId = fromId;
    }
    const peer = profilesById[String(peerId)] || {};
    const when = c.last_message_at ? formatRelativeShort(c.last_message_at) : "";
    return `<button type="button" class="conversation-row" data-peer-id="${escapeHtml(peerId)}" onclick="return openConversationRow(event, '${escapeHtml(peerId)}')">
      ${avatarMarkup({ name: peer.name || "Friend", initials: getInitials(peer.name || "FR"), photo: peer.photo_url })}
      <div class="conversation-row-copy">
        <div class="conversation-row-name">${escapeHtml(peer.name || "Friend")}</div>
        <div class="conversation-row-preview">${escapeHtml(c.last_message || "Say hi 👋")}</div>
      </div>
      <div class="conversation-row-time">${escapeHtml(when)}</div>
    </button>`;
  }).join("");
  return false;
}

function closeConversationsList(ev){
  if (ev && ev.target.id !== "conversationsListOverlay") return;
  document.getElementById("conversationsListOverlay").style.display = "none";
  document.body.classList.remove("modal-open");
}

function openConversationRow(ev, profileId){
  if (ev) {
    ev.preventDefault();
    ev.stopPropagation();
  }
  closeConversationsList();
  setTimeout(() => openChatWithProfile(profileId), 0);
  return false;
}

function formatRelativeShort(iso){
  try{
    const d = new Date(iso);
    const diffMs = Date.now() - d.getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d`;
    return d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
  }catch(_){ return ""; }
}

function getAcceptedFriendIdsForCurrentProfile(){
  if (!currentProfile?.id) return [];
  const me = String(currentProfile.id);
  const fromFriendships = (acceptedFriendshipsCache || []).map(row => {
    const a = friendshipUserA(row);
    const b = friendshipUserB(row);
    if (a === me) return b;
    if (b === me) return a;
    return "";
  });
  const fromAcceptedRequests = (friendRequestsCache || [])
    .filter(row => String(row?.status || "") === "accepted")
    .map(row => {
      const fromId = requestFromProfileId(row);
      const toId = requestToProfileId(row);
      if (fromId === me) return toId;
      if (toId === me) return fromId;
      return "";
    });
  return Array.from(new Set([...fromFriendships, ...fromAcceptedRequests].filter(Boolean)));
}

function getPendingIncomingFriendRequests(){
  if (!currentProfile?.id) return [];
  const me = String(currentProfile.id);
  const seen = new Set();
  return (friendRequestsCache || []).filter(row => {
    const id = String(row?.id || "");
    const ok = requestToProfileId(row) === me && String(row.status || "") === "pending" && requestFromProfileId(row) !== me;
    if (!ok) return false;
    if (id && seen.has(id)) return false;
    if (id) seen.add(id);
    return true;
  });
}

function getPendingOutgoingFriendRequests(){
  if (!currentProfile?.id) return [];
  const me = String(currentProfile.id);
  const seen = new Set();
  return (friendRequestsCache || []).filter(row => {
    const id = String(row?.id || "");
    const ok = requestFromProfileId(row) === me && String(row.status || "") === "pending" && requestToProfileId(row) !== me;
    if (!ok) return false;
    if (id && seen.has(id)) return false;
    if (id) seen.add(id);
    return true;
  });
}

function getFriendStateForProfile(profileId){
  const me = String(currentProfile?.id || "");
  const target = String(profileId || "");
  if (!me || !target) return "unavailable";
  if (me === target) return "self";
  if (getAcceptedFriendIdsForCurrentProfile().includes(target)) return "friends";
  if (getPendingOutgoingFriendRequests().some(r => requestToProfileId(r) === target)) return "outgoing_pending";
  if (getPendingIncomingFriendRequests().some(r => requestFromProfileId(r) === target)) return "incoming_pending";
  return "none";
}
function friendActionButtonMarkup(profileId){
  const state = getFriendStateForProfile(profileId);
  const safeId = escapeHtml(String(profileId || ""));
  if (state === "self") return `<button class="friend-action-btn self" data-friend-profile-id="${safeId}" disabled>You</button>`;
  if (state === "friends") return `<button class="friend-action-btn friends" data-friend-profile-id="${safeId}" disabled>Friends</button><button class="friend-action-btn message" onclick="return openChatWithProfile('${safeId}')">Message</button>`;
  if (state === "outgoing_pending") return `<button class="friend-action-btn requested" data-friend-profile-id="${safeId}" disabled>Request sent</button>`;
  if (state === "incoming_pending"){
    const req = getPendingIncomingFriendRequests().find(r => requestFromProfileId(r) === String(profileId || ""));
    return req?.id ? `<button class="friend-action-btn accept" data-friend-profile-id="${safeId}" onclick="return acceptFriendRequestById('${escapeHtml(String(req.id))}')">Accept</button>` : `<button class="friend-action-btn accept" data-friend-profile-id="${safeId}" disabled>Accept</button>`;
  }
  if (state === "none") return `<button class="friend-action-btn" data-friend-profile-id="${safeId}" onclick="return sendFriendRequestToProfile('${safeId}')">Add Friend</button>`;
  return ``;
}



function syncFriendRequestSentButtons(targetProfileId){
  const target = String(targetProfileId || "");
  if (!target) return;
  document.querySelectorAll('button').forEach(btn => {
    const linkedId = String(btn.dataset?.friendProfileId || "");
    const onclick = String(btn.getAttribute('onclick') || "");
    const isFriendRequestButton = btn.classList.contains('friend-action-btn')
      || btn.classList.contains('lajt-native-add-btn')
      || /sendFriendRequestToProfile|sendNativeFriendRequest/i.test(onclick);
    if (!isFriendRequestButton) return;
    if (linkedId === target || onclick.includes(`'${target}'`) || onclick.includes(`\"${target}\"`)){
      btn.classList.add('requested');
      btn.disabled = true;
      btn.textContent = 'Request sent';
      btn.setAttribute('aria-label', 'Friend request sent');
    }
  });
}

async function sendFriendRequestToProfile(targetProfileId, options = {}){
  await ensureCurrentProfile();
  if (!currentProfile?.id || String(currentProfile.id).startsWith('lf_') || !targetProfileId){ showGatePop(); return false; }
  if (!isSupabaseUuid(currentProfile.id) || !isSupabaseUuid(targetProfileId)){
    showToast("Friend requests need a live profile");
    return false;
  }
  const targetId = String(targetProfileId || "");
  const source = String(options?.source || "in_app") === "whatsapp" ? "whatsapp" : "in_app";
  const inviteCode = String(options?.inviteCode || options?.invite_code || "");
  if (targetId === String(currentProfile.id)){ showToast("You can’t add yourself"); return false; }
  if (getPendingOutgoingFriendRequests().some(row => requestToProfileId(row) === targetId)){ showToast("Request already sent"); return false; }
  if (getAcceptedFriendIdsForCurrentProfile().includes(targetId)){ showToast("Already friends"); return false; }
  const optimistic = {
    id:`local_${Date.now()}`,
    from_profile_id: currentProfile.id,
    to_profile_id: targetId,
    status:"pending",
    source,
    invite_code: inviteCode || null,
    created_at:new Date().toISOString()
  };
  friendRequestsCache = [optimistic, ...(friendRequestsCache || [])];
  syncFriendRequestSentButtons(targetId);
  renderNetworkTab();
  if (currentProfile) renderProfileDashboard();
  try{
    const client = await ensureSupabaseClient();
    const basePayload = { from_profile_id: currentProfile.id, to_profile_id: targetId, status:"pending" };
    const extendedPayload = source === "whatsapp" ? { ...basePayload, source:"whatsapp", invite_code:inviteCode || null } : basePayload;
    let data = null;
    let error = null;
    ({ data, error } = await client.from('friend_requests').insert(extendedPayload).select('*').limit(1));
    if (error && source === "whatsapp") {
      console.warn("Friend request source columns unavailable; retrying standard payload", error);
      ({ data, error } = await client.from('friend_requests').insert(basePayload).select('*').limit(1));
    }
    if (error) throw error;
    if (Array.isArray(data) && data[0]) {
      const stored = { ...data[0] };
      if (!stored.source) stored.source = source;
      if (!stored.invite_code && inviteCode) stored.invite_code = inviteCode;
      friendRequestsCache = friendRequestsCache.map(r => r.id === optimistic.id ? stored : r);
    }
    await loadFriendBackendData();
    renderNetworkTab();
    if (currentProfile) renderProfileDashboard();
    pushNotificationCard({
      type: source === "whatsapp" ? "whatsapp_invite_request_sent" : "request_sent",
      title: source === "whatsapp" ? "WhatsApp connection request sent" : "Friend request sent",
      body: source === "whatsapp" ? "The inviter will be notified and can accept your connection." : "They will appear once they accept."
    });
    const targetProfile = profilesById[String(targetId)] || {};
    pushFriendActivity({
      type: source === "whatsapp" ? "whatsapp_request_sent" : "request_sent",
      body: source === "whatsapp" ? `You joined through ${profileDisplayName(targetProfile) || "a friend"}’s WhatsApp invite.` : `You sent a friend request to ${profileDisplayName(targetProfile) || "someone"}.`,
      created_at: new Date().toISOString()
    });
    showToast(source === "whatsapp" ? "Connection request sent" : "Friend request sent");
    return true;
  }catch(err){
    friendRequestsCache = (friendRequestsCache || []).filter(r => r.id !== optimistic.id);
    console.warn("friend_requests insert unavailable", err);
    renderNetworkTab();
    if (currentProfile) renderProfileDashboard();
    showToast("Could not send friend request");
    return false;
  }
}


async function acceptFriendRequestById(requestId){
  if (!requestId) return null;
  const requestBeforeAccept = (friendRequestsCache || []).find(req => String(req.id || "") === String(requestId || ""));
  const viaWhatsapp = isWhatsappFriendRequest(requestBeforeAccept);
  const otherIdBefore = requestFromProfileId(requestBeforeAccept) === String(currentProfile?.id || "") ? requestToProfileId(requestBeforeAccept) : requestFromProfileId(requestBeforeAccept);
  const otherBefore = profilesById[otherIdBefore] || {};
  const otherName = profileDisplayName(otherBefore) || "Your friend";
  try{
    const client = await ensureSupabaseClient();
    let ok = false;
    if (client) {
      const { error } = await client.rpc("accept_friend_request", {
        p_request_id: requestId
      });
      if (error) throw error;
      ok = true;
    } else {
      const resp = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/rpc/accept_friend_request`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ p_request_id: requestId })
      });
      if (!resp.ok) throw new Error(await resp.text().catch(() => "Accept failed"));
      ok = true;
    }
    if (ok){
      friendRequestsCache = (friendRequestsCache || []).map(req => String(req.id || "") === String(requestId) ? { ...req, status:"accepted", updated_at:new Date().toISOString() } : req);
      reconcileWhatsappInviteTracking(friendRequestsCache);
      pushNotificationCard({
        id: `connected_local_${requestId}`,
        type: viaWhatsapp ? "whatsapp_invite_accepted" : "friend_connected",
        dedupeKey: `${viaWhatsapp ? "whatsapp_invite" : "friend_request"}:${currentProfile?.id || "me"}:${requestId}:connected`,
        title: viaWhatsapp ? "WhatsApp invite connected" : "Friend added",
        body: viaWhatsapp ? `${otherName} joined through your WhatsApp invite. You’re now connected.` : `${otherName} is now your friend.`
      });
      pushFriendActivity({
        type: viaWhatsapp ? "whatsapp_friend_added" : "friend_added",
        body: viaWhatsapp ? `${otherName} joined through WhatsApp and is now your friend.` : `${otherName} is now your friend.`,
        created_at: new Date().toISOString()
      });
      await loadFriendBackendData();
      renderNetworkTab();
      if (currentProfile) renderProfileDashboard();
      showToast(viaWhatsapp ? "WhatsApp invite connected" : "Friend request accepted");
      return true;
    }
  }catch(err){
    console.error("acceptFriendRequestById failed", err);
    showToast("Could not accept request");
  }
  return null;
}

async function declineFriendRequestById(requestId){
  if (!requestId || !currentProfile?.id) return null;
  try{
    const client = await ensureSupabaseClient();
    if(!client) throw new Error('Sign in required');
    const {error}=await client.rpc('lajt_v72_decline_request',{p_request_id:requestId});
    if(error) throw error;
    await loadFriendBackendData();
    renderNetworkTab();
    if (currentProfile) renderProfileDashboard();
    showToast("Friend request ignored");
    return true;
  }catch(err){
    console.error("declineFriendRequestById failed", err);
    showToast("Could not ignore request");
  }
  return null;
}

function getFriendBackendSummary(){
  const friendIds = getAcceptedFriendIdsForCurrentProfile();
  const incoming = getPendingIncomingFriendRequests();
  const outgoing = getPendingOutgoingFriendRequests();
  return {
    friendIds,
    incoming,
    outgoing,
    friendCount: Number(friendCountsByProfile[String(currentProfile?.id || "")] || friendIds.length || 0)
  };
}

function avatarMarkup(person){
  return person.photo
    ? `<div class="network-avatar"><img src="${escapeHtml(person.photo)}" alt="" loading="lazy" decoding="async"></div>`
    : `<div class="network-avatar">${escapeHtml(person.initials || getInitials(person.name))}</div>`;
}
function getSuggestedFriendProfiles(limit){
  const myId = String(currentProfile?.id || "");
  const exclude = new Set([myId, ...getAcceptedFriendIdsForCurrentProfile()]);
  getPendingOutgoingFriendRequests().forEach(r => exclude.add(requestToProfileId(r)));
  getPendingIncomingFriendRequests().forEach(r => exclude.add(requestFromProfileId(r)));
  return Object.values(profilesById || {})
    .filter(p => p?.id && !exclude.has(String(p.id)))
    .sort((a,b) => profileDisplayName(a).localeCompare(profileDisplayName(b)))
    .slice(0, limit || 6);
}
function renderNetworkTab(){
  const highlightEl = document.getElementById("networkHighlight");
  const listEl = document.getElementById("networkList");
  const commentsEl = document.getElementById("networkComments");
  if (!highlightEl || !listEl || !commentsEl) return;

  const events = allEvents.length ? allEvents : [];
  const myId = String(currentProfile?.id || "");
  const discoverable = getSuggestedFriendProfiles(24);
  const suggested = discoverable.slice(0, 4);
  const searchCard = discoverable.length ? `
    <div class="network-item">
      <div class="network-copy">
        <h4>Find friends</h4>
        <p>Search and add people in the community.</p>
      </div>
      ${suggested.map(p => `
        <div class="network-row" style="margin-top:10px;">
          ${avatarMarkup({name:profileDisplayName(p), initials:getInitials(profileDisplayName(p)), photo:profileAvatarUrl(p)})}
          <div class="network-copy">
            <h4>${escapeHtml(profileDisplayName(p))}</h4>
            <p>${escapeHtml(profileNeighborhood(p))}</p>
          </div>
          ${friendActionButtonMarkup(p.id)}
        </div>
      `).join("")}
    </div>` : "";
  const summary = getFriendBackendSummary();
  const acceptedFriendIds = summary.friendIds || [];
  const acceptedProfiles = acceptedFriendIds.map(id => profilesById[String(id)]).filter(Boolean);

  if (currentProfile?.id && (acceptedProfiles.length || summary.incoming.length || summary.outgoing.length)) {
    const leadProfile = acceptedProfiles[0];
    const leadEvent = events[0] || null;
    if (leadProfile) {
      highlightEl.innerHTML = `
        <div class="network-highlight">
          ${avatarMarkup({name: leadProfile.name, initials: getInitials(leadProfile.name), photo: leadProfile.photo_url})}
          <div style="flex:1;min-width:0;">
            <div class="network-highlight-name">${escapeHtml(leadProfile.name || "Friend")} is in your network</div>
            <div class="network-highlight-meta">${escapeHtml((leadEvent?.location || currentProfile?.neighborhood || "Los Angeles"))} · ${summary.friendCount} total friends connected</div>
          </div>
        </div>`;
    } else if (summary.incoming.length) {
      highlightEl.innerHTML = `
        <div class="network-highlight">
          <div class="network-avatar">+</div>
          <div style="flex:1;min-width:0;">
            <div class="network-highlight-name">${summary.incoming.length} pending friend request${summary.incoming.length === 1 ? "" : "s"}</div>
            <div class="network-highlight-meta">Accept requests to start building your network.</div>
          </div>
        </div>`;
    } else {
      highlightEl.innerHTML = "";
    }

    const incomingCards = (summary.incoming || []).map(req => {
      const p = profilesById[requestFromProfileId(req)] || {};
      return `
        <div class="network-item">
          <div class="network-row">
            ${avatarMarkup({name: p.name || "New friend", initials: getInitials(p.name || "NF"), photo: profileAvatarUrl(p)})}
            <div class="network-copy">
              <h4>${escapeHtml(p.name || "New friend")} sent you a friend request</h4>
              <p>Accept to unlock your shared network layer.</p>
              <div class="network-chiprow">
                <div class="network-chip">Pending</div>
                <div class="network-chip">Friend request</div>
              </div>
              <a href="#" class="network-event-link" onclick="return acceptFriendRequestById('${escapeHtml(String(req.id || ""))}')">Accept request ↗</a>
              <a href="#" class="network-event-link" onclick="return declineFriendRequestById('${escapeHtml(String(req.id || ""))}')">Ignore request</a>
            </div>
          </div>
        </div>`;
    });

    const outgoingCards = (summary.outgoing || []).map(req => {
      const p = profilesById[requestToProfileId(req)] || {};
      return `
        <div class="network-item">
          <div class="network-row">
            ${avatarMarkup({name: p.name || "Pending friend", initials: getInitials(p.name || "PF"), photo: profileAvatarUrl(p)})}
            <div class="network-copy">
              <h4>Request sent to ${escapeHtml(p.name || "Pending friend")}</h4>
              <p>Waiting for them to accept your friend request.</p>
              <div class="network-chiprow">
                <div class="network-chip">Pending</div>
                <div class="network-chip">Outgoing</div>
              </div>
            </div>
          </div>
        </div>`;
    });

    const acceptedCards = acceptedProfiles.map((p, idx) => {
      const e = events[idx % Math.max(events.length, 1)] || null;
      return `
        <div class="network-item">
          <div class="network-row">
            ${avatarMarkup({name: p.name || "Friend", initials: getInitials(profileDisplayName(p)), photo: profileAvatarUrl(p)})}
            <div class="network-copy">
              <h4>${escapeHtml(p.name || "Friend")} is connected</h4>
              <p>${escapeHtml(e?.title ? `A good event for your network tonight: ${e.title}` : "Once activity is fully live, friend actions will appear here automatically.")}</p>
              <div class="network-chiprow">
                <div class="network-chip">Friends</div>
                <div class="network-chip">${summary.friendCount} total</div>
              </div>
              ${e?.rsvp_link ? `<a class="network-event-link" href="${escapeHtml(e.rsvp_link)}" target="_blank" rel="noopener">Open event ↗</a>` : ``}
            </div>
          </div>
        </div>`;
    });

    listEl.innerHTML = [searchCard, ...incomingCards, ...outgoingCards, ...acceptedCards].join("") || `<div class="network-item"><div class="network-copy"><h4>Your network is empty</h4><p>Create a few friend connections and this section will come alive.</p></div></div>`;
    commentsEl.innerHTML = acceptedProfiles.length
      ? acceptedProfiles.slice(0, 3).map(p => `
        <div class="network-item">
          <div class="network-row">
            ${avatarMarkup({name: p.name || "Friend", initials: getInitials(profileDisplayName(p)), photo: profileAvatarUrl(p)})}
            <div class="network-copy">
              <h4>${escapeHtml(p.name || "Friend")} is part of your circle</h4>
              <p>Comment activity and friend interactions will surface here once those backend actions are fully live.</p>
              <div class="network-chiprow">
                <div class="network-chip">Live friend graph</div>
                <div class="network-chip">Backend connected</div>
              </div>
            </div>
          </div>
        </div>`).join("")
      : `<div class="network-item"><div class="network-copy"><h4>No friend activity yet</h4><p>Once requests are accepted, your network feed will be able to show who’s active.</p></div></div>`;
    return;
  }

  highlightEl.innerHTML = discoverable.length ? `
    <div class="network-highlight">
      <div class="network-avatar">+</div>
      <div style="flex:1;min-width:0;">
        <div class="network-highlight-name">Find people in the LAJT community</div>
        <div class="network-highlight-meta">Suggested friends are loaded from live profiles.</div>
      </div>
    </div>` : "";
  listEl.innerHTML = searchCard || `<div class="network-item"><div class="network-copy"><h4>No suggested friends yet</h4><p>Profiles will appear here as community members join.</p></div></div>`;
  commentsEl.innerHTML = `<div class="network-item"><div class="network-copy"><h4>No friend activity yet</h4><p>Add friends to see real profile and RSVP activity here.</p></div></div>`;
}
const mockNewsStatusesBase = [
  {id:"s1", name:"Sarah Klein", initials:"SK", hood:"Santa Monica", handle:"@sarahk", photo:"https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80", time:"2m", text:"Who’s doing something social but not too loud tonight? Looking for a good room and easy parking.", likes:12, replies:4, tags:["Tonight plans","Westside","Open to groups"]},
  {id:"s2", name:"Noah Ezra", initials:"NE", hood:"Pico-Robertson", handle:"@noahezra", photo:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80", time:"18m", text:"Would join a Shabbat dinner this Friday if there’s a strong 20s/30s crowd. Bonus points for walkable after.", likes:9, replies:3, tags:["Shabbat","20s/30s","Pico"]},
  {id:"s3", name:"Maya Tal", initials:"MT", hood:"Studio City", handle:"@mayatal", photo:"https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80", time:"42m", text:"Anyone else trying to put together a last-minute crew for tonight? I’m down for something upbeat but not clubby.", likes:17, replies:6, tags:["Tonight","Friends going","Valley"]},
  {id:"s4", name:"David Bar", initials:"DB", hood:"Brentwood", handle:"@davidbar", photo:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80", time:"1h", text:"Would love a feed like this to make plans faster — post if you’re going somewhere good and want 2-3 more solid people.", likes:21, replies:8, tags:["Community","Meetups","Brentwood"]}
];
let newsStatuses = [];

function ensureNewsSeed(){
  if (!newsStatuses.length) newsStatuses = [...mockNewsStatusesBase];
}
function renderNewsFeed(){
  ensureNewsSeed();
  const listEl = document.getElementById('newsFeedList');
  const avatarEl = document.getElementById('newsComposerAvatar');
  const hintEl = document.getElementById('newsStatusHint');
  if (!listEl) return;
  if (avatarEl) avatarEl.innerHTML = currentProfile?.photo_url ? `<img src="${escapeHtml(currentProfile.photo_url)}" alt="" loading="lazy" decoding="async">` : escapeHtml(getInitials(currentProfile?.name || 'JT'));
  if (hintEl) hintEl.textContent = currentProfile ? `Posting as ${currentProfile.name || 'you'} · posts are local for now` : 'Create a profile to post under your name · posts are local for now';
  listEl.innerHTML = newsStatuses.map(item => `
    <div class="status-card">
      <div class="status-header">
        <div class="status-avatar">${item.photo ? `<img src="${escapeHtml(item.photo)}" alt="" loading="lazy" decoding="async">` : escapeHtml(item.initials || getInitials(item.name))}</div>
        <div class="status-meta">
          <div class="status-name">${escapeHtml(item.name)}</div>
          <div class="status-handle">${escapeHtml(item.hood)} · ${escapeHtml(item.handle)} · ${escapeHtml(item.time)}</div>
        </div>
      </div>
      <div class="status-body">${escapeHtml(item.text)}</div>
      <div class="status-chips">${(item.tags||[]).map(tag=>`<div class="status-chip">${escapeHtml(tag)}</div>`).join('')}</div>
      <div class="status-actions">
        <span>💬 ${escapeHtml(String(item.replies ?? 0))} replies</span>
        <span>💜 ${escapeHtml(String(item.likes ?? 0))} likes</span>
        <span>🔁 Share</span>
      </div>
    </div>`).join('');
}
function postNewsStatus(){
  const input = document.getElementById('newsStatusInput');
  if (!input) return false;
  const text = (input.value || '').trim();
  if (!text){ showToast('Write a status first'); return false; }
  const profile = currentProfile || {name:'You', neighborhood:'Los Angeles', photo_url:''};
  ensureNewsSeed();
  newsStatuses.unshift({
    id:`local_${Date.now()}`,
    name: profile.name || 'You',
    initials: getInitials(profile.name || 'You'),
    hood: profile.neighborhood || 'Los Angeles',
    handle: `@${(profile.name || 'you').toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,14) || 'you'}`,
    photo: profile.photo_url || '',
    time:'Just now',
    text,
    likes:0,
    replies:0,
    tags:['Status','Community']
  });
  input.value='';
  renderNewsFeed();
  showToast('Status posted');
  return false;
}

 
const HUBS_MOCK_PEOPLE = [
  {id:'hub_sarah',name:'Sarah M. · MOCK USER',age:28,tagline:'Going to 2 events',neighborhood:'Westwood',image:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=260&h=260&fit=crop&crop=face',isOnline:true,mutuals:['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face','https://images.unsplash.com/photo-1517841905240-472988babdf9?w=50&h=50&fit=crop&crop=face']},
  {id:'hub_daniel',name:'Daniel R. · MOCK USER',age:31,tagline:'Loves live music',neighborhood:'Westwood',image:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=260&h=260&fit=crop&crop=face',isOnline:false,mutuals:['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop&crop=face']},
  {id:'hub_maya',name:'Maya L. · MOCK USER',age:26,tagline:'New to the area',neighborhood:'Westwood',image:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=260&h=260&fit=crop&crop=face',isOnline:true,mutuals:['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face','https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50&h=50&fit=crop&crop=face']},
  {id:'hub_josh',name:'Josh K. · MOCK USER',age:29,tagline:'Tech & Shabbat dinners',neighborhood:'Westwood',image:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=260&h=260&fit=crop&crop=face',isOnline:false,mutuals:[]}
];
const HUBS_HERO_FACES = HUBS_MOCK_PEOPLE.map(p => p.image).concat(['https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face']);
let activeHubSubTab = 'people';
function getUserHubFromZip(zip){
  const key = String(zip || '').trim();
  const map = {'90024':{name:'Westwood',label:'ZIP 90024 · UCLA Area'},'90025':{name:'West LA',label:'ZIP 90025 · West LA'},'90035':{name:'Pico-Robertson',label:'ZIP 90035 · Pico-Robertson'},'90210':{name:'Beverly Hills',label:'ZIP 90210 · Beverly Hills'},'90401':{name:'Santa Monica',label:'ZIP 90401 · Santa Monica'},'90402':{name:'Santa Monica',label:'ZIP 90402 · Santa Monica'},'90403':{name:'Santa Monica',label:'ZIP 90403 · Santa Monica'},'90404':{name:'Santa Monica',label:'ZIP 90404 · Santa Monica'},'90405':{name:'Santa Monica',label:'ZIP 90405 · Santa Monica'}};
  return map[key] || {name:(typeof inferNeighborhoodFromZip === 'function' && key ? inferNeighborhoodFromZip(key) : 'Los Angeles'),label:key ? `ZIP ${key} · Los Angeles` : 'Los Angeles · Local Hub'};
}
function hubSafeEvents(limit){
  const list = Array.isArray(allEvents) ? allEvents.slice() : [];
  const upcoming = list.filter(e => safeTimeMs(e?.start_time, -1) >= Date.now()).sort((a,b)=>safeTimeMs(a?.start_time,0)-safeTimeMs(b?.start_time,0));
  return (upcoming.length ? upcoming : list).slice(0, limit || 6);
}
function hubEventImage(e, fallbackIndex){
  const fallbacks = ['https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=500&h=320&fit=crop','https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&h=320&fit=crop','https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=500&h=320&fit=crop'];
  return e?.image || e?.image_url || e?.photo || e?.hero || fallbacks[(fallbackIndex || 0) % fallbacks.length];
}
function hubEventTime(e){
  try{ if(e?.start_time){ return new Date(e.start_time).toLocaleString([], {weekday:'short', hour:'numeric', minute:'2-digit'}); } }catch(_){ }
  return e?.date || e?.time || 'This week';
}
function renderHubPeople(){
  const realProfiles = Object.values(profilesById || {}).filter(p => String(p?.id || '') !== String(currentProfile?.id || '')).slice(0, 8);
  const people = realProfiles.length ? realProfiles.map((p,i)=>({id:p.id,name:p.name || 'Community member',age:p.age || '',tagline:p.bio || p.neighborhood || 'Nearby',neighborhood:p.neighborhood || 'Los Angeles',image:profileAvatarUrl(p) || HUBS_MOCK_PEOPLE[i % HUBS_MOCK_PEOPLE.length].image,isOnline:i % 3 === 0,mutuals:[]})) : HUBS_MOCK_PEOPLE;
  return `<section class="hubs-only active" data-hubs-section="people"><div class="hubs-section-head"><h2 class="hubs-section-title">People in ${escapeHtml(getUserHubFromZip(getUserZip()).name)}</h2><button class="hubs-see" type="button" onclick="showToast('More people coming soon')">See all ›</button></div><div class="hubs-scroll">${people.map(p => `<div class="hubs-person hubs-glass"><div class="hubs-person-img-wrap"><img class="hubs-person-img" src="${escapeHtml(p.image || '')}" alt="${escapeHtml(p.name || '')}">${p.isOnline ? '<span class="hubs-person-online"></span>' : ''}</div><div class="hubs-person-name"><strong>${escapeHtml(p.name || 'Community member')}</strong>${p.age ? `<span class="hubs-person-age">${escapeHtml(String(p.age))}</span>` : ''}</div><div class="hubs-person-tag">${escapeHtml(p.tagline || p.neighborhood || 'Nearby')}</div>${p.mutuals && p.mutuals.length ? `<div class="hubs-mutuals"><div class="hubs-mutual-pics">${p.mutuals.slice(0,2).map(m=>`<img src="${escapeHtml(m)}" alt="">`).join('')}</div><span class="hubs-mutual-text">${p.mutuals.length} mutual${p.mutuals.length === 1 ? '' : 's'}</span></div>` : ''}${p.id && !String(p.id).startsWith('hub_') && typeof friendActionButtonMarkup === 'function' ? friendActionButtonMarkup(p.id) : '<button class="hubs-btn" type="button" onclick="showToast(\'Friend requests coming soon\')">Add Friend</button>'}</div>`).join('')}</div></section>`;
}
function renderHubGoingEvents(){
  const evs = hubSafeEvents(6);
  if (!evs.length) return `<section class="hubs-only active" data-hubs-section="going"><div class="hubs-empty hubs-glass">Events will appear here once the feed loads.</div></section>`;
  return `<section class="hubs-only active" data-hubs-section="going"><div class="hubs-section-head"><h2 class="hubs-section-title">What Locals Are Going To</h2><button class="hubs-see" type="button" onclick="showFeedView()">See all ›</button></div><div class="hubs-scroll">${evs.map((e,i)=>{ const id = String(e.id || ''); const state = typeof getLocalActionState === 'function' ? getLocalActionState(id) : {going:false,saved:false}; const count = Number(countsByEvent?.[id]?.rsvps || e.rsvps || e.going_count || (24+i*7)); return `<div class="hubs-event hubs-glass"><div class="hubs-event-img-wrap"><img class="hubs-event-img" src="${escapeHtml(hubEventImage(e,i))}" alt="${escapeHtml(lajtDisplayTitle(e.title || 'Event'))}" loading="lazy" decoding="async"><button class="hubs-save${state.saved ? ' saved' : ''}" type="button" onclick="event.stopPropagation();${id ? `return handleSaved('${escapeHtml(id)}', this)` : `showToast('Save coming soon');return false;`}">⌑</button></div><div class="hubs-event-body"><div class="hubs-event-title">${escapeHtml(lajtDisplayTitle(e.title || 'Community Event'))}</div><div class="hubs-event-meta"><span>🕒 ${escapeHtml(hubEventTime(e))}</span><span>📍 ${escapeHtml(e.neighborhood || e.region || e.location || 'Nearby')}</span></div><div class="hubs-event-bottom"><div class="hubs-going-facepile">${HUBS_HERO_FACES.slice(0,3).map(src=>`<img src="${escapeHtml(src)}" alt="">`).join('')}<span class="hubs-going-count">+${Math.max(0,count)}</span></div><button class="hubs-going-btn${state.going ? ' active' : ''}" type="button" onclick="event.stopPropagation();${id ? `return handleGoing('${escapeHtml(id)}', this)` : `showToast('RSVP coming soon');return false;`}">${state.going ? 'Going' : "I'm going"}</button></div></div></div>`;}).join('')}</div></section>`;
}
function renderHubActivity(){
  const activity = (typeof buildRecentFriendActivity === 'function' ? buildRecentFriendActivity(5) : []).slice(0,5);
  const fallbackEvents = hubSafeEvents(3);
  const rows = activity.length ? activity.map((a,i)=>({user:'Friend',body:a.body || '',time:'Recently',thumb:hubEventImage(fallbackEvents[i] || {}, i),avatar:HUBS_HERO_FACES[i % HUBS_HERO_FACES.length]})) : fallbackEvents.map((e,i)=>({user:HUBS_MOCK_PEOPLE[i % HUBS_MOCK_PEOPLE.length].name,body:`is going to ${e.title || 'an event'}`,time:'This week',thumb:hubEventImage(e,i),avatar:HUBS_MOCK_PEOPLE[i % HUBS_MOCK_PEOPLE.length].image}));
  return `<section class="hubs-only active" data-hubs-section="activity"><div class="hubs-section-head"><h2 class="hubs-section-title">Recent Activity</h2><button class="hubs-see" type="button" onclick="showToast('More activity coming soon')">See all ›</button></div><div class="hubs-activity-wrap">${rows.length ? rows.map(r=>`<div class="hubs-activity hubs-glass"><img class="hubs-activity-avatar" src="${escapeHtml(r.avatar)}" alt=""><div class="hubs-activity-copy"><p><strong>${escapeHtml(r.user)}</strong> ${escapeHtml(r.body || '')}</p><span class="hubs-time">${escapeHtml(r.time || 'Recently')}</span></div><img class="hubs-thumb" src="${escapeHtml(r.thumb)}" alt=""></div>`).join('') : '<div class="hubs-empty hubs-glass">Add friends to see local activity.</div>'}</div></section>`;
}
function renderHubAbout(){
  const hub = getUserHubFromZip(getUserZip());
  return `<section class="hubs-only active" data-hubs-section="about"><div class="hubs-about hubs-glass"><strong>${escapeHtml(hub.name)} Hub</strong>Your local Jewish community hub for people, events, and activity near you. It connects your profile ZIP code to nearby members, events people are going to, and friend activity.</div></section>`;
}
function setHubSubTab(tabName){
  activeHubSubTab = String(tabName || 'people');
  document.querySelectorAll('.hubs-tab[data-hub-tab]').forEach(btn => btn.classList.toggle('active', btn.dataset.hubTab === activeHubSubTab));
  renderHubsPage();
}
function renderHubsPage(){
  const main = document.getElementById('hubsMain');
  if (!main) return;
  const hub = getUserHubFromZip(getUserZip());
  const title = document.getElementById('hubsTitle'); if (title) title.textContent = hub.name;
  const sub = document.getElementById('hubsSubtitle'); if (sub) sub.textContent = hub.label;
  const members = document.getElementById('hubsMemberCount'); if (members) members.textContent = `${Math.max(142, Object.keys(profilesById || {}).length || 0)} members`;
  const online = document.getElementById('hubsOnlineCount'); if (online) online.textContent = `${Math.max(12, Math.min(28, Math.ceil((Object.keys(profilesById || {}).length || 12) * .18)))} online now`;
  const faces = document.getElementById('hubsHeroFaces'); if (faces) faces.innerHTML = `${HUBS_HERO_FACES.slice(0,5).map(src => `<img class="hubs-face" src="${escapeHtml(src)}" alt="">`).join('')}<div class="hubs-face hubs-face-more">+${Math.max(24, (Object.keys(profilesById || {}).length || 142) - 5)}</div>`;
  const badge = document.getElementById('hubsBellBadge'); if (badge){ const n = (typeof getUnreadNotificationCount === 'function' ? getUnreadNotificationCount() : 3) || 0; badge.textContent = n > 9 ? '9+' : String(n || 3); badge.style.display = n === 0 ? 'none' : 'flex'; }
  const people = renderHubPeople();
  const going = renderHubGoingEvents();
  const activity = renderHubActivity();
  const about = renderHubAbout();
  const map = {people: people + going + activity, going, events: going, activity, about};
  main.innerHTML = map[activeHubSubTab] || map.people;
}
function showHubsView(){
  restorePageScroll();
  hideMainViews();
  const el = document.getElementById('hubsView');
  if (el) el.classList.remove('hidden');
  setActiveTab('hubs');
  updateTabAria('tabHubs');
  renderHubsPage();
}
 



function setActiveTab(which){
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  const _tabMap = {
    profile:"tabProfile", tonight:"tabTonight", network:"tabNetwork", organizations:"tabOrganizations", hubs:"tabHubs",
    map:"tabMap", plan:"tabPlan", planner:"tabPlanner", feed:"tabFeed"
  };
  const tabId = _tabMap[which] || "tabFeed";
  const el = document.getElementById(tabId);
  if(el) el.classList.add("active");
}
function hideMainViews(){
  document.getElementById("feedView").classList.add("hidden");
  const tonightEl = document.getElementById("tonightView"); if (tonightEl) tonightEl.classList.add("hidden");
  const profileEl = document.getElementById("profileView"); if (profileEl) profileEl.classList.add("hidden");
  const networkEl = document.getElementById("networkView"); if (networkEl) networkEl.classList.add("hidden");
  const organizationsEl = document.getElementById("organizationsView"); if (organizationsEl) organizationsEl.classList.add("hidden");
  const newsEl = document.getElementById("newsView"); if (newsEl) newsEl.classList.add("hidden");
  const mapEl = document.getElementById("mapView"); if (mapEl) mapEl.classList.add("hidden");
  const plannerEl = document.getElementById("plannerView"); if (plannerEl) plannerEl.classList.add("hidden");
  const planEl = document.getElementById("planView"); if (planEl) planEl.classList.add("hidden");
  const hubsEl = document.getElementById("hubsView"); if (hubsEl) hubsEl.classList.add("hidden");
}
function showOrganizationsView(){
  restorePageScroll();
  hideMainViews();
  const el = document.getElementById("organizationsView");
  if (el) el.classList.remove("hidden");
  setActiveTab("organizations");
  renderSocialHomepageStack();
  updateTabAria("tabOrganizations");
  renderOrganizationsView();
}

function showProfileView(){
  restorePageScroll();
  hideMainViews();
  document.getElementById("profileView").classList.remove("hidden");
  setActiveTab("profile");
  updateTabAria("tabProfile");
  refreshProfileUI();
}

function updateTabAria(activeTabId) {
  document.querySelectorAll('.tab[role="tab"]').forEach(t => {
    t.setAttribute('aria-selected', t.id === activeTabId ? 'true' : 'false');
  });
}
function showFeedView(){
  restorePageScroll();
  hideMainViews();
  document.getElementById("feedView").classList.remove("hidden");
  setActiveTab('network');
  updateTabAria('tabNetwork');
   
  if (_feedSubTab === "agenda") renderNetworkActivitySection();
}
function showNetworkView(){
  restorePageScroll();
  hideMainViews();
  document.getElementById("networkView").classList.remove("hidden");
  setActiveTab("network");
  renderNetworkTab();
  loadMemberCount();
  if (currentProfile?.id) loadConversationsList().catch(()=>{});
}

function startOfDay(d){
  const x = new Date(d);
  x.setHours(0,0,0,0);
  return x;
}
function endOfDay(d){
  const x = new Date(d);
  x.setHours(23,59,59,999);
  return x;
}
function renderTonightTab(){
  const tonightList = document.getElementById("tonightList");
  const recommendedList = document.getElementById("recommendedList");
  const recommendedSub = document.getElementById("recommendedSub");
  if (!tonightList || !recommendedList) return;
  if (!recommendedSub) return;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const twoDaysOut = new Date(now.getTime() + 2*24*60*60*1000);
  const weekEnd = new Date(now.getTime() + 7*24*60*60*1000);
  const twoWeeksEnd = new Date(now.getTime() + 14*24*60*60*1000);
  const cachedEvents = readEventsSnapshot();
  const tonightSource = tonightEventsCache.length ? tonightEventsCache : (allEvents.length ? allEvents : cachedEvents);
  const weekSource = thisWeekEventsCache.length ? thisWeekEventsCache : (allEvents.length ? allEvents : cachedEvents);

  const strictTonight = tonightSource.filter(e => {
    if (!e.start_time) return false;
    const d = safeDateValue(e.start_time);
    if (!d) return false;
    return d >= todayStart && d <= todayEnd;
  }).sort((a,b)=> safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));

  const activeRecent = tonightSource.filter(e => {
    const startMs = safeTimeMs(e?.start_time, -1);
    const endMs = safeTimeMs(e?.end_time, startMs);
    const nowTs = now.getTime();
    return startMs < nowTs && endMs >= (nowTs - 6*60*60*1000);
  }).sort((a,b)=> safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));

  const next48 = tonightSource.filter(e => {
    if (!e.start_time) return false;
    const d = safeDateValue(e.start_time);
    if (!d) return false;
    return d >= now && d <= twoDaysOut;
  }).sort((a,b)=> safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));

  const weeklyCandidates = weekSource.filter(e => {
    if (!e.start_time) return false;
    const d = safeDateValue(e.start_time);
    if (!d) return false;
    return d >= now && d <= weekEnd;
  }).sort((a,b)=> safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));

  const twoWeekCandidates = weekSource.filter(e => {
    if (!e.start_time) return false;
    const d = safeDateValue(e.start_time);
    if (!d) return false;
    return d >= now && d <= twoWeeksEnd;
  }).sort((a,b)=> safeTimeMs(a.start_time, Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time, Number.MAX_SAFE_INTEGER));

  const tonightEvents = dedupeEvents([
    ...strictTonight,
    ...activeRecent,
    ...next48,
    ...weeklyCandidates
  ]).slice(0, 8);

  const neighborhood = (currentProfile?.neighborhood || "").toLowerCase();
  let recommended = weeklyCandidates.filter(e => {
    const hay = `${e.location || ""} ${e.region || ""} ${e.description || ""}`.toLowerCase();
    return neighborhood && hay.includes(neighborhood);
  });

  if (!recommended.length && weeklyCandidates.length) {
    recommended = weeklyCandidates.slice(0, 6);
    recommendedSub.textContent = neighborhood
      ? `No direct matches for ${currentProfile.neighborhood} yet — showing best picks this week.`
      : "Add your neighborhood in Profile to personalize this section.";
  } else if (!recommended.length && twoWeekCandidates.length) {
    recommended = twoWeekCandidates.slice(0, 6);
    recommendedSub.textContent = "This week is light right now — showing the next best upcoming picks.";
  } else {
    recommendedSub.textContent = `Recommended for ${currentProfile?.neighborhood || "you"} this week.`;
  }

  function itemHtml(e){
    const image = getEventCardImage(e);
    const imageHtml = image ? `<img class="tonight-thumb" src="${escapeHtml(image)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous">` : "";
    const key = String(e.id || "");
    const state = eventActionState(key);
    const info = attendeeInfo(e.id);
    return `
      <div class="tonight-item dynamic" onclick="openEventModal('${escapeHtml(key)}')">
        ${imageHtml}
        <div class="tonight-card-copy">
          <div class="tonight-kicker">${escapeHtml(e.category || "Tonight")} · ${escapeHtml(e.region || "Los Angeles")}</div>
          <h4>${escapeHtml(lajtDisplayTitle(e.title || "Event"))}</h4>
          <div class="tonight-meta">${formatDate(e.start_time)} · ${escapeHtml(e.location || "Location TBA")}</div>
          <div class="tonight-chiprow">
            <div class="tonight-chip">✨ ${info.rsvps} going</div>
            <div class="tonight-chip">❤️ ${info.likes} likes</div>
          </div>
          <p class="tonight-note">${escapeHtml((e.description || "Open this event for the full card, share, calendar, and profile actions.").slice(0,120))}</p>
          <div class="tonight-actions">
            <button class="rsvp" onclick="event.stopPropagation(); openEventModal('${escapeHtml(key)}'); return false;">Open Event</button>
            <button class="rsvp going-btn ${state.going ? "active" : ""}" onclick="event.stopPropagation(); return handleGoing('${escapeHtml(key)}', this)">${state.going ? "Going ✓" : "Going"}</button>
            <button class="like-btn saved-btn ${state.saved ? "active" : ""}" onclick="event.stopPropagation(); return handleSaveEvent('${escapeHtml(key)}', this)">${state.saved ? "Saved ✓" : "Save to Profile"}</button>
          </div>
        </div>
      </div>`;
  }

  tonightList.innerHTML = tonightEvents.length
    ? tonightEvents.map(itemHtml).join("")
    : `<div class="empty">No events showing for tonight yet.</div>`;

  recommendedList.innerHTML = recommended.length
    ? recommended.map(itemHtml).join("")
    : `<div class="empty">No upcoming events for this week yet.</div>`;
}

function showTonightView(){
  restorePageScroll();
  hideMainViews();
  document.getElementById("tonightView").classList.remove("hidden");
  setActiveTab("tonight");
  updateTabAria("tabTonight");
  renderTonightTab();
}



async function createPersonalInviteCode(){
  if (!currentProfile?.id) return null;
  try{
    const client = await ensureSupabaseClient();
    if (client) {
      const { data, error } = await client.rpc("create_invite_link", {
        p_inviter_profile_id: currentProfile.id
      });
      if (error) throw error;
      return data?.invite_code || data?.[0]?.invite_code || null;
    }
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/create_invite_link`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        p_inviter_profile_id: currentProfile.id
      })
    });
    if (!resp.ok) throw new Error(await resp.text().catch(() => "Invite creation failed"));
    const data = await resp.json().catch(() => null);
    return data?.invite_code || data?.[0]?.invite_code || null;
  }catch(err){
    console.error("createPersonalInviteCode failed", err);
    return null;
  }
}

function buildPersonalFriendInviteUrl(inviteCode){
  const inviteUrl = new URL("https://lajewishtonight.com/");
  inviteUrl.searchParams.set("add_friend", "1");
  inviteUrl.searchParams.set("invite", String(inviteCode || ""));
  
  return inviteUrl.toString();
}


async function shareTonightWithFriends(ev){return addFriendViaWhatsapp(ev);}


async function inviteViaWhatsAppFromFindFriends(ev){return addFriendViaWhatsapp(ev);}



function openWhatsAppNative(message){
  const encoded = encodeURIComponent(message || "");
  const nativeUrl = `whatsapp://send?text=${encoded}`;
  const webUrl = `https://wa.me/?text=${encoded}`;
  let didLeavePage = false;
  const markLeft = () => {
    didLeavePage = true;
    window.removeEventListener("pagehide", markLeft);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("blur", markLeft);
  };
  const onVisibilityChange = () => { if (document.hidden) markLeft(); };
  window.addEventListener("pagehide", markLeft, { once: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("blur", markLeft, { once: true });
  window.location.href = nativeUrl;
  setTimeout(() => {
    if (!didLeavePage && !document.hidden) { markLeft(); window.location.href = webUrl; }
  }, 1500);
}

function addFriendViaWhatsapp(ev){
  if(ev?.preventDefault)ev.preventDefault();
  const code=window.lajtTakeInvite66?.();
  const name=String(currentProfile?.name||'').trim();
  const url=code?buildPersonalFriendInviteUrl(code):'https://lajewishtonight.com/';
  const message=code?`Hey! 👋 ${name?"It's "+name+". ":""}I'm on LA Jewish Tonight! Add me as a friend so we can discover Jewish events and share plans together.\n\nConnect with me here:\n${url}`:`Hey! 👋 Join me on LA Jewish Tonight! Discover Jewish events and connect with friends.\n\n${url}`;
  openWhatsAppNative(message);
  if(code){try{upsertPendingWhatsappInvite({invite_code:code,status:'invite_sent'});}catch(e){console.warn('Invitation tracking',e);}}
  return false;
}
function buildCalendarLink(event){
  const start = event.start_time ? new Date(event.start_time).toISOString().replace(/[-:]/g,'').replace('.000','') : '';
  const end = event.end_time ? new Date(event.end_time).toISOString().replace(/[-:]/g,'').replace('.000','') : '';
  const text = encodeURIComponent(event.title || 'Event');
  const details = encodeURIComponent((event.description || '') + (event.rsvp_link && !String(event.description||'').includes(event.rsvp_link) ? `\n\nRSVP: ${event.rsvp_link}` : ''));
  const location = encodeURIComponent(event.location || '');
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${start}/${end}&details=${details}&location=${location}`;
}

function showGatePop(){if(window.L117){window.L117.login();return;}
  const el = document.getElementById("gatePop");
  if (el) el.style.display = "block";
}
function hideGatePop(){
  const el = document.getElementById("gatePop");
  if (el) el.style.display = "none";
}
function goToProfileFromGate(){
  hideGatePop();
  showProfileView();
}
function openEventModal(eventId){
  if(!eventId) return;
  currentModalEventId = String(eventId);
  const _src = (allEvents&&allEvents.length?allEvents:[]).concat(tonightEventsCache||[]).concat(thisWeekEventsCache||[]);
  const event = _src.find(e => e && String(e.id) === String(eventId));
  if (!event){ showToast("Event details not available"); return; }
  const info = attendeeInfo(event.id);
  const rsvp = getEventRegistrationLink(event);
  const cal = buildCalendarLink(event);
  const wa = whatsAppShareUrl(event);
  document.getElementById("eventModalContent").innerHTML = `
    <div class="card" style="box-shadow:none;border:none;margin:0;">
      <div class="card-copy" style="padding:0 0 12px;">
        <h3 class="title" style="margin-top:4px;">${escapeHtml(lajtDisplayTitle(event.title || "Event"))}</h3>
        <p class="desc">${escapeHtml(event.description || "Details coming soon.")}</p>
      </div>
      ${renderEventImageTag(event, "image")}
      <div class="details">${formatDate(event.start_time)} · ${escapeHtml(event.location || "Location TBA")}</div>
      ${premiumAttendeeStrip(event.id, { limit: 6 })}
      <section class="v58-actions" aria-label="Event actions">
        <div class="v58-register">${rsvp ? `<a class="modal-rsvp" href="${escapeHtml(rsvp)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">Register with organizer ↗</a>` : `<button class="modal-rsvp" type="button" onclick="showToast('No organizer registration link is available yet')">Registration link pending</button>`}</div>
        <div class="v58-plans">
          <button type="button" class="v58-plan ${info.state.going ? 'active' : ''}" aria-pressed="${!!info.state.going}" onclick="return handleGoing('${escapeHtml(String(event.id || ""))}', this)">${info.state.going ? '✓ Added to My Plans' : '+ Add to My Plans'}</button>
          <button type="button" class="v58-invite" onclick="openSendToFriend('${escapeHtml(String(event.id || ""))}')">Invite on LAJT</button>
        </div>
        <div class="v58-toolbar">
          <button type="button" class="${info.state.liked ? 'active' : ''}" aria-pressed="${!!info.state.liked}" onclick="return handleLike('${escapeHtml(String(event.id || ""))}', this)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg><span>${info.state.liked ? 'Liked' : 'Like'} · ${info.likes}</span></button>
          <button type="button" class="${info.state.saved ? 'active' : ''}" aria-pressed="${!!info.state.saved}" onclick="return handleSaveEvent('${escapeHtml(String(event.id || ""))}', this)"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg><span>${info.state.saved ? 'Saved' : 'Save'}</span></button>
          <button type="button" onclick="showToast('Comments coming soon')" aria-label="Comments, coming soon"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/></svg><span>Comments · ${info.comments}</span></button>
          <a href="${escapeHtml(wa)}" target="_blank" rel="noopener noreferrer" aria-label="Invite Friends via WhatsApp"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/></svg><span>Invite Friends via WhatsApp</span></a>
          <a href="${escapeHtml(cal)}" target="_blank" rel="noopener noreferrer" aria-label="Add to calendar"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-9 3v5m-2.5-2.5h5"/></svg><span>Calendar</span></a>
        </div>
        <div class="v58-count">${info.rsvps} going</div>
      </section>
      ${renderEventMapPreview(event)}
    </div>`;
  document.getElementById("eventModalOverlay").style.display = "flex";
  document.body.classList.add('modal-open');
}
function closeEventModal(ev){
  if (!ev || ev.target.id === "eventModalOverlay"){
    document.getElementById("eventModalOverlay").style.display = "none";
    document.body.classList.remove('modal-open');
  }
}

window.sendFriendRequestToProfile = sendFriendRequestToProfile;
window.acceptFriendRequestById = acceptFriendRequestById;
window.declineFriendRequestById = declineFriendRequestById;
window.acceptFriendRequestFromProfile = acceptFriendRequestFromProfile;
window.addFriendViaWhatsapp = addFriendViaWhatsapp;
window.openChatWithProfile = openChatWithProfile;
window.openConversationRow = openConversationRow;
window.closeChatThread = closeChatThread;
window.submitChatMessage = submitChatMessage;
window.handleChatInputKeydown = handleChatInputKeydown;
window.openConversationsList = openConversationsList;
window.closeConversationsList = closeConversationsList;
window.loadDurableNotifications = loadDurableNotifications;
window.refreshNotificationBellFromSupabase = refreshNotificationBellFromSupabase;
window.subscribeToNotifications = subscribeToNotifications;
window.markNotificationsRead = markNotificationsRead;








function showInviteModal(event) {
  const overlay = document.getElementById('inviteOverlay');
  if (!overlay) return;
  const title = (event && event.title) ? event.title : 'Event added';
  const el = document.getElementById('inviteCardName');
  const et = document.getElementById('inviteCardEvent');
  if (el) el.textContent = 'Added to My Plans ✓';
  if (et) et.textContent = title;
  const openBtn = document.getElementById('inviteWaBtn');
  const link = getEventRegistrationLink(event);
  if (openBtn) {
    const next = document.createElement(link ? 'a' : 'button');
    next.id = openBtn.id; next.className = openBtn.className;
    next.textContent = link ? 'Register with organizer ↗' : 'Registration link pending';
    if (link) { next.href = link; next.target = '_blank'; next.rel = 'noopener noreferrer'; }
    else { next.type = 'button'; next.disabled = true; }
    openBtn.replaceWith(next);
  }
  overlay.classList.add('open');
  document.body.classList.add('modal-open');
}
function closeInviteModal() {
  var overlay = document.getElementById('inviteOverlay');
  if (overlay) { overlay.classList.remove('open'); document.body.classList.remove('modal-open'); }
}
function handleInviteOverlayClick(ev) {
  if (ev && ev.target === document.getElementById('inviteOverlay')) closeInviteModal();
}



var _shabbatActive = false;
var _shabbatBanner = null;

let _shabbatTiming = { candle: '7:08 PM', havdalah: '8:06 PM' };

async function refreshShabbatTiming(){
  try{
    const url = 'https://www.hebcal.com/shabbat?cfg=json&geonameid=5368361&M=on&b=18';
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Shabbat timing fetch failed');
    const data = await res.json();
    const items = Array.isArray(data?.items) ? data.items : [];
    const candle = items.find(item => String(item?.category || '').toLowerCase() === 'candles');
    const havdalah = items.find(item => String(item?.category || '').toLowerCase().includes('havdalah'));
    function fmt(item){
      if (!item?.date) return '';
      const d = new Date(item.date);
      return d.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'});
    }
    _shabbatTiming = {
      candle: fmt(candle) || '7:08 PM',
      havdalah: fmt(havdalah) || ''
    };
    updateShabbatBannerTiming();
  }catch(err){
    console.warn('Using fallback Shabbat timing', err);
    _shabbatTiming = { candle: '7:08 PM', havdalah: '8:06 PM' };
    updateShabbatBannerTiming();
  }
}
function getCandleLightingTime() {
  return _shabbatTiming.candle || '7:02 PM';
}
function updateShabbatBannerTiming(){
  var candleEl = document.getElementById('shabbatCandleTime');
  if (candleEl) candleEl.textContent = getCandleLightingTime();
}

function isShabbatEvent(e){
  var text = ((e.title||'')+(e.description||'')+(e.category||'')+(e.organization||'')).toLowerCase();
  var kw = ['shabbat dinner','shabbat supper','friday night dinner','kabbalat shabbat','havdalah','shabbos dinner','shabbat shalom','friday shabbat','shabbat celebration','friday night shabbat','jewish friday','oneg shabbat'];
  return kw.some(function(k){ return text.includes(k); });
}
function toggleShabbatMode() {
  _shabbatActive = !_shabbatActive;
  var feedView = document.getElementById('feedView');
  var btn = document.getElementById('shabbatToggle');
  if (!feedView) return;
  if (_shabbatActive) {
    feedView.classList.add('shabbat-mode-on');
    if (btn) { btn.classList.add('active'); btn.textContent = '🕯️ Shabbat on'; }
    if (!_shabbatBanner) {
      _shabbatBanner = document.createElement('div');
      _shabbatBanner.id = 'shabbatBanner';
      _shabbatBanner.className = 'shabbat-banner';
      _shabbatBanner.innerHTML =
        '<h3>🕯️ Shabbat Shalom</h3>' +
        '<p>Shabbat dinners &amp; Havdalah only. Tap off to see all events.</p>' +
        '<div class="candle-row">' +
          '<div style="width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:rgba(199,162,87,.14);border:1px solid rgba(199,162,87,.22);font-size:22px;flex-shrink:0">🕯️</div>' +
          '<div>' +
            '<div class="candle-time" id="shabbatCandleTime">' + getCandleLightingTime() + '</div>' +
            '<div class="candle-label">Candle lighting · This Friday · Los Angeles</div>' +
          '</div>' +
        '</div>' +
        '<button class="host-cta-btn" onclick="showToast(&quot;Hosting coming soon!&quot;)">🏠 Host a Shabbat dinner</button>';
    }
    var feedSectionEl = document.getElementById('feedSection');
    if (feedSectionEl && !document.getElementById('shabbatBanner')) {
      feedSectionEl.insertBefore(_shabbatBanner, feedSectionEl.firstChild);
    }
    updateShabbatBannerTiming();
    refreshShabbatTiming();
    var shabbatEvts = allEvents.filter(isShabbatEvent);
    var feedEl = document.getElementById('feed');
    if (feedEl) feedEl.innerHTML = shabbatEvts.length ? dedupeEvents(shabbatEvts).slice(0,24).map(eventCard).join('') : '<div class="empty">No Shabbat dinners or Havdalah events found yet. Check back closer to Friday.</div>';
    var st = document.getElementById('statusText');
    if (st) st.textContent = shabbatEvts.length + ' Shabbat events';
    showToast('Shabbat mode on — dinners & Havdalah only 🕯️');
  } else {
    feedView.classList.remove('shabbat-mode-on');
    if (btn) { btn.classList.remove('active'); btn.textContent = '🕯️ Shabbat mode'; }
    var ex = document.getElementById('shabbatBanner');
    if (ex && ex.parentNode) ex.parentNode.removeChild(ex);
    applyCurrentFilters();
    showToast('Shabbat mode off');
  }
}



var _leafletLoaded = false;
var _leafletMap = null;
var _leafletMarkers = [];
let _mapHasFittedOnce = false;

 
var LA_NEIGHBORHOODS = {
   
  'santa monica':       [34.0195,-118.4912],
  'venice':             [33.9850,-118.4695],
  'brentwood':          [34.0489,-118.4748],
  'west hollywood':     [34.0900,-118.3617],
  'beverly hills':      [34.0736,-118.4004],
  'beverly grove':      [34.0763,-118.3617],
  'west la':            [34.0411,-118.4391],
  'westwood':           [34.0635,-118.4452],
  'century city':       [34.0567,-118.4173],
  'pico-robertson':     [34.0506,-118.3860],
  'palms':              [34.0253,-118.4125],
  'culver city':        [34.0219,-118.3965],
  'mar vista':          [34.0012,-118.4291],
  'playa del rey':      [33.9584,-118.4391],
  'marina del rey':     [33.9775,-118.4515],
  'hollywood':          [34.0928,-118.3287],
  'west hollywood':     [34.0900,-118.3617],
  'silver lake':        [34.0869,-118.2706],
  'los feliz':          [34.1069,-118.2905],
  'echo park':          [34.0784,-118.2603],
  'koreatown':          [34.0584,-118.3002],
  'fairfax':            [34.0736,-118.3617],
  'mid-wilshire':       [34.0624,-118.3428],
  'miracle mile':       [34.0612,-118.3416],
  'hancock park':       [34.0736,-118.3457],
  'larchmont':          [34.0786,-118.3213],
  'studio city':        [34.1464,-118.3876],
  'sherman oaks':       [34.1509,-118.4490],
  'van nuys':           [34.1794,-118.4480],
  'encino':             [34.1539,-118.5007],
  'tarzana':            [34.1678,-118.5490],
  'valley village':     [34.1676,-118.4010],
  'north hollywood':    [34.1872,-118.3816],
  'toluca lake':        [34.1526,-118.3405],
  'burbank':            [34.1808,-118.3090],
  'glendale':           [34.1425,-118.2551],
  'downtown':           [34.0430,-118.2673],
  'dtla':               [34.0430,-118.2673],
  'arts district':      [34.0405,-118.2333],
  'boyle heights':      [34.0374,-118.2148],
  'east la':            [34.0239,-118.1720],
  'mid-city':           [34.0517,-118.3488],
  'pico blvd':          [34.0196,-118.4912],
  'melrose':            [34.0836,-118.3462],
  'sunset strip':       [34.0900,-118.3810],
  'los angeles':        [34.0522,-118.2437],
  'la':                 [34.0522,-118.2437],
   
  'hillel':             [34.0706,-118.4452],
  'jcc':                [34.0625,-118.3760],
  'sinai temple':       [34.0627,-118.4270],
  'wilshire blvd temple':[34.0629,-118.3280],
  'cedars':             [34.0762,-118.3806],
  'valley beth shalom': [34.1567,-118.4428],
  'temple israel':      [34.0590,-118.3413],
  'american jewish':    [34.0625,-118.3760],
  'beth jacob':         [34.0498,-118.3852]
};

function guessLatLng(event) {
  var loc = String(event.location || event.region || '').toLowerCase();
   
  var clean = loc.replace(/\b(suite|ste|apt|unit|#|floor|fl)\s*\d+/g,'').replace(/,\s*ca(lifornia)?\b.*/,'').trim();
  var best = null;
  var bestLen = 0;
  Object.keys(LA_NEIGHBORHOODS).forEach(function(key) {
    if (clean.includes(key) && key.length > bestLen) {
      best = LA_NEIGHBORHOODS[key];
      bestLen = key.length;
    }
  });
  if (best) {
    var seed = String(event.id||event.title||'').split('').reduce(function(n,c){return n+c.charCodeAt(0);},0);
    return [best[0]+(seed%17-8)*0.0012, best[1]+(seed%13-6)*0.0012];
  }
   
  var s2 = String(event.id||'').split('').reduce(function(n,c){return n+c.charCodeAt(0);},42);
  return [34.0522+(s2%30-15)*0.004, -118.2437+(s2%23-11)*0.006];
}



function getGeocodeCache(){
  try{ return JSON.parse(localStorage.getItem('lajt_geocode_v2')||'{}')||{}; }catch(e){ return {}; }
}
function setGeocodeCache(c){
  try{ localStorage.setItem('lajt_geocode_v2',JSON.stringify(c||{})); }catch(e){}
}
function locationLookupKey(ev){
  return String((ev&&(ev.location||ev.region||''))||'').trim().toLowerCase().slice(0,120);
}
 
var _geocodeQueue = [];
var _geocoding = false;
function _processGeocodeQueue(){
  if(_geocoding || !_geocodeQueue.length) return;
  _geocoding = true;
  var item = _geocodeQueue.shift();
  var query = item.query + ', Los Angeles, CA, USA';
  fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&q='+encodeURIComponent(query),{
    headers:{'Accept':'application/json','User-Agent':'LAJewishTonight/1.0'}
  }).then(function(r){ return r.ok ? r.json() : []; })
    .then(function(data){
      var c = getGeocodeCache();
      var latlng = null;
      if(Array.isArray(data)&&data[0]&&data[0].lat&&data[0].lon){
        latlng = [parseFloat(data[0].lat),parseFloat(data[0].lon)];
        if(isFinite(latlng[0])&&isFinite(latlng[1])){ c[item.key]=latlng; setGeocodeCache(c); }
        else latlng=null;
      }
      item.resolve(latlng || item.fallback);
    })
    .catch(function(){ item.resolve(item.fallback); })
    .finally(function(){
      _geocoding = false;
      setTimeout(_processGeocodeQueue, 220);
    });
}
async function geocodeEventLatLng(ev){
  var key = locationLookupKey(ev);
  if(!key) return guessLatLng(ev);
  if(/virtual|online|zoom/i.test(key)) return guessLatLng(ev);
  var c = getGeocodeCache();
  if(c[key]&&Array.isArray(c[key])&&c[key].length===2) return c[key];
  var fallback = guessLatLng(ev);
   
  var locStr = String(ev.location||ev.region||'Los Angeles');
   
  var query = /los angeles|la,|\bca\b|california/i.test(locStr) ? locStr : locStr + ', Los Angeles CA';
  return new Promise(function(resolve){
    _geocodeQueue.push({key:key, query:query, fallback:fallback, resolve:resolve});
    _processGeocodeQueue();
  });
}
function loadLeaflet(cb) {
  if (typeof L !== 'undefined') { cb(); return; }
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
  document.head.appendChild(css);
  var js = document.createElement('script');
  js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
  js.onload = cb;
  js.onerror = function() {
    var loading = document.getElementById('mapLoading');
    if (loading) loading.textContent = 'Map unavailable — check connection';
  };
  document.head.appendChild(js);
}

function makeMapIcon(category, rsvps){
  var r = Math.min(24, 12 + Math.floor((rsvps||0)/4));
  var col = {'Social':'#103252','Shabbat':'#7a5300','Learning':'#166534','Culture':'#831843','Holiday':'#7a5300'}[category]||'#103252';
  var border = {'Social':'#c7a257','Shabbat':'#f59e0b','Learning':'#4ade80','Culture':'#f472b6','Holiday':'#f59e0b'}[category]||'#c7a257';
  var letter = (category||'S').charAt(0);
  return L.divIcon({
    className:'',
    html:'<div style="width:'+(r*2)+'px;height:'+(r*2)+'px;border-radius:50%;background:'+col+';border:2.5px solid '+border+';display:flex;align-items:center;justify-content:center;color:#fff;font-size:'+(r<16?'9':'11')+'px;font-weight:900;box-shadow:0 4px 12px rgba(16,50,82,.4);cursor:pointer;animation:markerDrop .55s cubic-bezier(.2,.9,.2,1)">'+letter+'</div>',
    iconSize:[r*2,r*2],iconAnchor:[r,r],popupAnchor:[0,-(r+6)]
  });
}
function addMapMarker(event, latlng){
  if(!_leafletMap) return;
  var info = getSocialSnapshot(event.id);
  var rsvps = info.rsvps||0;
  var cat = event.category||'Social';
  var icon = makeMapIcon(cat, rsvps);
  var title = escapeHtml(lajtDisplayTitle(event.title||'Event'));
  var loc = escapeHtml(event.location||'Los Angeles');
  var date = escapeHtml(formatDate(event.start_time));
  var id = escapeHtml(String(event.id||''));
  var going = info.state&&info.state.going;
  var popup = '<div class="map-popup">'
    +'<h4>'+title+'</h4>'
    +'<div class="mp-meta">'+date+'<br>📍 '+loc+'<br>'+rsvps+' going</div>'
    +'<div style="display:flex;gap:6px;margin-top:8px">'
    +'<button class="mp-btn" style="flex:1" onclick="openEventModal(&quot;'+id+'&quot;)">Details</button>'
    +'<button class="mp-btn" style="flex:1;background:var(--green)" onclick="handleGoing(&quot;'+id+'&quot;,this);closeAllPopups()">'+( going?'Going ✓':'Going')+'</button>'
    +'</div></div>';
  var marker = L.marker(latlng,{icon:icon}).addTo(_leafletMap);
  marker.bindPopup(popup,{maxWidth:260,minWidth:220,closeButton:true});
  _leafletMarkers.push(marker);
  return marker;
}
function closeAllPopups(){
  _leafletMarkers.forEach(function(m){ try{m.closePopup();}catch(e){} });
}
function renderMapPins(events){
  if(!_leafletMap||!events||!events.length) return;
  _leafletMarkers.forEach(function(m){try{_leafletMap.removeLayer(m);}catch(e){}});
  _leafletMarkers=[];
  _mapHasFittedOnce=false;

  var subset = events.slice(0,250);
  var bounds=[];
   
  subset.forEach(function(ev){
    var ll=guessLatLng(ev);
    addMapMarker(ev,ll);
    bounds.push(ll);
  });
  if(bounds.length){
    try{ _leafletMap.fitBounds(bounds,{padding:[30,30],maxZoom:12}); }catch(e){}
    _mapHasFittedOnce=true;
  }
   
  subset.forEach(function(ev, i){
    var m = _leafletMarkers[i];
    if(!m) return;
    var ll0 = guessLatLng(ev);
    geocodeEventLatLng(ev).then(function(ll){
      if(!ll||!m||!_leafletMap) return;
       
      var dlat=Math.abs(ll[0]-ll0[0]), dlng=Math.abs(ll[1]-ll0[1]);
      if(dlat>0.001||dlng>0.001){
        try{
          m.setLatLng(ll);
           
          var el=m.getElement();
          if(el){ el.style.animation='none'; void el.offsetWidth; el.style.animation=''; }
        }catch(e){}
      }
    }).catch(function(){});
  });
}

function initLeafletMap() {
  var container = document.getElementById('leafletMap');
  var loading = document.getElementById('mapLoading');
  if (!container) return;
  if (_leafletMap) {
     
    if (loading) loading.style.display = 'none';
    renderMapPins(getAllUpcomingEventsForMap());
    _leafletMap.invalidateSize();
    return;
  }
  loadLeaflet(function() {
    if (loading) loading.style.display = 'none';
    _leafletMap = L.map('leafletMap', {
      center: [34.0522, -118.2437],
      zoom: 11,
      zoomControl: true
    });
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
      crossOrigin: true
    }).addTo(_leafletMap);

    renderMapPins(getAllUpcomingEventsForMap());
  });
}

function showMapView() {
  hideMainViews();
  var mapEl = document.getElementById('mapView');
  if (mapEl) mapEl.classList.remove('hidden');
  setActiveTab('map');
  updateTabAria('tabMap');
  var evts = getAllUpcomingEventsForMap();
  var badge = document.getElementById('mapEventCount');
  if(badge) badge.textContent = evts.length + ' events';
  setTimeout(initLeafletMap, 80);
}




const PLANNER_STORAGE_KEY = 'lajt_planner_v1';
let _aiConversation = [];
let _aiThinking = false;

function plannerEventCard(e, badgeLabel) {
  const key = String(e.id || '');
  const state = eventActionState(key);
  const img = getEventCardImage(e);
  const imageHtml = img ? `<img class="planner-event-img" src="${escapeHtml(img)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous">` : "";
  const dateStr = formatDate(e.start_time);
  return `<div class="planner-event-card" style="${img ? '' : 'grid-template-columns:1fr;'}">
    ${imageHtml}
    <div>
      ${badgeLabel ? `<div style="font-size:10px;font-weight:900;color:var(--blue);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px">${escapeHtml(badgeLabel)}</div>` : ''}
      <div class="planner-event-title">${escapeHtml(lajtDisplayTitle(e.title || 'Event'))}</div>
      <div class="planner-event-meta">${escapeHtml(dateStr)}<br>${escapeHtml(e.location || 'Location TBA')}</div>
      <div class="planner-event-actions">
        <button class="planner-action-btn primary" onclick="openEventModal('${escapeHtml(key)}')">Open</button>
        <button class="planner-action-btn green" onclick="openSendToFriend('${escapeHtml(key)}')">Send →</button>
        <button class="planner-action-btn" onclick="event.stopPropagation();return handleSaveEvent('${escapeHtml(key)}',this)">${state.saved ? 'Saved ✓' : 'Save'}</button>
      </div>
    </div>
  </div>`;
}

function groupEventsByDate(events) {
  const groups = {};
  const today = new Date(); today.setHours(0,0,0,0);
  const tomorrow = new Date(today.getTime() + 86400000);
  events.forEach(e => {
    const d = safeDateValue(e.start_time);
    let label;
    if (!d) { label = 'Date TBA'; }
    else {
      const ed = new Date(d); ed.setHours(0,0,0,0);
      if (ed.getTime() === today.getTime()) label = 'Today';
      else if (ed.getTime() === tomorrow.getTime()) label = 'Tomorrow';
      else label = d.toLocaleDateString([], { weekday:'long', month:'short', day:'numeric' });
    }
    if (!groups[label]) groups[label] = [];
    groups[label].push(e);
  });
  return groups;
}

function renderPlannerList(containerId, events, badge) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!events.length) {
    el.innerHTML = `<div class="planner-empty">${badge === 'RSVP' ? 'No upcoming RSVPs yet. Tap Going on any event.' : badge === 'Saved' ? 'No saved events yet. Tap Save on any event.' : 'Loading recommendations…'}</div>`;
    return;
  }
  const groups = groupEventsByDate(events);
  let html = '';
  Object.keys(groups).forEach(label => {
    html += `<div class="planner-date-group">${escapeHtml(label)}</div>`;
    html += `<div style="display:grid;gap:10px;margin-bottom:4px">${groups[label].map(e => plannerEventCard(e, badge)).join('')}</div>`;
  });
  el.innerHTML = html;
}

function renderPlannerTab() {
  const nowTs = Date.now();
  const goingIds = new Set([
    ...Array.from(userRsvpEventIds || []).map(v => String(v)),
    ...Object.entries(localActions || {}).filter(([,v]) => v && v.going).map(([k]) => String(k))
  ]);
  const savedIds = new Set(Object.entries(localActions || {}).filter(([,v]) => v && v.saved).map(([k]) => String(k)));

  const rsvpEvents = getProfileEventSource()
    .filter(e => goingIds.has(String(e.id)) && e.start_time && safeTimeMs(e.start_time,-1) >= nowTs)
    .sort((a,b) => safeTimeMs(a.start_time,Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time,Number.MAX_SAFE_INTEGER));

  const savedEvents = getProfileEventSource()
    .filter(e => savedIds.has(String(e.id)) && e.start_time && safeTimeMs(e.start_time,-1) >= nowTs)
    .sort((a,b) => safeTimeMs(a.start_time,Number.MAX_SAFE_INTEGER) - safeTimeMs(b.start_time,Number.MAX_SAFE_INTEGER));

  const rec = getRecommendedEventsForProfile(4);

  const rc = document.getElementById('plannerRsvpCount'); if (rc) rc.textContent = rsvpEvents.length;
  const sc = document.getElementById('plannerSavedCount'); if (sc) sc.textContent = savedEvents.length;

  renderPlannerList('plannerRsvpList', rsvpEvents, 'RSVP');
  renderPlannerList('plannerSavedList', savedEvents, 'Saved');
  renderPlannerList('plannerRecommendedList', rec, '');
}

 
function aiAddMessage(role, text) {
  _aiConversation.push({ role, content: text });
  const msgs = document.getElementById('aiChatMessages');
  if (!msgs) return;
  const div = document.createElement('div');
  div.className = `ai-msg ${role === 'user' ? 'user' : 'assistant'}`;
  div.textContent = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function aiShowThinking() {
  const msgs = document.getElementById('aiChatMessages');
  if (!msgs) return null;
  const div = document.createElement('div');
  div.className = 'ai-msg thinking';
  div.id = 'aiThinkingMsg';
  div.textContent = 'Thinking…';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
  return div;
}

function aiRemoveThinking() {
  const el = document.getElementById('aiThinkingMsg');
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function buildEventContext() {
  const evts = allEvents.slice(0, 60);
  if (!evts.length) return 'No events loaded yet.';
  return evts.map(e => {
    const state = eventActionState(String(e.id||''));
    return `- "${e.title||'?'}" | ${formatDate(e.start_time)} | ${e.location||'?'} | ${e.category||'?'} | ${e.region||'LA'}${state.going?' [user going]':''}${state.saved?' [user saved]':''}`;
  }).join('\n');
}

async function sendAiMessage() {
  if (_aiThinking) return;
  const input = document.getElementById('aiInputBox');
  if (!input) return;
  const text = (input.value || '').trim();
  if (!text) return;
  input.value = '';
  input.style.height = 'auto';

  aiAddMessage('user', text);
  _aiThinking = true;
  const thinking = aiShowThinking();

  const systemPrompt = `You are a friendly, knowledgeable AI assistant for the "LA Jewish Tonight" events app.
You help users plan their week, find relevant events, and organize their social life in the LA Jewish community.
Keep replies concise (2-4 sentences), warm, and specific. Use the event data below to give real recommendations.

LOADED EVENTS:
${buildEventContext()}

USER PROFILE: ${currentProfile ? `Name: ${currentProfile.name||'?'}, Neighborhood: ${currentProfile.neighborhood||'not set'}` : 'Not logged in'}`;

  const messages = [
    ..._aiConversation.slice(-8).filter(m => m.role !== 'system'),
    { role: 'user', content: text }
  ];

  try {
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 400,
        system: systemPrompt,
        messages
      })
    });
    const data = await resp.json();
    const reply = (data.content || []).map(b => b.type === 'text' ? b.text : '').join('').trim();
    aiRemoveThinking();
    if (reply) {
      aiAddMessage('assistant', reply);
    } else {
      aiAddMessage('assistant', 'Sorry, I had trouble with that. Try asking about specific events or neighborhoods!');
    }
  } catch(err) {
    aiRemoveThinking();
    aiAddMessage('assistant', 'I\'m having trouble connecting right now. Check the events in your feed directly!');
    console.warn('AI chat error', err);
  }
  _aiThinking = false;
}

function sendAiQuick(text) {
  const input = document.getElementById('aiInputBox');
  if (input) { input.value = text; }
  sendAiMessage();
}

function aiInputKeydown(ev) {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    sendAiMessage();
  }
}



let _sendFriendEventId = null;

function openSendToFriend(eventId) {
  if (!requireProfileOrGate()) return false;
  _sendFriendEventId = String(eventId);
  const event = allEvents.find(e => String(e.id) === _sendFriendEventId);
  const nameEl = document.getElementById('sendFriendEventName');
  if (nameEl && event) nameEl.textContent = lajtDisplayTitle(event.title || 'Event');

  const listEl = document.getElementById('friendSendList');
  const friends = getAcceptedFriendProfilesForCurrentProfile();
  if (!listEl) return false;

  if (!friends.length) {
    listEl.innerHTML = '<div class="send-friend-no-friends">You don\'t have any connected friends yet. Add friends from the Network tab to send events.</div>';
  } else {
    listEl.innerHTML = friends.slice(0, 15).map(p => {
      const av = profileAvatarUrl(p)
        ? `<div class="friend-send-avatar"><img src="${escapeHtml(profileAvatarUrl(p))}" alt=""></div>`
        : `<div class="friend-send-avatar">${escapeHtml(getInitials(p.name||'?'))}</div>`;
      const id = escapeHtml(String(p.id || ''));
      return `<div class="friend-send-row" onclick="sendEventToFriendById('${id}')">
        ${av}
        <div>
          <div class="friend-send-name">${escapeHtml(p.name||'Friend')}</div>
          <div class="friend-send-hood">${escapeHtml(p.neighborhood||p.region||'')}</div>
        </div>
        <button class="friend-send-btn">Send</button>
      </div>`;
    }).join('');
  }

  var _sfo = document.getElementById('sendFriendOverlay'); if(_sfo){ _sfo.classList.add('open'); document.body.classList.add('modal-open'); }
  return false;
}

function getInviteEventById(){
  return (allEvents || []).find(e => String(e.id) === String(_sendFriendEventId || "")) || null;
}
function inviteEventViaWhatsApp(){return lajt7231Compose(getInviteEventById());}
function copyEventInviteLink(){
  const event = getInviteEventById();
  if (!event) return false;
  const link = createEventInviteLink(event.id);
  try{
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link);
    showToast("Invite link copied");
  }catch(_){ showToast("Copy this invite link: " + link); }
  try{ persistEventInviteRecord(null, "", "copy_link"); }catch(_){}
  return false;
}
function persistEventInviteRecord(recipientId, recipientName, method){
  const event = getInviteEventById(); if (!event) return;
  const senderId = String(currentProfile?.id || "guest");
  const dedupeKey = `event_invite:${senderId}:${String(recipientId || "external")}:${String(event.id || "")}:${String(method || "friend")}`;
  const invites = loadEventInvites();
  if (invites.some(i => String(i?.dedupeKey || "") === dedupeKey)) return;
  invites.unshift({
    id:`ei_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
    eventId:String(event.id || ""),
    eventTitle:event.title || "",
    eventTime:event.start_time || null,
    organization:event.organization || "",
    rsvpUrl:event.rsvp_link || "",
    senderId,
    senderName:currentProfile?.name || "Someone",
    recipientId:recipientId || null,
    recipientName:recipientName || "",
    method:method || "friend",
    status:"invited",
    createdAt:new Date().toISOString(),
    dedupeKey
  });
  saveEventInvites(invites.slice(0,200));
  if (recipientId){
    pushNotificationCard({
      type:"event_invite",
      event_id:String(event.id || ""),
      title:"Event invite",
      body:`${currentProfile?.name || "Someone"} invited ${recipientName || "a friend"} to ${event.title || "an event"}.`,
      read:false,
      dedupeKey
    });
    refreshNotifDot();
  }
}

function sendEventToFriendById(profileId) {
  const event = allEvents.find(e => String(e.id) === _sendFriendEventId);
  if (!event) { closeSendFriend(); return; }
  const friend = profilesById[String(profileId)] || {};
  try{ persistEventInviteRecord(profileId, friend.name || 'Friend', 'friend'); }catch(_){}
  const name = currentProfile?.name || 'A friend';
  const text = `${name} thought you'd love this event:\n\n📅 ${event.title||'Event'}\n🗓 ${formatDate(event.start_time)}\n📍 ${event.location||'Los Angeles'}${event.rsvp_link ? '\n🔗 ' + event.rsvp_link : ''}`;
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
  closeSendFriend();
  showToast(`Sent to ${friend.name || 'friend'} via WhatsApp ✓`);
}

function closeSendFriend() {
  const ov = document.getElementById('sendFriendOverlay');
  if (ov){ ov.classList.remove('open'); document.body.classList.remove('modal-open'); }
  _sendFriendEventId = null;
}

function handleSendFriendOverlayClick(ev) {
  if (ev && ev.target === document.getElementById('sendFriendOverlay')) closeSendFriend();
}









 
let _calView = 'month';           
let _calYear  = new Date().getFullYear();
let _calMonth = new Date().getMonth();    
let _calWeekStart = getWeekStart(new Date());  

const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function getWeekStart(d) {
  const s = new Date(d);
  s.setHours(0,0,0,0);
  s.setDate(s.getDate() - s.getDay());  
  return s;
}

 
function calEventClass(event) {
  const cat = (event.category || '').toLowerCase();
  if (cat.includes('shabbat') || cat.includes('holiday')) return 'shabbat';
  if (cat.includes('social') || cat.includes('party') || cat.includes('networking')) return 'social';
  if (cat.includes('learn') || cat.includes('class') || cat.includes('study') || cat.includes('workshop')) return 'learning';
  if (cat.includes('culture') || cat.includes('music') || cat.includes('art') || cat.includes('film')) return 'culture';
  return 'default';
}

 
function getAllCalEvents() {
  return upcomingOnly(allEvents || [])
    .filter(e => e.start_time && safeDateValue(e.start_time))
    .sort((a,b) => safeTimeMs(a.start_time,0) - safeTimeMs(b.start_time,0));
}

 
function buildCalIndex(events) {
  const idx = {};
  events.forEach(e => {
    const d = safeDateValue(e.start_time);
    if (!d) return;
    const key = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    if (!idx[key]) idx[key] = [];
    idx[key].push(e);
  });
  return idx;
}

function dateKey(y, m, d) {
  return y + '-' + String(m+1).padStart(2,'0') + '-' + String(d).padStart(2,'0');
}

 
function calMonthEventPill(event) {
  const cls = calEventClass(event);
  const title = escapeHtml(lajtDisplayTitle(event.title || 'Event').slice(0,18));
  const id = escapeHtml(String(event.id || ''));
  return `<span class="cal-event-dot ${cls}" onclick="event.stopPropagation();openEventModal('${id}')" title="${escapeHtml(lajtDisplayTitle(event.title||''))}">${title}</span>`;
}

 
function calDayEventCard(event) {
  const info = attendeeInfo(event.id);
  const key  = String(event.id || '');
  const img  = getEventCardImage(event);
  const cls  = calEventClass(event);
  const state = eventActionState(key);
  const time = (() => {
    const d = safeDateValue(event.start_time);
    return d ? d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}) : '';
  })();
  return `
  <div class="card" style="border-radius:18px" onclick="openEventModal('${escapeHtml(key)}')">
    <div class="card-head" style="padding:12px 14px 8px">
      <div class="avatar" style="border-radius:10px;width:36px;height:36px;font-size:11px">${escapeHtml((event.category||'LA').slice(0,2).toUpperCase())}</div>
      <div class="meta-wrap">
        <div class="org" style="font-size:13px">${escapeHtml(lajtDisplayTitle(event.title||'Event'))}</div>
        <div class="meta">${escapeHtml(time)} · ${escapeHtml(event.location||'Location TBA')}</div>
      </div>
      <span class="cal-event-dot ${cls}" style="pointer-events:none;white-space:nowrap;font-size:10px">${escapeHtml(event.category||'')}</span>
    </div>
    <div style="padding:0 14px 10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <div class="facepile" style="flex-shrink:0">${info.faces}</div>
      <div class="attend-text" style="flex:1">${escapeHtml(info.text)}</div>
      <button class="rsvp going-btn${state.going?' active':''}" style="padding:8px 12px;font-size:12px" onclick="event.stopPropagation();return handleGoing('${escapeHtml(key)}',this)">${state.going?'Going ✓':'Going'}</button>
      <button class="like-btn${state.liked?' active':''}" style="padding:8px 12px;font-size:12px" onclick="event.stopPropagation();return handleLike('${escapeHtml(key)}',this)">${state.liked?'Liked':'Like'}</button>
    </div>
  </div>`;
}

 
 
 
function renderCalMonth() {
  const body = document.getElementById('planBody');
  if (!body) return;

  const today = new Date();
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const idx = buildCalIndex(getAllCalEvents());

   
  document.getElementById('calMonthLabel').textContent = MONTHS[_calMonth] + ' ' + _calYear;

   
  const firstDay = new Date(_calYear, _calMonth, 1).getDay();
   
  const daysInMonth = new Date(_calYear, _calMonth+1, 0).getDate();
   
  const daysInPrev = new Date(_calYear, _calMonth, 0).getDate();

   
  const cells = [];
   
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrev - i, month: _calMonth - 1, year: _calYear, other: true });
  }
   
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, month: _calMonth, year: _calYear, other: false });
  }
   
  let trailing = 1;
  while (cells.length < 42) {
    cells.push({ day: trailing++, month: _calMonth + 1, year: _calYear, other: true });
  }

   
  const dowHtml = `<div class="cal-dow-row">${DOW.map(d=>`<div class="cal-dow">${d}</div>`).join('')}</div>`;

   
  const gridCells = cells.map(cell => {
     
    const cellDate = new Date(cell.year, cell.month, cell.day);
    const cy = cellDate.getFullYear();
    const cm = cellDate.getMonth();
    const cd = cellDate.getDate();
    const key = dateKey(cy, cm, cd);
    const evts = idx[key] || [];
    const isToday = key === todayKey;

    let dotsHtml = '';
    const MAX_DOTS = 3;
    if (evts.length) {
      const visible = evts.slice(0, MAX_DOTS);
      dotsHtml = visible.map(e => calMonthEventPill(e)).join('');
      if (evts.length > MAX_DOTS) {
        dotsHtml += `<span class="cal-more-dot">+${evts.length - MAX_DOTS} more</span>`;
      }
    }

    const todayClass = isToday ? ' is-today' : '';
    const otherClass = cell.other ? ' other-month' : '';
    const hasClass = evts.length ? ' has-events' : '';

    return `<div class="cal-day${todayClass}${otherClass}${hasClass}" onclick="openCalDay('${escapeHtml(key)}','${escapeHtml(cellDate.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'}))}')">
      <div class="cal-day-num">${cd}</div>
      ${dotsHtml}
    </div>`;
  }).join('');

  body.innerHTML = '<div class="plan-body-inner">' + dowHtml + `<div class="cal-grid">${gridCells}</div>` + '</div>';
}

 
 
 
function renderCalWeek() {
  const body = document.getElementById('planBody');
  if (!body) return;

  const today = new Date();
  today.setHours(0,0,0,0);
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const idx = buildCalIndex(getAllCalEvents());

   
  const days = Array.from({length:7}, (_,i) => {
    const d = new Date(_calWeekStart.getTime() + i * 86400000);
    return d;
  });

   
  const wStart = days[0];
  const wEnd   = days[6];
  let label = '';
  if (wStart.getMonth() === wEnd.getMonth()) {
    label = MONTHS[wStart.getMonth()] + ' ' + wStart.getFullYear();
  } else {
    label = MONTHS[wStart.getMonth()].slice(0,3) + ' – ' + MONTHS[wEnd.getMonth()].slice(0,3) + ' ' + wEnd.getFullYear();
  }
  document.getElementById('calMonthLabel').textContent = label;

   
  const colHeaders = days.map(d => {
    const key = dateKey(d.getFullYear(), d.getMonth(), d.getDate());
    const isToday = key === todayKey;
    const todayCls = isToday ? ' is-today' : '';
    return `<div class="cal-week-day-col${todayCls}">
      <div class="cal-week-day-name">${DOW[d.getDay()]}</div>
      <div class="cal-week-day-num">${d.getDate()}</div>
    </div>`;
  }).join('');

   
  const START_HOUR = 8;
  const END_HOUR   = 23;
  const HOUR_H     = 52;  

   
  const dayEvents = days.map(d => {
    const key = dateKey(d.getFullYear(), d.getMonth(), d.getDate());
    return idx[key] || [];
  });

   
  const allDayRows = days.map((d, colIdx) => {
    const noTime = dayEvents[colIdx].filter(e => {
      const sd = safeDateValue(e.start_time);
      if (!sd) return true;
      const h = sd.getHours(), m = sd.getMinutes();
      return h === 0 && m === 0;  
    });
    if (!noTime.length) return '<div style="min-height:4px"></div>';
    return noTime.map(e => {
      const cls = calEventClass(e);
      return `<div class="cal-week-event ${cls}" style="position:relative;margin:1px 1px;font-size:9px" onclick="openEventModal('${escapeHtml(String(e.id||''))}')">${escapeHtml(lajtDisplayTitle(e.title||'').slice(0,14))}</div>`;
    }).join('');
  });

   
  const timeRows = [];
  for (let h = START_HOUR; h <= END_HOUR; h++) {
    const label = h === 12 ? '12p' : h < 12 ? h+'a' : (h-12)+'p';
    const cols = days.map((d, colIdx) => {
       
      const evts = dayEvents[colIdx].filter(e => {
        const sd = safeDateValue(e.start_time);
        if (!sd) return false;
        return sd.getHours() === h && sd.getMinutes() < 60;
      });
      const blocks = evts.map(e => {
        const sd = safeDateValue(e.start_time);
        const ed = safeDateValue(e.end_time);
        const startMin = sd ? (sd.getMinutes()) : 0;
        const durationMin = (ed && sd) ? Math.max(30, (ed-sd)/60000) : 60;
        const topPct   = (startMin / 60) * 100;
        const heightPx = Math.min(HOUR_H * (END_HOUR - START_HOUR + 1), Math.max(22, (durationMin/60)*HOUR_H));
        const cls = calEventClass(e);
        const timeStr = sd ? sd.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}) : '';
        return `<div class="cal-week-event ${cls}" style="top:${topPct}%;height:${heightPx}px" onclick="event.stopPropagation();openEventModal('${escapeHtml(String(e.id||''))}')" title="${escapeHtml(lajtDisplayTitle(e.title||''))}">
          <div style="font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(lajtDisplayTitle(e.title||'').slice(0,16))}</div>
          ${timeStr?`<div style="font-weight:700;opacity:.8">${escapeHtml(timeStr)}</div>`:''}
        </div>`;
      }).join('');
      return `<div class="cal-week-col"><div class="cal-hour-line" style="height:${HOUR_H}px">${blocks}</div></div>`;
    }).join('');
    timeRows.push(`<div class="cal-time-label">${label}</div>${cols}`);
  }

   
  const allDayGrid = `<div style="display:grid;grid-template-columns:38px repeat(7,1fr);gap:0;padding:2px 18px 4px;border-bottom:1px solid var(--line)">
    <div style="font-size:9px;color:var(--muted);text-align:right;padding-right:6px;padding-top:4px">All day</div>
    ${allDayRows.map(r => `<div>${r}</div>`).join('')}
  </div>`;

  const timeGrid = `<div class="cal-week-grid" style="padding:0 18px;overflow-y:auto;max-height:calc(100vh - 220px);-webkit-overflow-scrolling:touch">
    ${timeRows.join('')}
  </div>`;

  const dayHeader = `<div class="cal-week-day-header" style="padding:0 18px 0 56px;display:grid;grid-template-columns:repeat(7,1fr);gap:0">${colHeaders}</div>`;

  body.innerHTML = dayHeader + allDayGrid + timeGrid;

   
  const grid = body.querySelector('.cal-week-grid');
  if (grid) {
    requestAnimationFrame(() => { grid.scrollTop = (9 - START_HOUR) * HOUR_H; });
  }
}

 
 
 
 

function renderCal() {
  if (_calView === 'month') renderCalMonth();
  else renderCalWeek();
}

function calPrev() {
  if (_calView === 'month') {
    _calMonth--;
    if (_calMonth < 0) { _calMonth = 11; _calYear--; }
  } else {
    _calWeekStart = new Date(_calWeekStart.getTime() - 7*86400000);
  }
  renderCal();
}
function calNext() {
  if (_calView === 'month') {
    _calMonth++;
    if (_calMonth > 11) { _calMonth = 0; _calYear++; }
  } else {
    _calWeekStart = new Date(_calWeekStart.getTime() + 7*86400000);
  }
  renderCal();
}
function calGoToday() {
  const now = new Date();
  _calYear  = now.getFullYear();
  _calMonth = now.getMonth();
  _calWeekStart = getWeekStart(now);
  renderCal();
}

 
 
 
function openCalDay(dateKeyStr, displayLabel) {
  document.body.classList.add('modal-open');
  const idx = buildCalIndex(getAllCalEvents());
  const evts = idx[dateKeyStr] || [];
  const overlay = document.getElementById('calDayOverlay');
  const titleEl = document.getElementById('calDaySheetTitle');
  const listEl  = document.getElementById('calDayEventsList');
  if (!overlay || !titleEl || !listEl) return;

  titleEl.textContent = displayLabel;
  if (evts.length) {
    listEl.innerHTML = evts.map(calDayEventCard).join('');
  } else {
    listEl.innerHTML = `<div class="cal-no-events"><div class="cal-no-events-icon">📅</div>No events on this day.</div>`;
  }
  overlay.classList.add('open');
}
function closeCalDaySheet() {
  const ov = document.getElementById('calDayOverlay');
  if (ov) ov.classList.remove('open');
  document.body.classList.remove('modal-open');
}
function handleCalDayOverlayClick(ev) {
  if (ev && ev.target === document.getElementById('calDayOverlay')) closeCalDaySheet();
}

 
 
 
function showPlanView(startView) {
  hideMainViews();
  const el = document.getElementById('planView');
  if (el) el.classList.remove('hidden');
  setActiveTab('plan');
  updateTabAria('tabPlan');
  if (startView) setPlanView(startView);
  else renderPlan();
}
 





let _agendaFilter = 'all';
const AGENDA_SORTS = ['soonest','latest','category'];
let _agendaSortIdx = 0;

function agendaSortLabel(){ return ['Soonest ↕','Latest ↕','Category ↕'][_agendaSortIdx]; }

function setAgendaFilter(f){
  _agendaFilter = f;
  document.querySelectorAll('.agenda-chip').forEach(function(c){
    c.classList.toggle('active', c.dataset.filter === f);
  });
  renderAgenda();
}
function cycleAgendaSort(){
  _agendaSortIdx = (_agendaSortIdx + 1) % AGENDA_SORTS.length;
  var btn = document.getElementById('agendaSortBtn');
  if(btn) btn.textContent = agendaSortLabel();
  renderAgenda();
}

function getAgendaEvents(){
  var allSrc = getProfileEventSource ? getProfileEventSource() : (allEvents||[]);
  var goingIds = new Set([
    ...Array.from(userRsvpEventIds||[]).map(function(v){return String(v);}),
    ...Object.entries(localActions||{}).filter(function(kv){return kv[1]&&kv[1].going;}).map(function(kv){return String(kv[0]);})
  ]);
  var savedIds = new Set(Object.entries(localActions||{}).filter(function(kv){return kv[1]&&kv[1].saved;}).map(function(kv){return String(kv[0]);}));
  var likedIds = new Set(Object.entries(localActions||{}).filter(function(kv){return kv[1]&&kv[1].liked;}).map(function(kv){return String(kv[0]);}));

  var now = Date.now();
  var oneWeekOut = now + 7*86400000;

  var pool = allSrc;
  switch(_agendaFilter){
    case 'going':   pool = pool.filter(function(e){ return goingIds.has(String(e.id||'')); }); break;
    case 'saved':   pool = pool.filter(function(e){ return savedIds.has(String(e.id||'')); }); break;
    case 'liked':   pool = pool.filter(function(e){ return likedIds.has(String(e.id||'')); }); break;
    case 'upcoming': pool = pool.filter(function(e){ var t=safeTimeMs(e.start_time,-1); return t>=now&&t<=oneWeekOut; }); break;
    default:  
      pool = pool.filter(function(e){
        var k=String(e.id||'');
        return goingIds.has(k)||savedIds.has(k)||likedIds.has(k)||safeTimeMs(e.start_time,-1)>=now;
      });
  }

   
  switch(AGENDA_SORTS[_agendaSortIdx]){
    case 'latest':   pool.sort(function(a,b){ return safeTimeMs(b.start_time,0)-safeTimeMs(a.start_time,0); }); break;
    case 'category': pool.sort(function(a,b){ return (a.category||'').localeCompare(b.category||''); }); break;
    default:         pool.sort(function(a,b){ return safeTimeMs(a.start_time,Number.MAX_SAFE_INTEGER)-safeTimeMs(b.start_time,Number.MAX_SAFE_INTEGER); });
  }
  return {pool:pool, goingIds:goingIds, savedIds:savedIds, likedIds:likedIds};
}

function agendaFormatTime(dt){
  if(!dt) return '';
  return dt.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
}

function agendaEventRow(event, goingIds, savedIds, likedIds){
  var k = String(event.id||'');
  var state = eventActionState(k);
  var d = safeDateValue(event.start_time);
  var now = new Date(); now.setHours(0,0,0,0);
  var isToday = d && new Date(d).setHours(0,0,0,0) === now.getTime();
  var dayNum = d ? d.getDate() : '—';
  var monthAbbr = d ? d.toLocaleString([],{month:'short'}) : '';
  var timeStr = d ? agendaFormatTime(d) : 'Time TBA';
  var img = getEventCardImage(event);
  var imageHtml = img ? `<div class="agenda-thumb"><img src="${escapeHtml(img)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous"></div>` : "";
  var title = escapeHtml(lajtDisplayTitle(event.title||'Event'));
  var loc = escapeHtml(event.location||'Location TBA');
  var cat = escapeHtml(event.category||'');
  var isGoing = goingIds.has(k);
  var isSaved = savedIds.has(k);
  var isLiked = likedIds.has(k);

  var badges = '';
  if(isGoing) badges += '<span class="agenda-badge going">Going ✓</span>';
  if(isSaved) badges += '<span class="agenda-badge saved">Saved</span>';
  if(isLiked) badges += '<span class="agenda-badge liked">Liked</span>';
  if(cat) badges += '<span class="agenda-badge cat">'+cat+'</span>';

  return `<div class="agenda-event-row" onclick="openEventModal('${escapeHtml(k)}')">
    <div class="agenda-date-col${isToday?' today':''}">
      <div class="agenda-date-day">${dayNum}</div>
      <div class="agenda-date-month">${escapeHtml(monthAbbr)}</div>
    </div>
    ${imageHtml}
    <div class="agenda-event-content">
      <div class="agenda-event-title">${title}</div>
      <div class="agenda-event-meta">${escapeHtml(timeStr)} · ${loc}</div>
      ${badges ? `<div class="agenda-event-badges">${badges}</div>` : ''}
      <div class="agenda-event-action-row">
        <button type="button" class="agenda-action-btn${isGoing?' green':''}" onclick="event.stopPropagation();return handleGoing('${escapeHtml(k)}',this)">${isGoing?'Going ✓':'Going'}</button>
        <button type="button" class="agenda-action-btn${isSaved?' primary':''}" onclick="event.stopPropagation();return handleSaveEvent('${escapeHtml(k)}',this)">${isSaved?'Saved ✓':'Save'}</button>
        <button type="button" class="agenda-action-btn" onclick="event.stopPropagation();openSendToFriend('${escapeHtml(k)}')">Send →</button>
      </div>
    </div>
  </div>`;
}

function renderAgendaTodayStrip(todayEvents){
  var strip = document.getElementById('agendaTodayStrip');
  if(!strip) { console.warn("agendaTodayStrip not found"); return; }
  if(!todayEvents.length){ strip.innerHTML=''; return; }
  var today = new Date();
  var label = today.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
  var cards = todayEvents.map(function(ev){
    var k = String(ev.id||'');
    var state = eventActionState(k);
    var img = getEventCardImage(ev);
    var imageHtml = img ? `<img src="${escapeHtml(img)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" crossorigin="anonymous">` : "";
    var d = safeDateValue(ev.start_time);
    var timeStr = d ? agendaFormatTime(d) : '';
    return `<div class="agenda-today-card" onclick="openEventModal('${escapeHtml(k)}')">
      ${imageHtml}
      <div class="agenda-today-card-body">
        <div class="agenda-today-card-title">${escapeHtml(ev.title||'Event')}</div>
        <div class="agenda-today-card-meta">${escapeHtml(timeStr)} · ${escapeHtml(ev.location||'')}</div>
        <div class="agenda-today-card-actions">
          <button type="button" class="agenda-today-pill${state.going?' green':''}" onclick="event.stopPropagation();return handleGoing('${escapeHtml(k)}',this)">${state.going?'Going ✓':'Going'}</button>
          <button type="button" class="agenda-today-pill" onclick="event.stopPropagation();openEventModal('${escapeHtml(k)}')">Details</button>
        </div>
      </div>
    </div>`;
  }).join('');
  strip.innerHTML = `<div class="agenda-today-header">
    <div class="agenda-today-dot"></div>
    <div class="agenda-today-label">Today</div>
    <div class="agenda-today-date">${escapeHtml(label)}</div>
  </div>
  <div class="agenda-today-scroll">${cards}</div>`;
}




function renderNetworkActivitySection(){
  const listEl = document.getElementById('agendaList');
  const countEl = document.getElementById('agendaCount');
  const stripEl = document.getElementById('agendaTodayStrip');
  const sortBtn = document.getElementById('agendaSortBtn');
  if (!listEl) return;
  if (stripEl) stripEl.innerHTML = '';
  if (sortBtn) sortBtn.style.display = 'none';
  if (countEl) countEl.textContent = 'Network';

  const activity = (typeof buildRecentFriendActivity === 'function') ? buildRecentFriendActivity(12) : [];
  const rows = activity.slice(0, 14);
  const hasRealNetwork = rows.length > 0;

  if (!hasRealNetwork){
    listEl.innerHTML = `<div class="agenda-empty" style="text-align:left;">
      <div class="agenda-empty-icon">👥</div>
      <div class="agenda-empty-text"><strong>Network Activity</strong><br>Add friends to see real updates from your LAJT circle.</div>
      <div style="margin-top:12px;"><a href="#" class="profile-friends-btn primary" onclick="return addFriendViaWhatsapp(event)">Add a Friend</a></div>
    </div>`;
    return;
  }

  listEl.innerHTML = rows.map(item => {
    const text = String(item.body || '');
    const match = (allEvents || []).find(e => text.includes(String(e?.title || '')));
    const eventId = match?.id ? String(match.id) : String(item?.event_id || item?.eventId || '');
    const who = item.profile || null;
    const initials = typeof getInitials === 'function' ? getInitials((who?.name || 'FR')) : 'FR';
    const avatar = who?.photo_url ? `<div class="network-avatar"><img src="${escapeHtml(who.photo_url)}" alt=""></div>` : `<div class="network-avatar">${escapeHtml(initials)}</div>`;
    return `<div class="pending-request-row" style="padding:10px 0;border-top:1px solid #eee4d6;">
      ${avatar}
      <div class="pending-request-copy">
        <div class="pending-request-name">${escapeHtml(text)}</div>
        <div class="profile-friend-meta">${escapeHtml(formatNotificationTime(item.created_at))}${match ? ` · ${escapeHtml(formatDate(match.start_time))}` : ''}</div>
      </div>
      ${eventId ? `<button class="pending-request-btn accept" onclick="return openEventModal('${escapeHtml(eventId)}')">Details</button>` : `<button class="pending-request-btn" onclick="return showNetworkView()">View</button>`}
    </div>`;
  }).join('');
}

function renderAgenda(){
  var listEl = document.getElementById('agendaList');
  var countEl = document.getElementById('agendaCount');
  if(!listEl){ console.warn("agendaList not found — renderPlan() must run first in agenda mode"); return; }

  var result = getAgendaEvents();
  var pool = result.pool;
  var {goingIds, savedIds, likedIds} = result;

   
  var today = new Date(); today.setHours(0,0,0,0);
  var tomorrow = new Date(today.getTime()+86400000);
  var todayEvents = pool.filter(function(e){
    var t = safeDateValue(e.start_time);
    return t && new Date(t).setHours(0,0,0,0) === today.getTime();
  });
  renderAgendaTodayStrip(todayEvents);

  if(countEl) countEl.textContent = pool.length + ' event' + (pool.length!==1?'s':'');

  if(!pool.length){
    listEl.innerHTML = `<div class="agenda-empty">
      <div class="agenda-empty-icon">🗂️</div>
      <div class="agenda-empty-text">No events here yet.<br>RSVP, save, or like events to see them here.</div>
    </div>`;
    return;
  }

   
  if(AGENDA_SORTS[_agendaSortIdx]==='category'){
     
    var byCat = {};
    pool.forEach(function(e){
      var c = e.category||'Community';
      if(!byCat[c]) byCat[c]=[];
      byCat[c].push(e);
    });
    var html='';
    Object.keys(byCat).sort().forEach(function(cat){
      html += `<div class="agenda-day-divider">${escapeHtml(cat)}</div>`;
      html += `<div style="padding:0 18px">`+byCat[cat].map(function(e){return agendaEventRow(e,goingIds,savedIds,likedIds);}).join('')+`</div>`;
    });
    listEl.innerHTML = html;
    return;
  }

   
  var byDate = {};
  var dateOrder = [];
  pool.forEach(function(e){
    var d = safeDateValue(e.start_time);
    var key = d ? (d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')) : 'no-date';
    if(!byDate[key]){ byDate[key]=[];dateOrder.push(key); }
    byDate[key].push(e);
  });
  var html='';
  dateOrder.forEach(function(dk){
    var d = dk==='no-date' ? null : new Date(dk+'T12:00:00');
    var label='';
    if(!d) label='Date TBA';
    else {
      var diff = Math.round((new Date(dk+'T00:00:00')-today)/(86400000));
      if(diff===0) label='Today · '+d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
      else if(diff===1) label='Tomorrow · '+d.toLocaleDateString([],{weekday:'long',month:'short',day:'numeric'});
      else label = d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric'});
    }
    html += `<div class="agenda-day-divider">${escapeHtml(label)}</div>`;
    html += `<div style="padding:0 18px">`+byDate[dk].map(function(e){return agendaEventRow(e,goingIds,savedIds,likedIds);}).join('')+`</div>`;
  });
  listEl.innerHTML = html;
}

 



let _planView = 'month';  

function setPlanView(v) {
  _planView = (v === 'agenda') ? 'month' : v;
   
  ['month','week'].forEach(function(m){
    var btn = document.getElementById('planBtn'+m.charAt(0).toUpperCase()+m.slice(1));
    if(btn) btn.classList.toggle('active', m===_planView);
  });
   
  var calNav = document.getElementById('planCalNav');
  var agFilt  = document.getElementById('planAgendaFilters');
  if(calNav) calNav.style.display = '';
  if(agFilt) agFilt.classList.add('hidden');
  renderPlan();
}

function renderPlan() {
  var body = document.getElementById('planBody');
  if(!body) return;
  if(_planView === 'month') {
    renderCalMonth();
  } else if(_planView === 'week') {
    renderCalWeek();
  } else {
    renderCalMonth();
  }
}

 




const STREAK_KEY = 'lajt_streak_v1';

function loadStreak(){
  try{ return JSON.parse(localStorage.getItem(STREAK_KEY)||'null')||{count:0,lastDate:null,days:[]}; }
  catch(e){ return {count:0,lastDate:null,days:[]}; }
}


function todayStr(){ return new Date().toISOString().slice(0,10); }







const TICKER_MESSAGES = [
  'Sarah K. just RSVPd to a Shabbat dinner in Pico',
  'Josh A. saved 3 events this week',
  'Maya R. is going to a rooftop mixer in WeHo',
  'Eli W. and 4 others RSVPd to a Westside social',
  'Talia B. just shared an event with her crew',
  '12 people RSVPd in the last hour',
  'New Shabbat dinner added near Santa Monica',
  'The Westside is the hottest spot tonight',
  'Pico-Robertson crowd is building fast',
  'Your neighborhood has 3 events this week',
];
let _tickerIdx = 0;
let _tickerInterval = null;

function startTicker(){
  renderTickerMessage();
  clearInterval(_tickerInterval);
  _tickerInterval = setInterval(function(){
    _tickerIdx = (_tickerIdx+1) % TICKER_MESSAGES.length;
    var txt = document.getElementById('tickerText');
    if(txt){ txt.style.opacity='0'; setTimeout(function(){
       
      if(allEvents && allEvents.length > 0) injectLiveTickerData();
      else { txt.textContent=TICKER_MESSAGES[_tickerIdx]; txt.style.opacity='1'; txt.style.transition='opacity .3s'; }
    },300); }
  }, 4500);
}

function renderTickerMessage(){
  var txt = document.getElementById('tickerText');
  var time = document.getElementById('tickerTime');
  if(txt) txt.textContent = TICKER_MESSAGES[_tickerIdx];
  if(time) time.textContent = 'now';
}

function injectLiveTickerData(){
   
  if(!allEvents||!allEvents.length) return;
  const rndEvent = allEvents[Math.floor(Math.random()*Math.min(allEvents.length,10))];
  if(!rndEvent) return;
  const info = getSocialSnapshot(rndEvent.id);
  const msgs = [
    info.rsvps + ' people are going to ' + (rndEvent.title||'an event').slice(0,28),
    'New: ' + (rndEvent.title||'Event').slice(0,32) + ' · ' + (rndEvent.region||'LA'),
    (rndEvent.location||'').slice(0,30) + ' is on the list tonight',
  ];
  var txt = document.getElementById('tickerText');
  if(txt){ txt.style.opacity='0'; setTimeout(function(){ txt.textContent=msgs[Math.floor(Math.random()*msgs.length)]; txt.style.opacity='1'; },300); }
}



function renderTheMoveHero(){
  var wrap = document.getElementById('theMoveWrap');
  if(!wrap) return;
  wrap.innerHTML = '';
}



function renderNeighborhoodHeat(){
  var row = document.getElementById('hoodHeatRow');
  if(!row) return;
  activeHoodFilter = '';
  row.innerHTML = '';
}





function renderFomoStrip(){
  var wrap = document.getElementById('fomoStripWrap');
  if(!wrap) return;
  wrap.innerHTML = '';
}
















function setFeedSubTab(tab) {
  tab = tab === 'agenda' ? 'agenda' : 'feed';
  const previous = _feedSubTab;
  const isNetwork = tab === 'agenda';
  _feedSubTab = tab;
  const home = document.getElementById('feedView');
  const feed = document.getElementById('feedSection');
  const network = document.getElementById('agendaSection');
  home.dataset.homePanel = tab;
  // A home subview is either active and interactive or completely excluded from the layout.
  for (const [view, active] of [[feed, !isNetwork], [network, isNetwork]]) {
    view.classList.toggle('active', active);
    view.hidden = !active;
    view.inert = !active;
    view.setAttribute('aria-hidden', String(!active));
  }
  document.getElementById('feedSubFeed').classList.toggle('active', !isNetwork);
  const toggle = document.getElementById('feedSubAgenda');
  toggle.classList.toggle('active', isNetwork);
  toggle.dataset.target = isNetwork ? 'feed' : 'agenda';
  toggle.setAttribute('aria-expanded', String(isNetwork));
  const label = isNetwork ? 'Events' : 'My Network';
  document.getElementById('feedSubSwitchLabel').textContent = label;
  toggle.setAttribute('aria-label', label);
  setActiveTab('network');
  updateTabAria('tabNetwork');
  if (isNetwork) renderNetworkActivitySection();
  if (previous !== tab) window.scrollTo(0, 0);
}



let _deferredInstallPrompt = null;
const INSTALL_DISMISSED_KEY = 'lajt_install_dismissed_v1';

window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  _deferredInstallPrompt = e;
  if (!localStorage.getItem(INSTALL_DISMISSED_KEY)) {
    var strip = document.getElementById('installStrip');
    if (strip) strip.classList.add('visible');
  }
});

window.addEventListener('appinstalled', function() {
  var strip = document.getElementById('installStrip');
  if (strip) strip.classList.remove('visible');
  _deferredInstallPrompt = null;
});

function triggerInstall() {
  if (_deferredInstallPrompt) {
    _deferredInstallPrompt.prompt();
    _deferredInstallPrompt.userChoice.then(function(result) {
      if (result.outcome === 'accepted') dismissInstall();
      _deferredInstallPrompt = null;
    });
  } else {
     
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      showToast('Tap the Share button ↑ then "Add to Home Screen"');
    } else {
      showToast('Open this page in Chrome to install as an app');
    }
  }
}

function dismissInstall() {
  localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
  var strip = document.getElementById('installStrip');
  if (strip) strip.classList.remove('visible');
}

 
(function() {
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.navigator.standalone;
  if (isIOS && !localStorage.getItem(INSTALL_DISMISSED_KEY)) {
    setTimeout(function() {
      var strip = document.getElementById('installStrip');
      if (strip) strip.classList.add('visible');
    }, 3000);
  }
})();




let __lajtUserFilterInteracted = false;
function lajtMarkUserFilterInteracted(){ __lajtUserFilterInteracted = true; }

function hasOpenOverlay(){
  return !!document.querySelector('.modal-overlay[style*="display: flex"], .invite-overlay.open, .send-friend-overlay.open, .cal-day-sheet-overlay.open, .gate-pop[style*="display: block"]');
}
function restorePageScroll(force){
  try{
    if (!force && hasOpenOverlay()) return;
    document.documentElement.style.overflowY = 'auto';
    document.documentElement.style.overflowX = 'hidden';
    document.documentElement.style.overflow = 'auto';
    document.documentElement.style.height = 'auto';
    document.documentElement.style.position = 'static';
    document.body.style.overflowY = 'auto';
    document.body.style.overflowX = 'hidden';
    document.body.style.overflow = 'auto';
    document.body.style.position = 'static';
    document.body.style.width = '100%';
    document.body.style.height = 'auto';
    document.body.style.maxHeight = 'none';
    document.body.style.touchAction = 'pan-y';
    document.body.classList.remove('modal-open');
    document.querySelectorAll('.app').forEach(function(el){
      el.style.overflowY = 'visible';
      el.style.webkitOverflowScrolling = 'touch';
      el.style.touchAction = 'pan-y';
    });
  }catch(e){}
}


try{
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
}catch(_){ }
function lajtForceInitialTopOnLoad(){
  try{
    if (__lajtUserFilterInteracted) return;
    if (hasOpenOverlay && hasOpenOverlay()) return;
    const root = document.scrollingElement || document.documentElement || document.body;
    if (root && root.scrollTo) root.scrollTo({ top:0, left:0, behavior:"auto" });
    window.scrollTo(0, 0);
  }catch(_){ }
}
window.addEventListener("DOMContentLoaded", () => {
  lajtForceInitialTopOnLoad();
  requestAnimationFrame(lajtForceInitialTopOnLoad);
  setTimeout(lajtForceInitialTopOnLoad, 250);
  setTimeout(lajtForceInitialTopOnLoad, 700);
  setTimeout(lajtForceInitialTopOnLoad, 1400);
}, { once:true });
window.addEventListener("load", () => {
  lajtForceInitialTopOnLoad();
  setTimeout(lajtForceInitialTopOnLoad, 150);
}, { once:true });
window.addEventListener("pageshow", (event) => {
  if (event && event.persisted) setTimeout(lajtForceInitialTopOnLoad, 0);
});

window.addEventListener('pageshow', restorePageScroll);
window.addEventListener('focus', restorePageScroll);
window.addEventListener('touchend', function(){ setTimeout(restorePageScroll, 0); }, { passive:true });
window.addEventListener('click', function(){ setTimeout(restorePageScroll, 0); }, true);
setInterval(function(){
  if (!hasOpenOverlay()) restorePageScroll();
}, 1200);


const EVENT_IMAGE_CACHE_KEY = "lajt_event_image_cache_v1";
let _eventImageCache = null;
let _eventImageRefreshInFlight = false;

function detectRuntimeEnvironment(){
  detectRuntimeLayout();
}
window.addEventListener('resize', detectRuntimeEnvironment, { passive:true });
window.addEventListener('orientationchange', detectRuntimeEnvironment, { passive:true });
function readEventImageCache(){
  if (_eventImageCache) return _eventImageCache;
  try{
    const parsed = JSON.parse(localStorage.getItem(EVENT_IMAGE_CACHE_KEY) || '{}');
    _eventImageCache = parsed && typeof parsed === 'object' ? parsed : {};
  }catch(err){
    _eventImageCache = {};
  }
  return _eventImageCache;
}
function writeEventImageCache(){
  try{ localStorage.setItem(EVENT_IMAGE_CACHE_KEY, JSON.stringify(_eventImageCache || {})); }catch(err){}
}
function decodeMaybeUrl(value){
  if (!value) return '';
  let out = String(value).trim();
  for (let i = 0; i < 3; i++){
    try{
      const decoded = decodeURIComponent(out);
      if (decoded === out) break;
      out = decoded;
    }catch(err){ break; }
  }
  return out;
}
function extractUrlFromTextBlock(text){
  if (!text) return [];
  const matches = String(text).match(/https?:\/\/[^\s<>")']+/gi) || [];
  return Array.from(new Set(matches.map(v => v.replace(/[),.;]+$/,'')).filter(Boolean)));
}
function normalizePossibleEventUrl(rawUrl){
  const raw = decodeMaybeUrl(rawUrl);
  if (!raw || raw === '#') return '';
  try{
    const u = new URL(raw);
    const qp = ['url','u','q','continue','redirect','redirect_url','redirect_uri','eventurl','event_url','target','dest','destination','link'];
    for (const key of qp){
      const nested = u.searchParams.get(key);
      if (nested && /^https?:/i.test(decodeMaybeUrl(nested))) return normalizePossibleEventUrl(nested);
    }
    if (/calendar\.google\.com$/i.test(u.hostname) || /google\.com$/i.test(u.hostname)){
      const textHints = [u.searchParams.get('details'), u.searchParams.get('text'), u.searchParams.get('location')].filter(Boolean).join(' ');
      const urls = extractUrlFromTextBlock(textHints);
      if (urls.length) return normalizePossibleEventUrl(urls[0]);
    }
    return u.toString();
  }catch(err){
    return raw;
  }
}
function candidateEventLinks(event){
  const rawCandidates = [
    event?.rsvp_link,
    event?.public_event_url,
    event?.event_url,
    event?.google_event_url,
    event?.google_calendar_url,
    event?.source_url,
    event?.url,
    event?.description,
    event?.notes,
    event?.image_url
  ].filter(Boolean);
  const found = [];
  const push = (value) => {
    const normalized = normalizePossibleEventUrl(value);
    if (normalized && normalized !== '#' && !found.includes(normalized)) found.push(normalized);
  };
  rawCandidates.forEach(push);
  extractUrlFromTextBlock([event?.description, event?.notes, event?.location].filter(Boolean).join(' ')).forEach(push);
  return found.filter(link => !/^mailto:|^tel:/i.test(link));
}



function normalizeRealEventImageUrl(value){
  if (!value) return '';
  if (Array.isArray(value)) return normalizeRealEventImageUrl(value[0]);
  if (typeof value === 'object') return normalizeRealEventImageUrl(value.url || value.src || value.href || value.image_url || value.photo_url);
  let img = decodeMaybeUrl(value || '').replace(/\\//g,'/').replace(/&amp;/g,'&').trim();
  if (!img) return '';
  if (/^\/\//.test(img)) img = `https:${img}`;
  if (!/^https?:\/\//i.test(img)) return '';
  if (isPlaceholderEventImageUrl(img)) return '';
  return img;
}
function isPlaceholderEventImageUrl(value){
  const url = String(value || '').toLowerCase();
  if (!url) return true;
  return /unsplash\.com\/photo-(1515169067868-5387ec356754|1511795409834-ef04bbd61622|1528605248644-14dd04022da1)/i.test(url)
    || /api\.microlink\.io\/screenshot/i.test(url)
    || /(?:placeholder|fallback|default-event|generic-event|fake-event|hero-fallback|jewish-la-event|la-jewish-tonight)/i.test(url);
}
const LAJT_ARCHIVE_FLYERS = Array.isArray(window.LAJT_IMAGE_MANIFEST) ? window.LAJT_IMAGE_MANIFEST : [];
function lajtArchiveEntry(event){
  const norm = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const title = ' '+norm(event?.title || event?.name)+' ';
  const org = norm(event?.organization || event?.org_name);
  const combined = ' '+org+' '+title.trim()+' ';
  const when = event?.start_time || event?.date;
  const localDay = !when ? '' : /^\d{4}-\d\d-\d\d$/.test(when) ? when : new Date(when).toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'});
  const context = combined + norm([event?.host,event?.venue,event?.location,event?.rsvp_link].join(' '))+' ';
  const specific = (date, title) => (!localDay || localDay===date) && LAJT_ARCHIVE_FLYERS.find(f=>f.title===title);
  if (/ new year(?: s|s)? shabbat /.test(title) && (/village synagogue|7866 fountain|villagesynagogue/.test(context) || (localDay==='2027-01-08' && title.trim()==='new year shabbat' && !org))) return specific('2027-01-08','Village Synagogue – New Year Shabbat') || null;
  if (/ shabbat /.test(title) && /young jewish brentwood|chabad (?:of )?brentwood| yjb |chabadbw/.test(context)) return specific('2027-01-08','Young Jewish Brentwood – Shabbat Dinner') || null;
  if (/ shabbat /.test(title) && /yes chef|yeschef|chef jeremy/.test(context)) return specific('2027-01-08','Yes Chef Shabbat No. 5 – Chef Jeremy') || null;
  if (/ hike /.test(title) && /south bay jewish|sbjewish|dia s trail|1308 paseo del mar/.test(context) && localDay==='2027-01-03') return specific(localDay,'South Bay Jewish – Post New Year’s Hike (Ages 21–40)');
  const matches = LAJT_ARCHIVE_FLYERS.filter(f => (!f.date || !localDay || localDay===f.date) && f.aliases.some(a => title.includes(' '+norm(a)+' ') || combined.includes(' '+norm(a)+' ')));
   
  const westwoodContext = norm([event?.location,event?.venue,event?.address,event?.region,event?.neighborhood,event?.description,org].filter(Boolean).join(' '));
  if (/\b(chanukah|hanukkah|hanukah|chanukkah)\b/.test(title) && /\b(live|lego)\b/.test(title) && /\b(broxton|westwood|wilshire corridor)\b/.test(westwoodContext) && !/\b(sherman oaks|galleria)\b/.test(title+' '+westwoodContext)) {
    const match = LAJT_ARCHIVE_FLYERS.find(f => f.title === 'Chabad Wilshire Corridor Chanukah Live – Broxton Plaza');
    if (match) return match;
  }
  if (/after\s*party/.test(title)) { const after = matches.find(f => /afterparty/i.test(f.title)); if (after && matches.length === 1) return after; }
  return matches.sort((a,b) => Math.max(...b.aliases.filter(x=>combined.includes(' '+norm(x)+' ')).map(x=>norm(x).length),0)-Math.max(...a.aliases.filter(x=>combined.includes(' '+norm(x)+' ')).map(x=>norm(x).length),0))[0] || null;
}
function lajtArchiveFlyer(event){return lajtArchiveEntry(event)?.src || ''; }
function getEventImageSources(event){
  const sources = [];
  const seen = new Set();
  const push = (value) => {
    if (Array.isArray(value)) { value.forEach(push); return; }
    const normalized = normalizeRealEventImageUrl(value);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    sources.push(normalized);
  };

  const archiveFlyer = lajtArchiveFlyer(event);
  if (archiveFlyer) { seen.add(archiveFlyer); sources.push(archiveFlyer); }
  push(event?.image);
  push(event?.image_url);
  push(event?.photo_url);
  push(event?.hero_image);
  push(event?.thumbnail);
  push(event?.link_preview_image);
  push(event?.og_image);
  push(event?.preview_image);

  const cacheKey = String(event?.id || '');
  if (cacheKey){
    const cache = readEventImageCache();
    push(cache[cacheKey]);
  }

  return sources;
}
function hasRealEventImage(event){
  return getEventImageSources(event).length > 0;
}
const EVENT_CARD_PLACEHOLDER_SVGS = [
  { bg1:'#071a2f', bg2:'#12395f', gold:'#c7a257', text:'Jewish LA Event' },
  { bg1:'#0c2742', bg2:'#1f5480', gold:'#e0bc6b', text:'Community Night' },
  { bg1:'#10213a', bg2:'#5b4521', gold:'#f0d58e', text:'LA Jewish Tonight' },
  { bg1:'#18223a', bg2:'#6d4d8a', gold:'#f2c46d', text:'Young Jewish LA' },
  { bg1:'#0d2a33', bg2:'#26736b', gold:'#e9c46a', text:'Shabbat Social' },
  { bg1:'#1d1833', bg2:'#6f43c2', gold:'#f4d35e', text:'Community Mixer' },
  { bg1:'#112b46', bg2:'#2d5d9f', gold:'#ffd166', text:'Friends Going' },
  { bg1:'#241a2e', bg2:'#b85c7a', gold:'#f7d794', text:'LA Night Out' },
  { bg1:'#15311f', bg2:'#2f7b42', gold:'#f0d58e', text:'Meet Your People' },
  { bg1:'#2b2118', bg2:'#a58240', gold:'#ffe0a3', text:'Local Jewish Event' }
];

const LAJT_PREMIUM_COVERS_68 = {"community": "assets/18d4962d557828c5.webp", "dining": "assets/7baa5993388e7aab.webp", "music": "assets/75d55b9cc79e08c1.webp", "chanukah": "assets/727e1802ef83ada5.webp", "social": "assets/8b2fd70d96451b87.webp", "outdoors": "assets/b6bf023847c524d4.webp"};
function getEventPlaceholderImage(event,compact=false){
 const primary=[event?.title,event?.name,event?.category].join(' ').toLowerCase();
 const secondary=String(event?.description||'').toLowerCase();
 const rules=[[/hanukk|hanuk|chanuk|chanukk|menorah|latke|dreidel/,'chanukah'],[/hiking|\bhike\b|outdoor|adventure|nature walk|beach walk/,'outdoors'],[/concert|live music|comedy|entertainment|film screening|\bdj\b|performance/,'music'],[/shabbat|shabbos|oneg|dinner|dining|brunch|lunch|supper/,'dining'],[/network|professional|singles|speed dating|matchmaking|mixer|social|party|happy hour|nightlife/,'social']];
 const match=rules.find(r=>r[0].test(primary))||rules.find(r=>r[0].test(secondary));
 const cover=LAJT_PREMIUM_COVERS_68[match?match[1]:'community'];
 const title=String(event?.title||event?.name||'').replace(/^\[[^\]]*\]\s*/,'').trim();
 if(!title)return cover;
 if(compact)return 'data:image/svg+xml;placeholder=1;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="297" viewBox="0 0 600 297"><image href="${cover}" width="600" height="440" preserveAspectRatio="none"/></svg>`);
  
 const xml=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const clean=title.replace(/\s+/g,' ');
 const limit=clean.length>100?48:clean.length>58?38:30;
 const lines=[];let line='';
 for(const word of clean.split(' ')){
  if(line&&(line+' '+word).length>limit){lines.push(line);line='';}
  line+=(line?' ':'')+word;
 }
 if(line)lines.push(line);
 const size=Math.min(32,Math.floor(112/Math.max(1,lines.length)),Math.floor(920/Math.max(...lines.map(x=>Array.from(x).length),1)*1.6));
 const step=size*1.16, start=310+(112-lines.length*step)/2+size*.8;
 const text=lines.map((x,i)=>`<text x="300" y="${start+i*step}" font-size="${size}" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif" font-weight="700">${xml(x)}</text>`).join('');
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="440" viewBox="0 0 600 440"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#071629" stop-opacity="0"/><stop offset=".38" stop-color="#071629" stop-opacity=".82"/><stop offset="1" stop-color="#071629" stop-opacity=".95"/></linearGradient></defs><image href="${cover}" width="600" height="440" preserveAspectRatio="none"/><rect x="0" y="270" width="600" height="170" fill="url(#shade)"/>${text}</svg>`;
 return 'data:image/svg+xml;placeholder=1;charset=utf-8,'+encodeURIComponent(svg);
}
function eventPlaceholderImage(event){
  return getEventPlaceholderImage(event);
}
function resolveEventCardImage(event){
  try{
    const real = getEventImageSources(event)[0];
    if (real) return { src: real, source: 'real' };
  }catch(err){
    console.warn('Could not resolve event image, using placeholder', err);
  }
  return { src: eventPlaceholderImage(event), source: 'placeholder' };
}
function getEventCardImage(event){
  return resolveEventCardImage(event).src;
}
function renderEventImageTag(event, className, extraAttrs, href, linkAttrs, singleImage){
  const resolved = resolveEventCardImage(event);
  const fallback = className==='pic117' ? getEventPlaceholderImage(event,true) : eventPlaceholderImage(event);
  if(className==='pic117'&&resolved.source==='placeholder')resolved.src=fallback;
  const gallery = lajtArchiveEntry(event)?.gallery || [];
  const img = `<img class="${escapeHtml(className || 'image')}" src="${escapeHtml(resolved.src || fallback)}" data-placeholder-src="${escapeHtml(fallback)}" data-image-source="${escapeHtml(resolved.source)}" onerror="handleEventImgError(this)" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" ${extraAttrs || ''}>`;
  const linked = href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener" ${linkAttrs || ''}>${img}</a>` : img;
  if(singleImage || gallery.length<2)return linked;
  const key=LAJT_ARCHIVE_FLYERS.indexOf(lajtArchiveEntry(event));
  return `<div class="v52-flyer-gallery" data-gallery="${key}" data-slide="0">${linked}<button type="button" class="v52-flyer-next" aria-label="Next event image" onclick="event.preventDefault();event.stopPropagation();lajtNextFlyer52(this)">1 / ${gallery.length} ›</button></div>`;
}
function lajtNextFlyer52(btn){const box=btn.closest('.v52-flyer-gallery'),g=LAJT_ARCHIVE_FLYERS[Number(box.dataset.gallery)]?.gallery;if(!g?.length)return;const i=(Number(box.dataset.slide)+1)%g.length;box.dataset.slide=i;box.querySelector('img').src=g[i];btn.textContent=`${i+1} / ${g.length} ›`;}
function handleEventImgError(img){
 if(!img)return;
 const fallback=img.getAttribute('data-placeholder-src');
 img.removeAttribute('crossorigin');
 if(!img.dataset.premiumRetry && fallback && img.getAttribute('src')!==fallback){img.dataset.premiumRetry='1';img.src=fallback;img.dataset.imageSource='placeholder';return;}
 img.onerror=null;
 img.src=LAJT_PREMIUM_COVERS_68.community;
 img.dataset.imageSource='placeholder';
}

async function fetchTextThroughProxy(url){
  const cleaned = normalizePossibleEventUrl(url);
  if (!cleaned) return '';
  const proxies = [
    { url: `https://api.allorigins.win/get?url=${encodeURIComponent(cleaned)}`, kind:'json' },
    { url: `https://api.allorigins.win/raw?url=${encodeURIComponent(cleaned)}`, kind:'text' },
    { url: `https://r.jina.ai/http://${String(cleaned).replace(/^https?:\/\//,'')}`, kind:'text' }
  ];
  for (const proxy of proxies){
    try{
      const res = await fetch(proxy.url, { method:'GET' });
      if (!res.ok) continue;
      if (proxy.kind === 'json'){
        const json = await res.json();
        const html = json?.contents || '';
        if (html && html.length > 100) return html;
        continue;
      }
      const text = await res.text();
      if (text && text.length > 100) return text;
    }catch(err){}
  }
  return '';
}
async function fetchImageViaMetadataApis(url){
  const cleaned = normalizePossibleEventUrl(url);
  if (!cleaned) return '';
  const apiCalls = [
    {
      url: `https://api.microlink.io/?url=${encodeURIComponent(cleaned)}&audio=false&video=false&screenshot=false`,
      pick: (json) => json?.status === 'success' ? (json?.data?.image?.url || json?.data?.logo?.url || '') : ''
    },
    {
      url: `https://jsonlink.io/api/extract?url=${encodeURIComponent(cleaned)}`,
      pick: (json) => json?.images?.[0] || json?.image || ''
    }
  ];
  for (const api of apiCalls){
    try{
      const res = await fetch(api.url, { method:'GET' });
      if (!res.ok) continue;
      const json = await res.json();
      const candidate = absolutizeImageUrl(api.pick(json), cleaned);
      if (candidate) return candidate;
    }catch(err){}
  }
  return '';
}
function absolutizeImageUrl(value, sourceUrl){
  let img = decodeMaybeUrl(value).replace(/\\//g,'/').replace(/&amp;/g,'&').trim();
  if (!img) return '';
  if (/^\/\//.test(img)) img = `https:${img}`;
  try{ img = new URL(img, sourceUrl).toString(); }catch(err){}
  if (!/^https?:\/\//i.test(img)) return '';
  if (/sprite|icon|logo|favicon|avatar|profile|gravatar/i.test(img)) return '';
  return img;
}
function scoreCandidateImage(url, attrs){
  const src = String(url || '');
  if (!src) return -1;
  let score = 0;
  const text = String(attrs || '');
  if (/og:|twitter:|schema/i.test(text)) score += 80;
  if (/hero|cover|featured|banner|event|header|primary/i.test(text)) score += 40;
  if (/lazy|data-src|srcset/i.test(text)) score += 8;
  if (/logo|icon|favicon|avatar|profile|sprite|thumb/i.test(src + ' ' + text)) score -= 80;
  const dims = text.match(/(?:width|height)=["']?(\d{2,4})/gi) || [];
  for (const d of dims){
    const match = String(d).match(/(\d{2,4})/);
    const n = match ? parseInt(match[1], 10) : 0;
    if (n >= 600) score += 20;
    else if (n >= 300) score += 10;
  }
  if (/\.(jpe?g|png|webp)(\?|$)/i.test(src)) score += 10;
  return score;
}
function extractImageFromHtml(html, sourceUrl){
  if (!html) return '';
  const candidates = [];
  const addCandidate = (value, attrs='') => {
    const img = absolutizeImageUrl(value, sourceUrl);
    if (!img) return;
    candidates.push({ img, score: scoreCandidateImage(img, attrs) });
  };
  const metaRegexes = [
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
    /<meta[^>]+name=["']twitter:image(?::src)?["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
    /<meta[^>]+itemprop=["']image["'][^>]+content=["']([^"']+)["'][^>]*>/gi,
    /<link[^>]+rel=["']image_src["'][^>]+href=["']([^"']+)["'][^>]*>/gi
  ];
  for (const rx of metaRegexes){
    for (const m of html.matchAll(rx)) addCandidate(m[1], m[0] || 'meta');
  }
  for (const m of html.matchAll(/<img[^>]*>/gi)){
    const tag = m[0] || '';
    const values = ['src','data-src','data-lazy-src','data-original','data-image','srcset','data-srcset'].map(name => {
      const mm = tag.match(new RegExp(name + '=["\']([^"\']+)["\']', 'i'));
      return mm ? mm[1] : '';
    }).filter(Boolean);
    for (const value of values){
      if (/\s\d+w/i.test(value) || /,/.test(value)){
        for (const part of value.split(',')) addCandidate(part.trim().split(/\s+/)[0], tag + ' srcset');
      } else {
        addCandidate(value, tag);
      }
    }
  }
  const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const block of jsonLdMatches){
    const urlMatches = block.match(/https?:\/\/[^"'\s<>]+(?:jpg|jpeg|png|webp)[^"'\s<>]*/gi) || [];
    for (const candidate of urlMatches) addCandidate(candidate, 'schema');
  }
  const bareMatches = html.match(/https?:\/\/[^\s"']+\.(?:jpg|jpeg|png|webp)(?:\?[^\s"']*)?/gi) || [];
  for (const candidate of bareMatches) addCandidate(candidate, 'bare');
  candidates.sort((a,b) => b.score - a.score);
  return candidates[0]?.img || '';
}
async function resolveEventImageFromLink(event){
  const sourceLinks = candidateEventLinks(event);
  if (!sourceLinks.length) return '';
  const cacheKey = String(event?.id || sourceLinks[0]);
  const cache = readEventImageCache();
  if (cache[cacheKey]) return cache[cacheKey];
  for (const sourceLink of sourceLinks.slice(0, 8)){
    let image = '';
    const html = await fetchTextThroughProxy(sourceLink);
    if (html) image = extractImageFromHtml(html, sourceLink);
    if (!image) image = await fetchImageViaMetadataApis(sourceLink);
    if (!image && html){
      const nestedLinks = extractUrlFromTextBlock(html)
        .map(normalizePossibleEventUrl)
        .filter(Boolean)
        .filter(link => /eventbrite|partiful|lu\.ma|withfriends|facebook|instagram|ticket|calendar|chabad|shulcloud|concourse|sponder|meetup|posh|humanitix|brite|kinlia|register|rsvp|tickets/i.test(link));
      for (const nested of nestedLinks.slice(0, 6)){
        const nestedHtml = await fetchTextThroughProxy(nested);
        image = extractImageFromHtml(nestedHtml, nested);
        if (!image) image = await fetchImageViaMetadataApis(nested);
        if (image) break;
      }
    }
    if (image){
      cache[cacheKey] = image;
      writeEventImageCache();
      return image;
    }
  }
  return '';
}
async function refreshEventImagesFromLinks(){
   
  if (!allEvents || !allEvents.length) return false;
  
  const eventsNeedingImages = allEvents.filter(e => {
    return !hasRealEventImage(e);
  }).slice(0, 20);  
  
  if (!eventsNeedingImages.length) return false;
  
  console.log(`Attempting to load real images for ${eventsNeedingImages.length} events...`);
  
   
  for (let i = 0; i < eventsNeedingImages.length; i++) {
    setTimeout(async () => {
      const event = eventsNeedingImages[i];
      const urls = [
        event.rsvp_link,
        event.public_event_url,
        event.event_url,
        event.google_event_url,
        event.source_url,
        event.url
      ].filter(Boolean);
      
      if (urls.length === 0) return;
      
       
      const primaryUrl = urls[0];
      try {
        const metaImg = await fetchImageViaMetadataApis(primaryUrl);
        if (metaImg && metaImg.length > 10) {
           
          event.image_url = metaImg;
           
          renderFeed(feedEvents.length ? feedEvents : allEvents);
        }
      } catch (err) {
        console.warn('Could not fetch image for event:', event.id, err);
      }
    }, i * 500);  
  }
  
  return true;
}

document.addEventListener('keydown', function(ev){
  if (ev.key === 'Escape') { closeInviteModal(); closeNotificationPopover(); }
});
document.addEventListener('click', function(ev){
  const pop = document.getElementById('notificationPopover');
  if (pop && pop.classList.contains('open') && !pop.contains(ev.target) && !ev.target.closest('.notif-bell,.orgs-bell')) closeNotificationPopover();
});

window.addEventListener('resize', detectRuntimeEnvironment, { passive:true });
window.addEventListener('orientationchange', function(){ setTimeout(detectRuntimeEnvironment, 60); }, { passive:true });

 
function updateHeaderGreeting(){
  const greetEl = document.getElementById("headerGreeting");
  if (!greetEl) return;
  const name = (currentProfile?.name || getOnboardingProfile()?.name || "").trim();
  if (name){
    const firstName = name.split(" ")[0];
    greetEl.textContent = `Hi ${firstName} 👋`;
  } else {
    greetEl.textContent = "What\u2019s happening in Jewish LA?";
  }
}

 
function renderFeaturedTonight(){
  const wrap = document.getElementById("featuredTonightWrap");
  if (!wrap) return;
   
   
  const featured = (Array.isArray(allEvents) ? allEvents : [])[0];
  if (!featured){ wrap.innerHTML = ""; return; }

  const now = new Date();
  const startDate = safeDateValue(featured.start_time);
  const isToday = !!(startDate && startDate.toDateString() === now.toDateString());
  const labelText = isToday ? "Featured Tonight" : "Next Up";

  const eventId = featured.id;
  const actions = (typeof eventActionState === "function") ? eventActionState(eventId) : { going:false, liked:false, saved:false };
  const isGoing = actions.going;
  const going_count = attendeeInfo(featured.id).rsvps || 0;
  const countText = going_count > 0 ? `${going_count} going` : "";

  const featuredFallbackImage = (typeof getEventPlaceholderImage === "function")
    ? getEventPlaceholderImage(featured)
    : "https://raw.githubusercontent.com/LAJewishEvents/LAJ-T-Codex-Testing-Correct-Index/main/Placeholder_Social1.png";
  const imgSrc = escapeHtml(featured.image_url || featured.image || featuredFallbackImage);
  const cat = escapeHtml(featured.category || "Event");
  const org = escapeHtml(featured.organization || "");
  const region = escapeHtml(featured.region || "");
  const kickerParts = [cat.toUpperCase()];
  if (org) kickerParts.push(org.toUpperCase());
  if (region) kickerParts.push(region.toUpperCase());
  const kickerText = kickerParts.join(" · ");
  const titleText = escapeHtml(featured.title || "");
  const desc = escapeHtml((featured.description || "").slice(0, 80) + ((featured.description || "").length > 80 ? "…" : ""));

  let metaText = "";
  if (startDate){
    const dayStr = startDate.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
    const timeStr = startDate.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
    metaText += `📅 ${dayStr} · ${timeStr}`;
  }
  if (featured.location) metaText += `\n📍 ${escapeHtml(featured.location)}`;

  const rsvpHref = escapeHtml(featured.rsvp_link || featured.public_event_url || featured.event_url || "#");

  wrap.innerHTML = `
    <div class="featured-tonight-label">${escapeHtml(labelText)}</div>
    <div class="featured-tonight-card" onclick="openEventModal('${escapeHtml(String(eventId))}')">
      <img class="featured-tonight-img" src="${imgSrc}" alt="${titleText}" onerror="this.onerror=null;this.src='${featuredFallbackImage}'">
      <div class="featured-tonight-body">
        <div>
          <div class="featured-tonight-kicker">${kickerText}</div>
          <div class="featured-tonight-title">${titleText}</div>
          <div class="featured-tonight-meta">${metaText.split("\n").filter(Boolean).map(l=>`<span>${l}</span>`).join("")}</div>
          ${desc ? `<div class="featured-tonight-desc">${desc}</div>` : ""}
        </div>
        <div class="featured-tonight-footer">
          ${countText ? `<span class="featured-tonight-count">${countText}</span>` : ""}
          <button class="featured-btn-going${isGoing?" active":""}" onclick="event.stopPropagation();handleGoing('${escapeHtml(String(eventId))}',this)" aria-label="Mark as going">
            ${isGoing?"✓ Going":"+ Going"}
          </button>
          <a class="featured-btn-rsvp" href="${rsvpHref}" target="_blank" rel="noopener" onclick="event.stopPropagation()" aria-label="RSVP to this event">RSVP</a>
          <button class="featured-btn-invite" onclick="event.stopPropagation();return openSendToFriend('${escapeHtml(String(eventId))}')">Invite Friends</button>
          <button class="featured-btn-details" onclick="event.stopPropagation();openEventModal('${escapeHtml(String(eventId))}')">Details</button>
        </div>
      </div>
    </div>
  `;
}

window.addEventListener("DOMContentLoaded", () => {
  try{ detectRuntimeEnvironment(); }catch(_){}
  detectRuntimeEnvironment();
  restorePageScroll(true);
  loadLocalProfile();
  loadLocalActions();
  loadLocalComments();
  loadFriendActivityLog();
  loadLocalNotifications();
  activeHoodFilter = "";
  document.querySelectorAll('[data-region], [data-region-filter], .region-chip, .neighborhood-chip').forEach(btn => btn.classList.remove("active"));
  setTimeout(refreshEventImagesFromLinks, 150); setTimeout(refreshEventImagesFromLinks, 1800);
  const urlInvite = new URL(window.location.href);
  try{ processIncomingEventInvite(); }catch(err){ console.warn("Event invite intake skipped safely", err); }
  if (urlInvite.searchParams.get("add_friend")){
    persistPendingInviteData({
      target_profile_id: urlInvite.searchParams.get("ref") || null,
      invite_code: urlInvite.searchParams.get("invite") || null
    });
  }
  if (currentProfile?.id) {
    loadUserRsvpsFromSupabase();
    refreshNotificationBellFromSupabase().then(() => { subscribeToNotifications(); refreshNotifDot(); });
    loadFriendBackendData().then(() => { renderNetworkTab(); refreshNotifDot(); ensureFriendRealtimeSync(); });
    processPendingInviteFlow();
  }
  refreshProfileUI();
  updateHeaderGreeting();
  setTimeout(maybeShowOnboardingModal, 120);
  startTicker();
   
  setTimeout(refreshShabbatTiming, 2000);

   
  let _searchDebounce = null;
  document.getElementById("searchInput")?.addEventListener("input", () => {
    clearTimeout(_searchDebounce);
    _searchDebounce = setTimeout(applyCurrentFilters, 250);
  });
  document.querySelectorAll("#quickFilters .filter-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      lajtMarkUserFilterInteracted();
      activeQuickFilter = btn.dataset.filter || "all";
      document.querySelectorAll("#quickFilters .filter-chip").forEach(chip => chip.classList.toggle("active", chip === btn));
      applyCurrentFilters({ animate:true });
    });
  });
  document.getElementById("communityDayBrowser")?.addEventListener("click", (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest(".event-calendar-day[data-feed-day], .community-day-pill[data-feed-day]") : null;
    if (!btn) return;
    lajtMarkUserFilterInteracted();
    selectedCommunityFeedDay = btn.dataset.feedDay || "tonight";
    applyCurrentFilters({ animate:true });
  });

  const _gbtn = document.getElementById("googleProfileBtn"); if (_gbtn) { _gbtn.style.display = ""; _gbtn.removeAttribute("aria-hidden"); _gbtn.removeAttribute("tabindex"); _gbtn.addEventListener("click", signInWithGoogleProfile); }
  document.getElementById("saveProfileBtn")?.addEventListener("click", handleSaveProfile);
  document.getElementById("clearProfileBtn")?.addEventListener("click", clearProfile);
  document.getElementById("editProfileBtn")?.addEventListener("click", openProfileEditor);

  document.getElementById("organizationsSearchInput")?.addEventListener("input", renderOrganizationsView);
  document.querySelectorAll(".orgs-chip[data-org-filter]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeOrgFilter = btn.dataset.orgFilter || "all";
      document.querySelectorAll(".orgs-chip[data-org-filter]").forEach(chip => chip.classList.toggle("active", chip === btn));
      renderOrganizationsView();
    });
  });

  document.getElementById("tabProfile")?.addEventListener("click", showProfileView);
  document.getElementById("tabFeed")?.addEventListener("click", function(){ showFeedView(); setFeedSubTab("agenda"); });
  document.getElementById("tabNetwork")?.addEventListener("click", function(){ showFeedView(); setFeedSubTab("feed"); });
  document.getElementById("tabTonight")?.addEventListener("click", showTonightView);
  document.getElementById("tabOrganizations")?.addEventListener("click", showOrganizationsView);
  document.getElementById("tabHubs")?.addEventListener("click", showHubsView);
  document.getElementById("tabMap")?.addEventListener("click", showMapView);
  document.getElementById("tabPlan")?.addEventListener("click", function(){ showPlanView(); });
  document.getElementById("calPrev")?.addEventListener("click", calPrev);
  document.getElementById("calNext")?.addEventListener("click", calNext);
  document.getElementById("calTodayBtn")?.addEventListener("click", calGoToday);
  const postNewsBtn = document.getElementById("postNewsStatusBtn"); if (postNewsBtn) postNewsBtn.addEventListener("click", postNewsStatus);
  ensureSupabaseClient().then(async client => {
    if (!client?.auth) return;
    client.auth.onAuthStateChange((event, session) => {
       
      setTimeout(async()=>{
        try {
          if (event === 'SIGNED_OUT') {
            currentProfile=null; localStorage.removeItem(PROFILE_STORAGE_KEY);
            setGoogleButtonState('idle'); refreshProfileUI(); return;
          }
          if (session?.user) {
            setGoogleButtonState('connected');
            if (event === 'SIGNED_IN' && !lajtAuthInitPromise && currentProfile?.id !== session.user.id) await upsertProfileFromGoogleUser(session.user);
          }
        } catch(err){ console.warn('Auth state update',err); }
      },0);
    });
    await initGoogleAuthProfile();
    if (currentProfile?.id) await Promise.allSettled([loadFriendBackendData(),loadUserRsvpsFromSupabase(),loadSavedEventsFromSupabase()]);
    ensureRsvpCountSync();
  }).catch(err => { console.warn('Supabase auth bootstrap failed',err); setGoogleButtonState('idle'); });
  loadEvents();
  loadMemberCount();
});

window.addEventListener("load", function(){
  try{
    detectRuntimeEnvironment();
    if (typeof restorePageScroll === 'function') restorePageScroll();
     
     
  }catch(_){}
});
;
(function injectDesktopSidebar(){
  function getLoadedEvents(){
    try{
      if (typeof adoptWindowEventGlobals === 'function') adoptWindowEventGlobals();
      if (Array.isArray(window.filteredEvents) && window.filteredEvents.length) return window.filteredEvents;
      if (Array.isArray(window.feedEvents) && window.feedEvents.length) return window.feedEvents;
      if (Array.isArray(window.allEvents) && window.allEvents.length) return window.allEvents;
      if (typeof feedEvents !== 'undefined' && Array.isArray(feedEvents) && feedEvents.length) return feedEvents;
      if (typeof allEvents !== 'undefined' && Array.isArray(allEvents) && allEvents.length) return allEvents;
    }catch(_){ }
    return [];
  }

  function renderAfterLayout(){
    try{
      const feed = document.getElementById('feed');
      if (!feed) return;
      if (typeof applyCurrentFilters === 'function') applyCurrentFilters();
      else if (typeof renderFeed === 'function') renderFeed(getLoadedEvents());
    }catch(err){
      console.warn('Desktop feed render skipped safely', err);
    }
  }

  function updateCount(){
    const cards = document.querySelectorAll('#feed .card');
    const el = document.getElementById('sb-events');
    if(el) el.textContent = cards.length ? cards.length + ' events' : (getLoadedEvents().length || 'Loading…');
  }

  function unwrap(feedSection){
    const wrapper = feedSection && feedSection.querySelector(':scope > .feed-desktop-layout');
    if(!wrapper) return;
    const main = wrapper.querySelector(':scope > .feed-desktop-main');
    if(main){
      while(main.firstChild) feedSection.insertBefore(main.firstChild, wrapper);
    }
    wrapper.remove();
    feedSection.dataset.sidebarDone = '';
  }

  function build(){
    const feedSection = document.getElementById('feedSection');
    if(!feedSection) return;

    if(window.innerWidth < 768){
      unwrap(feedSection);
      return;
    }

    const existing = feedSection.querySelector(':scope > .feed-desktop-layout');
    if(existing){
      feedSection.dataset.sidebarDone = '1';
      renderAfterLayout();
      updateCount();
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.className = 'feed-desktop-layout';

    const main = document.createElement('div');
    main.className = 'feed-desktop-main';

    while(feedSection.firstChild){ main.appendChild(feedSection.firstChild); }
    feedSection.appendChild(wrapper);
    wrapper.appendChild(main);
    feedSection.dataset.sidebarDone = '1';

    const sidebar = document.createElement('div');
    sidebar.className = 'feed-sidebar';
    sidebar.innerHTML = `
      <div class="sidebar-card">
        <div class="sidebar-card-title">Around LA</div>
<div class="sidebar-metric"><span class="sidebar-metric-n" id="sb-events">Loading…</span><span class="sidebar-metric-l">Events in the feed</span></div>
<div class="sidebar-divider"></div><a href="https://chat.whatsapp.com/EurtTb3Gg5JLWLqVzxsWPY" target="_blank" rel="noopener" class="sidebar-cta">Join the community →</a>
        <a href="https://la-jewish-events-newsletter.beehiiv.com/" target="_blank" rel="noopener" class="sidebar-cta sidebar-wa" style="background:rgba(37,211,102,.15);color:#4ade80;border:1px solid rgba(37,211,102,.2);margin-top:8px">📬 Get the newsletter</a>
      </div>
      <div class="sidebar-card">
        <div class="sidebar-card-title">About the platform</div>
        <p style="font-size:13px;color:rgba(255,255,255,.55);line-height:1.6;margin:0 0 14px">
          Browse Jewish events around Los Angeles, see where friends are going and share plans.
        </p>
        <p style="font-size:11px;color:rgba(255,255,255,.35);font-weight:600;margin:0;text-transform:uppercase;letter-spacing:.06em">Neighborhoods covered</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px" id="sb-neighborhoods">
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">Pico-Robertson</span>
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">Westside</span>
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">WeHo</span>
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">Valley</span>
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">Eastside</span>
          <span style="font-size:11px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.6);font-weight:700">Beverly Hills</span>
        </div>
      </div>`;
    wrapper.appendChild(sidebar);

    renderAfterLayout();
    setTimeout(updateCount, 250);
    setTimeout(updateCount, 1200);
  }

  let resizeTimer = null;
  function scheduleBuild(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(build, 80);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
  window.addEventListener('resize', scheduleBuild, {passive:true});
  window.addEventListener('orientationchange', scheduleBuild, {passive:true});
  window.addEventListener('lajt:events-rendered', updateCount);
})();
;
(function(){
  function updateOrgsStats(){
    const orgsTotalEl = document.getElementById('orgsTotalOrgs');
    const followedEl  = document.getElementById('orgsFollowedCount');
    const eventsEl    = document.getElementById('orgsTotalEvents');
    if (!orgsTotalEl && !followedEl && !eventsEl) return;

     
    const events = (window.allEvents && window.allEvents.length) ? window.allEvents : [];
    const orgSet = new Set();
    let weekEvents = 0;
    const now = Date.now();
    const weekAhead = now + 7 * 24 * 60 * 60 * 1000;
    events.forEach(ev => {
      if (ev.organization || ev.org) orgSet.add(ev.organization || ev.org);
      const t = ev.start_time ? new Date(ev.start_time).getTime() : 0;
      if (t >= now && t <= weekAhead) weekEvents++;
    });

    if (orgsTotalEl && orgSet.size) orgsTotalEl.textContent = orgSet.size + '+';
    else if (orgsTotalEl) orgsTotalEl.textContent = '20+';

    if (eventsEl && weekEvents) eventsEl.textContent = weekEvents;
    else if (eventsEl) eventsEl.textContent = '50+';

     
    if (followedEl){
      try{
        const raw = localStorage.getItem('lajt_followed_org_ids') || '[]';
        const arr = JSON.parse(raw);
        followedEl.textContent = Array.isArray(arr) ? arr.length : 0;
      } catch(_){ followedEl.textContent = '0'; }
    }
  }

   
  document.addEventListener('DOMContentLoaded', updateOrgsStats);
  setTimeout(updateOrgsStats, 3000);
  setTimeout(updateOrgsStats, 6000);

   
  document.addEventListener('click', function(e){
    if (e.target.closest('#tabOrganizations')){
      setTimeout(updateOrgsStats, 200);
    }
  });
})();
;
var _activeDateFilter = 'all';
var _activeNeighborhoodFilter = 'all';
var _neighborhoodOptions = ['All area','Westside','Silver Lake','DTLA','Valley','Pico-Robertson','Beverly Hills','Santa Monica'];
var _neighborhoodIdx = 0;



function applyDateFilter(val, label) {
  _activeDateFilter = val;
  var el = document.getElementById('dateFilterLabel');
  if (el) el.textContent = val === 'all' ? 'Any date' : label;
  var btn = document.getElementById('dateFilterBtn');
  if (btn) btn.classList.toggle('active', val !== 'all');
  document.querySelectorAll('div[style*="position:fixed"]').forEach(function(el){
    if(el.style.zIndex >= 200 && el.querySelector('button[onclick*="applyDateFilter"]')) el.remove();
  });
  applyCurrentFilters({ animate:true });
}



 
var _origGetVisibleEvents = typeof getVisibleEvents === 'function' ? getVisibleEvents : null;
if (_origGetVisibleEvents) {
  window.getVisibleEvents = function(query) {
    var events = _origGetVisibleEvents(query);
     
    if (_activeDateFilter && _activeDateFilter !== 'all') {
      var now = new Date();
      var todayStr = now.toDateString();
      var tomorrowStr = new Date(now.getTime()+86400000).toDateString();
      events = events.filter(function(ev) {
        if (!ev || !ev.start_time) return true;
        var d = new Date(ev.start_time);
        if (_activeDateFilter === 'today') return d.toDateString() === todayStr;
        if (_activeDateFilter === 'tomorrow') return d.toDateString() === tomorrowStr;
        if (_activeDateFilter === 'week') { var diff = d - now; return diff >= 0 && diff < 7*86400000; }
        if (_activeDateFilter === 'weekend') { var day = d.getDay(); return day === 5 || day === 6 || day === 0; }
        if (_activeDateFilter === 'nextweek') { var diff = d - now; return diff >= 7*86400000 && diff < 14*86400000; }
        return true;
      });
    }
     
    if (_activeNeighborhoodFilter && _activeNeighborhoodFilter !== 'All area') {
      var hood = _activeNeighborhoodFilter.toLowerCase();
      events = events.filter(function(ev) {
        if (!ev) return false;
        var loc = ((ev.location || '') + ' ' + (ev.region || '') + ' ' + (ev.neighborhood || '')).toLowerCase();
        return loc.includes(hood) || loc.includes('la') || loc.includes('los angeles');
      });
    }
    return events;
  };
}

 
var _origApplyCurrentFilters = typeof applyCurrentFilters === 'function' ? applyCurrentFilters : null;
if (_origApplyCurrentFilters) {
  var _patchedApply = function() {
    _origApplyCurrentFilters.apply(this, arguments);
  };
   
}

 
function addDateBadgesToCards() {
  document.querySelectorAll('.card').forEach(function(card) {
    if (card.dataset.dateBadged) return;
    card.dataset.dateBadged = '1';
    var details = card.querySelector('.details');
    if (details && !details.querySelector('.date-badge-pill')) {
      var txt = details.textContent.trim();
      var parts = txt.split('·');
      if (parts.length >= 2) {
        var datePart = parts[0].trim();
        var locPart = parts.slice(1).join('·').trim();
        details.innerHTML = '<span style="display:inline-flex;align-items:center;gap:4px;background:#f0f4ff;color:#2a4a80;border:1px solid #d4defc;border-radius:8px;padding:4px 9px;font-size:11px;font-weight:700;">📅 ' + datePart + '</span>'
          + '<span style="display:inline-flex;align-items:center;gap:4px;color:#7a7085;font-size:12px;font-weight:500;">📍 ' + locPart + '</span>';
      }
    }
  });
}

 
if (typeof MutationObserver !== 'undefined') {
  var _feedObs = new MutationObserver(function() {
    addDateBadgesToCards();
  });
  document.addEventListener('DOMContentLoaded', function() {
    var feed = document.getElementById('feed');
    if (feed) _feedObs.observe(feed, {childList: true, subtree: false});
    addDateBadgesToCards();
  });
}

 
document.addEventListener('DOMContentLoaded', function() {
   
  var sectionTitle = document.querySelector('.section-title h2');
  if (sectionTitle && sectionTitle.textContent.includes('Events People')) {
    sectionTitle.closest('.section-title').insertAdjacentHTML('beforeend',
      '<div id="activeFilterSummary" style="display:none;background:#f0f4ff;color:#2a4a80;border:1px solid #d4defc;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;margin-top:4px;"></div>'
    );
  }

   
  var searchInput = document.getElementById('searchInput');
  if (searchInput) {
    var placeholders = [
      'Search events…',
      'Try "Shabbat dinner"',
      'Try "DTLA mixer"',
      'Try "Sunday hike"',
      'Try "free events"',
    ];
    var phIdx = 0;
    setInterval(function() {
      if (document.activeElement === searchInput) return;
      phIdx = (phIdx + 1) % placeholders.length;
      searchInput.setAttribute('placeholder', placeholders[phIdx]);
    }, 4000);
  }
});
;
(function(){
'use strict';

 
window._activeRegionFilter = 'all';
window._activeDateFilter   = 'all';
var _filterOpen   = false;
var _mapOpen      = false;
var _leafletMap   = null;
var _mapMarkers   = [];
var _leafletLoaded = false;

 
var REGIONS = {
  'westside':       ['westside','santa monica','venice','brentwood','west la','west los angeles','culver city','marina del rey','pacific palisades','malibu','playa vista'],
  'pico-robertson': ['pico','robertson','pico-robertson','pico robertson','beverlywood','palms','rancho park'],
  'beverly-hills':  ['beverly hills','west hollywood','weho','melrose','los feliz','mid-city','fairfax'],
  'silver-lake':    ['silver lake','silverlake','echo park','los feliz','atwater','eagle rock','highland park','east la','eastside'],
  'valley':         ['valley','encino','tarzana','woodland hills','sherman oaks','studio city','north hollywood','van nuys','chatsworth','calabasas','thousand oaks'],
  'dtla':           ['downtown','dtla','downtown la','arts district','koreatown','k-town','mid-wilshire','miracle mile'],
  'online':         ['online','virtual','zoom','webinar','remote']
};

 
window._applyRegionFilter = function(events, region) {
  if (!region || region === 'all') return events;
  var kws = REGIONS[region] || [];
  if (!kws.length) return events;
  return events.filter(function(e) {
    var txt = ((e.location||'')+(e.region||'')+(e.neighborhood||'')+(e.address||'')+(e.title||'')+(e.description||'')).toLowerCase();
    return kws.some(function(k){ return txt.indexOf(k) >= 0; });
  });
};

 
window._applyDateFilter = function(events, dateKey) {
  if (!dateKey || dateKey === 'all') return events;
  var now = new Date();
  var todayStr = now.toDateString();
  return events.filter(function(e) {
    if (!e.start_time) return false;
    var d;
    try { d = new Date(e.start_time); } catch(x) { return false; }
    var dStr = d.toDateString();
    var diff = d - now;
    if (dateKey === 'today')    return dStr === todayStr;
    if (dateKey === 'tomorrow') return dStr === new Date(now.getTime()+86400000).toDateString();
    if (dateKey === 'weekend')  return d.getDay()===5||d.getDay()===6||d.getDay()===0;
    if (dateKey === 'week')     return diff >= 0 && diff < 7*86400000;
    return true;
  });
};

 
window._setDateFilter = function(key) {
  lajtMarkUserFilterInteracted();
  window._activeDateFilter = key;
  document.querySelectorAll('#fpDateRow .fp-date-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.date === key);
  });
  _updateActiveTags();
  _updateFilterBtn();
  if (typeof applyCurrentFilters === 'function') applyCurrentFilters({ animate:true });
};

 
window._setRegionFilter = function(region) {
  lajtMarkUserFilterInteracted();
  window._activeRegionFilter = region;
  document.querySelectorAll('#fpRegionRow .fp-region-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.region === region);
  });
  _updateActiveTags();
  _updateFilterBtn();
  if (_mapOpen) _renderMapPins();
  if (typeof applyCurrentFilters === 'function') applyCurrentFilters({ animate:true });
};



window._setHomeQuickFilter = function(key){
  lajtMarkUserFilterInteracted();
   
  window._activeDateFilter = 'all';
  window._activeRegionFilter = 'all';
  try { activeQuickFilter = 'all'; } catch(_) { window.activeQuickFilter = 'all'; }
  window.activeQuickFilter = 'all';
   
   
   
  try { selectedCommunityFeedDay = (key === 'tonight') ? 'tonight' : 'all'; }
  catch(_) { window.selectedCommunityFeedDay = (key === 'tonight') ? 'tonight' : 'all'; }
  window.selectedCommunityFeedDay = (key === 'tonight') ? 'tonight' : 'all';

  if (key === 'tonight') window._activeDateFilter = 'today';
  else if (key === 'week') window._activeDateFilter = 'week';
  else if (key === 'westside') window._activeRegionFilter = 'westside';
  else if (key === 'shabbat' || key === 'social' || key === 'learning' || key === 'music') {
    try { activeQuickFilter = key; } catch(_) {}
    window.activeQuickFilter = key;
  }

  document.querySelectorAll('#homeQuickFilters .home-filter-chip').forEach(function(b){
    b.classList.toggle('active', b.dataset.homeFilter === key);
  });
   
  document.querySelectorAll('#fpDateRow .fp-date-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.date === window._activeDateFilter);
  });
  document.querySelectorAll('#fpRegionRow .fp-region-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.region === window._activeRegionFilter);
  });
  document.querySelectorAll('#quickFilters .filter-chip').forEach(function(c){
    c.classList.toggle('active', c.dataset.filter === window.activeQuickFilter);
  });

  _updateActiveTags();
  _updateFilterBtn();
  if (typeof applyCurrentFilters === 'function') applyCurrentFilters({ animate:true });
};
document.addEventListener('click', function(e){
  var chip = e.target.closest && e.target.closest('#homeQuickFilters .home-filter-chip');
  if (chip) window._setHomeQuickFilter(chip.dataset.homeFilter || 'all');
});

 
function _updateActiveTags() {
  var wrap = document.getElementById('fpActiveTags');
  if (!wrap) return;
  var tags = [];
  if (window._activeDateFilter && window._activeDateFilter !== 'all') {
    var labels = {today:'Today',tomorrow:'Tomorrow',weekend:'Weekend',week:'This week'};
    tags.push({key:'date', label: '&#x1F4C5; ' + (labels[window._activeDateFilter]||window._activeDateFilter), clear:"window._setDateFilter('all')"});
  }
  if (window._activeRegionFilter && window._activeRegionFilter !== 'all') {
    var rLabels = {'westside':'Westside','pico-robertson':'Pico-Rob','beverly-hills':'BH/WeHo','silver-lake':'East Side','valley':'Valley','dtla':'DTLA','online':'Online'};
    tags.push({key:'region', label:'&#x1F4CD; '+(rLabels[window._activeRegionFilter]||window._activeRegionFilter), clear:"window._setRegionFilter('all')"});
  }
  var qf = typeof activeQuickFilter !== 'undefined' ? activeQuickFilter : 'all';
  if (qf && qf !== 'all') {
    tags.push({key:'cat', label:'&#x1F3F7; '+qf[0].toUpperCase()+qf.slice(1), clear:"window._clearFeedFilter('all')"});
  }
  wrap.innerHTML = tags.map(function(t){
    return '<span class="fp-active-tag">'+t.label+'<button onclick="'+t.escape+'" onclick="'+t.clear+'">&#x2715;</button></span>';
  }).join('');
   
  wrap.innerHTML = '';
  tags.forEach(function(t){
    var span = document.createElement('span');
    span.className = 'fp-active-tag';
    span.innerHTML = t.label;
    var btn = document.createElement('button');
    btn.innerHTML = '&#x2715;';
    btn.setAttribute('onclick', t.clear);
    span.appendChild(btn);
    wrap.appendChild(span);
  });
}

 
function _updateFilterBtn() {
  var btn = document.getElementById('filterToggleBtn');
  var label = document.getElementById('filterBtnLabel');
  if (!btn) return;
  var qf = typeof activeQuickFilter !== 'undefined' ? activeQuickFilter : 'all';
  var count = 0;
  if (window._activeDateFilter   !== 'all') count++;
  if (window._activeRegionFilter !== 'all') count++;
  if (qf !== 'all') count++;
  btn.classList.toggle('has-active', count > 0);
  if (label && !_filterOpen && !document.getElementById('discovery26')) {
    label.innerHTML = count > 0
      ? 'Filter <span class="filter-count-badge">'+count+'</span>'
      : 'Filter';
  }
}

 
window._toggleFilterPanel = function() {
  _filterOpen = !_filterOpen;
  var panel = document.getElementById('filterPanel');
  var btn   = document.getElementById('filterToggleBtn');
  var label = document.getElementById('filterBtnLabel');
  if (!panel) return;
  panel.classList.toggle('open', _filterOpen);
  panel.setAttribute('aria-hidden', String(!_filterOpen));
  if (btn) btn.setAttribute('aria-expanded', String(_filterOpen));
  if (label) label.textContent = _filterOpen ? 'Close' : 'Filter';
  if (_filterOpen) _updateActiveTags();
  else _updateFilterBtn();
};

 
document.addEventListener('click', function(e) {
  var chip = e.target.closest && e.target.closest('#quickFilters .filter-chip');
  if (chip && _filterOpen) {
    setTimeout(function(){ window._toggleFilterPanel(); }, 150);
  }
  setTimeout(_updateFilterBtn, 60);
});

 
window._clearFeedFilter = function(filterId) {
  lajtMarkUserFilterInteracted();
  try { activeQuickFilter = filterId; } catch(_) { window.activeQuickFilter = filterId; }
  window.activeQuickFilter = filterId;
  if (filterId === 'all') {
    window._activeDateFilter = 'all';
    window._activeRegionFilter = 'all';
  }
  document.querySelectorAll('#quickFilters .filter-chip').forEach(function(c){
    c.classList.toggle('active', c.dataset.filter === filterId);
  });
  document.querySelectorAll('#homeQuickFilters .home-filter-chip').forEach(function(c){
    c.classList.toggle('active', c.dataset.homeFilter === filterId);
  });
  document.querySelectorAll('#fpDateRow .fp-date-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.date === window._activeDateFilter);
  });
  document.querySelectorAll('#fpRegionRow .fp-region-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.region === window._activeRegionFilter);
  });
  _updateActiveTags();
  _updateFilterBtn();
  if (typeof applyCurrentFilters === 'function') applyCurrentFilters({ animate:true });
};




 
var REGION_CENTERS = {
  'westside':       [34.0195, -118.4912],
  'pico-robertson': [34.0522, -118.3854],
  'beverly-hills':  [34.0736, -118.4004],
  'silver-lake':    [34.0869, -118.2706],
  'valley':         [34.1808, -118.4434],
  'dtla':           [34.0407, -118.2468],
  'all':            [34.0522, -118.2437]
};

 
function _geoGuess(ev) {
  if (ev.lat && ev.lng) return [parseFloat(ev.lat), parseFloat(ev.lng)];
  if (ev.latitude && ev.longitude) return [parseFloat(ev.latitude), parseFloat(ev.longitude)];
  var txt = ((ev.location||'')+(ev.region||'')+(ev.neighborhood||'')+(ev.address||'')+(ev.description||'')).toLowerCase();
  for (var region in REGIONS) {
    var kws = REGIONS[region];
    if (kws.some(function(k){ return txt.indexOf(k)>=0; })) {
      var center = REGION_CENTERS[region] || REGION_CENTERS.all;
       
      return [
        center[0] + (Math.random()-0.5)*0.04,
        center[1] + (Math.random()-0.5)*0.04
      ];
    }
  }
   
  return [34.0522 + (Math.random()-0.5)*0.12, -118.2437 + (Math.random()-0.5)*0.14];
}

function _loadLeaflet(cb) {
  if (_leafletLoaded) { cb(); return; }
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.css';
  document.head.appendChild(link);
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.min.js';
  s.onload = function() { _leafletLoaded = true; cb(); };
  document.head.appendChild(s);
}

function _initMap() {
  if (_leafletMap) return;
  var container = document.getElementById('leafletMap');
  if (!container || typeof L === 'undefined') return;
  _leafletMap = L.map('leafletMap', {
    center: [34.0522, -118.2437], zoom: 11,
    zoomControl: false, attributionControl: false
  });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    subdomains:'abcd', maxZoom:19
  }).addTo(_leafletMap);
  L.control.zoom({ position:'bottomright' }).addTo(_leafletMap);
  setTimeout(function(){ _leafletMap.invalidateSize(); }, 100);
}

function _makePinIcon(color, label) {
  var cat = (label||'').toLowerCase();
  var emoji = cat.includes('shabbat')||cat.includes('friday') ? '\uD83D\uDD6F' :
              cat.includes('social')||cat.includes('mixer')   ? '\uD83C\uDF78' :
              cat.includes('learn')||cat.includes('class')    ? '\uD83D\uDCDA' :
              cat.includes('food')||cat.includes('dinner')    ? '\uD83C\uDF7D' :
              cat.includes('music')||cat.includes('concert')  ? '\uD83C\uDFB5' :
              cat.includes('hike')||cat.includes('outdoor')   ? '\uD83E\uDEBE' :
              '\uD83D\uDCCC';
  return L.divIcon({
    className:'',
    html:'<div style="width:34px;height:34px;border-radius:50% 50% 50% 0;background:'+color+';display:flex;align-items:center;justify-content:center;font-size:15px;box-shadow:0 3px 10px rgba(0,0,0,.28);rotate:-45deg;border:2px solid rgba(255,255,255,.8);"><span style="rotate:45deg">'+emoji+'</span></div>',
    iconSize:[34,34], iconAnchor:[17,34], popupAnchor:[0,-36]
  });
}

function _renderMapPins() {
  if (!_leafletMap || typeof L === 'undefined') return;
   
  _mapMarkers.forEach(function(m){ m.remove(); });
  _mapMarkers = [];

   
  var evts = [];
  if (typeof applyCurrentFilters === 'function') {
     
    var q = document.getElementById('searchInput') ? document.getElementById('searchInput').value : '';
    evts = typeof getVisibleEvents === 'function' ? getVisibleEvents(q) : (window.allEvents||[]);
  } else {
    evts = window.allEvents || [];
  }
   
  evts = evts.slice(0, 60);

   
  var countEl = document.getElementById('mapEventCount');
  if (countEl) countEl.textContent = evts.length + ' event' + (evts.length!==1?'s':'');

  var colors = ['#0f2d4f','#c49a3c','#1e7a46','#1a4a7a','#c0392b','#8b5cf6'];
  var tray = document.getElementById('mapEventTray');
  if (tray) tray.innerHTML = '';

  evts.forEach(function(ev, i) {
    var pos = _geoGuess(ev);
    var color = colors[i % colors.length];
    var icon = _makePinIcon(color, (ev.category||'')+(ev.title||''));

    var marker = L.marker(pos, {icon:icon}).addTo(_leafletMap);
    _mapMarkers.push(marker);

    marker.on('click', function() {
      _selectMapEvent(ev, i);
    });

     
    if (tray) {
      var fb = 'https://raw.githubusercontent.com/LAJewishEvents/LAJ-T-Codex-Testing-Correct-Index/main/Placeholder_Social1.png';
      var img = ev.image_url || ev.image || fb;
      var date = '';
      try {
        var d = new Date(ev.start_time);
        date = d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' \u00B7 '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
      } catch(x){}
      var card = document.createElement('div');
      card.className = 'map-tray-card';
      card.id = 'tray-card-'+i;
      card.innerHTML =
        '<img class="map-tray-img" src="'+img+'" alt="" loading="lazy" onerror="this.src=\''+fb+'\'">'
        +'<div class="map-tray-body">'
        +'<div class="map-tray-title">'+_esc(ev.title||'Event')+'</div>'
        +'<div class="map-tray-meta">'+_esc(date)+'</div>'
        +'<div class="map-tray-meta">&#x1F4CD; '+_esc((ev.location||'LA').split(',')[0])+'</div>'
        +'<button class="map-tray-rsvp" onclick="openEventModal(\''+_safeQ(String(ev.id||''))+'\')">View &rarr;</button>'
        +'</div>';
      card.addEventListener('click', function(){ _selectMapEvent(ev, i); });
      tray.appendChild(card);
    }
  });

   
  if (_mapMarkers.length > 0) {
    try {
      var group = L.featureGroup(_mapMarkers);
      _leafletMap.fitBounds(group.getBounds().pad(0.18), {maxZoom:13});
    } catch(x) {
      _leafletMap.setView([34.0522, -118.2437], 11);
    }
  }
}

function _selectMapEvent(ev, i) {
   
  document.querySelectorAll('.map-tray-card').forEach(function(c){ c.classList.remove('selected'); });
  var card = document.getElementById('tray-card-'+i);
  if (card) {
    card.classList.add('selected');
    card.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'});
  }
   
  if (_mapMarkers[i]) {
    _leafletMap.panTo(_mapMarkers[i].getLatLng(), {animate:true, duration:.4});
  }
}

window._toggleMapView = function() {
   
  _mapOpen = false;
  document.body.classList.remove('modal-open');
};



var _activeVibe = null;
var FB = 'https://raw.githubusercontent.com/LAJewishEvents/LAJ-T-Codex-Testing-Correct-Index/main/Placeholder_Social1.png';

var VIBES = [
  {id:'shabbat', icon:'\uD83D\uDD6F\uFE0F', label:'Shabbat',  kw:['shabbat','shabbos','friday','dinner']},
  {id:'social',  icon:'\uD83C\uDF78',        label:'Mingle',   kw:['social','mixer','singles','happy hour','networking']},
  {id:'learning',icon:'\uD83D\uDCDA',        label:'Learn',    kw:['class','lecture','torah','workshop','learning','speaker']},
  {id:'culture', icon:'\uD83C\uDFAD',        label:'Culture',  kw:['art','film','music','comedy','theatre','museum','concert']},
  {id:'outdoors',icon:'\uD83E\uDEBE',        label:'Outdoors', kw:['hike','outdoors','sports','fitness','yoga','run']},
  {id:'food',    icon:'\uD83C\uDF7D\uFE0F',  label:'Food',     kw:['food','dinner','brunch','eat','restaurant','cook']},
];

function _matchVibe(ev,v){
  var t=((ev.title||'')+' '+(ev.description||'')+' '+(ev.category||'')).toLowerCase();
  return v.kw.some(function(k){return t.indexOf(k)>=0;});
}
function _isThisWeekEvent(e){
  if(!e||!e.start_time) return false;
  var now=new Date();
  var weekEnd=new Date(now.getTime()+7*86400000);
  try{ var d=new Date(e.start_time); return d>=now && d<=weekEnd; }catch(x){ return false; }
}
function _countVibe(v){
  if(!window.allEvents) return 0;
  return window.allEvents.filter(function(e){
    return _isThisWeekEvent(e) && _matchVibe(e,v);
  }).length;
}
function _fmtDate(ts){
  try{var d=new Date(ts);return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+' \u00B7 '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});}catch(x){return '';}
}

window._buildVibeSlot = function(){
  var p=['<div class="inline-vibe-card" id="inlineVibeCard">',
         '<div class="inline-vibe-label">What\u2019s your vibe this week?</div>',
         '<div class="inline-vibe-row">'];
  VIBES.forEach(function(v){
    var n=_countVibe(v),a=_activeVibe===v.id;
    p.push('<button class="inline-vibe-btn'+(a?' active':'')+'"',
           ' onclick="window._pickVibe(\''+v.id+'\')" aria-label="'+v.label+'">',
           '<span class="inline-vibe-icon">'+v.icon+'</span>',
           '<span class="inline-vibe-name">'+v.label+'</span>',
           (n>0?'<span class="inline-vibe-count">'+n+'</span>':''),
           '</button>');
  });
  p.push('</div></div>');
  return p.join('');
};

window._pickVibe = function(id){
  lajtMarkUserFilterInteracted();
  _activeVibe=(_activeVibe===id)?null:id;
  var target=_activeVibe||'all';
  try { activeQuickFilter = target; } catch(_) {}
  window.activeQuickFilter=target;
   
  window._activeDateFilter = target === 'all' ? 'all' : 'week';
  try { selectedCommunityFeedDay = 'all'; } catch(_) { window.selectedCommunityFeedDay = 'all'; }
  window.selectedCommunityFeedDay = 'all';
  document.querySelectorAll('#quickFilters .filter-chip').forEach(function(c){
    c.classList.toggle('active',c.dataset.filter===target);
  });
  document.querySelectorAll('#fpDateRow .fp-date-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.date === window._activeDateFilter);
  });
  _updateActiveTags && _updateActiveTags();
  _updateFilterBtn();
  if(typeof applyCurrentFilters==='function') applyCurrentFilters({ animate:true });
};

window._buildForYouSlot = function(){
  if(!window.allEvents||!window.allEvents.length) return '';
  var now=new Date();
  var upcoming=window.allEvents.filter(function(e){
    if(!e||!e.start_time) return false;
    try{return new Date(e.start_time)>now;}catch(x){return false;}
  });
  if(!upcoming.length) return '';
  var byCat={};
  upcoming.forEach(function(e){
    var cat=(e.category||'other').toLowerCase().trim();
    if(!byCat[cat]) byCat[cat]=[];
    byCat[cat].push(e);
  });
  var cats=Object.keys(byCat).sort(function(a,b){return byCat[b].length-byCat[a].length;});
  var picks=[];
  cats.forEach(function(cat){byCat[cat].slice(0,2).forEach(function(e){if(picks.length<6)picks.push(e);});});
  if(!picks.length) return '';
  var p=['<div class="inline-for-you">',
         '<div class="inline-for-you-header">',
         '<div class="inline-for-you-title">\u2728 Picked for you</div>',
         '<span class="inline-for-you-sub">Swipe \u2192</span>',
         '</div><div class="inline-for-you-scroll">'];
  picks.forEach(function(e){
    var eid=String(e.id||'');
    var img=_esc(e.image_url||e.image||FB);
    p.push('<div class="ifu-card" onclick="openEventModal(\''+_safeQ(eid)+'\')">',
           '<img class="ifu-img" src="'+img+'" alt="" loading="lazy" onerror="this.src=\''+FB+'\'">',
           '<div class="ifu-body">',
           '<div class="ifu-cat">'+_esc(e.category||'Event')+'</div>',
           '<div class="ifu-title">'+_esc(lajtDisplayTitle(e.title||'Event'))+'</div>',
           '<div class="ifu-date">'+_esc(_fmtDate(e.start_time))+'</div>',
           '</div></div>');
  });
  p.push('</div></div>');
  return p.join('');
};



var _soonTimer=null;
function _cd(ts){
  try{var ms=new Date(ts)-new Date();if(ms<=0)return 'Starting now';var m=Math.floor(ms/60000),h=Math.floor(m/60);m=m%60;if(h>0)return 'In '+h+'h'+(m>0?' '+m+'m':'');return(m<10?'\u26A1 ':'In ')+m+' min';}catch(x){return '';}
}
function _renderHappeningSoon(){
  var wrap=document.getElementById('happeningSoonWrap');
  if(!wrap) return;
  if(!window.allEvents){wrap.innerHTML='';return;}
  var now=new Date(),cut=new Date(now.getTime()+4*3600000);
  var evs=window.allEvents.filter(function(e){
    if(!e||!e.start_time) return false;
    try{var d=new Date(e.start_time);return d>=now&&d<=cut;}catch(x){return false;}
  }).sort(function(a,b){return new Date(a.start_time)-new Date(b.start_time);}).slice(0,5);
  if(!evs.length){wrap.innerHTML='';return;}
  var p=['<div class="happening-soon">',
         '<div class="happening-soon-header">',
         '<div class="happening-soon-label"><span class="live-dot"></span>Happening Soon</div>',
         '<span style="font-size:11px;color:var(--muted);font-family:var(--sans);">'+evs.length+' event'+(evs.length>1?'s':'')+'</span>',
         '</div><div class="happening-soon-scroll" id="soonScroll">'];
  evs.forEach(function(e){
    var eid=String(e.id||'');
    var img=_esc(e.image_url||e.image||FB);
    var loc=(e.location||'LA').split(',')[0];
    var going=window.userRsvpEventIds&&window.userRsvpEventIds.has&&window.userRsvpEventIds.has(eid);
    p.push('<div class="soon-card" onclick="openEventModal(\''+_safeQ(eid)+'\')">',
           '<img class="soon-card-img" src="'+img+'" alt="" loading="lazy" onerror="this.src=\''+FB+'\'">',
           '<div class="soon-card-body">',
           '<div class="soon-card-title">'+_esc(lajtDisplayTitle(e.title||'Event'))+'</div>',
           '<div class="soon-card-meta">\uD83D\uDCCD '+_esc(loc)+'</div>',
           '</div>',
           '<div class="soon-card-footer">',
           '<span class="soon-countdown" data-ts="'+_esc(e.start_time||'')+'">'+_cd(e.start_time)+'</span>',
           '<button class="soon-rsvp-btn'+(going?' active':'')+'" onclick="event.stopPropagation();handleGoing(\''+_safeQ(eid)+'\',this)">'+(going?'\u2713 Going':'RSVP')+'</button>',
           '</div></div>');
  });
  p.push('</div></div>');
  wrap.innerHTML=p.join('');
  if(_soonTimer) clearInterval(_soonTimer);
  _soonTimer=setInterval(function(){
    document.querySelectorAll('#soonScroll .soon-countdown[data-ts]').forEach(function(el){el.textContent=_cd(el.dataset.ts);});
  },30000);
}

 
function _esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function _safeQ(s){ return String(s||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'"); }

 
window.renderNewHomepageFeatures = function(){
  _renderHappeningSoon();
  _updateFilterBtn();
   
  if (_mapOpen && _leafletMap) _renderMapPins();
};

 
document.addEventListener('DOMContentLoaded', function(){
  var n=0, poll=setInterval(function(){
    n++;
    if((window.allEvents&&window.allEvents.length)||n>20){
      clearInterval(poll);
      window.renderNewHomepageFeatures();
    }
  },500);
});

})();
;
(function(){
  function retryIfBlank(){
    try{
      var feed = document.getElementById('feed');
      if (!feed) return;
      var hasCard = !!feed.querySelector('.card');
      var hasState = !!feed.querySelector('.feed-state, .empty, .smart-empty');
      var stillLoading = !!feed.querySelector('.skeleton-card');
      if (!hasCard && !hasState && stillLoading && typeof loadEvents === 'function') {
        loadEvents();
      }
    }catch(err){ console.warn('Live-feed watchdog skipped safely', err); }
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(retryIfBlank, 6500);
  });
})();
;
(function(){
  function rescueIfBlank(){
    try{
      var feed = document.getElementById('feed');
      if (!feed) return;
      var hasCard = !!feed.querySelector('.card');
      var text = (feed.textContent || '').trim().toLowerCase();
      var stillLoading = text === 'loading…' || text === 'loading...' || text.indexOf('connection issue') >= 0 || !text;
      if (window.lajtLiveFeedInFlight) return;
      if (!hasCard && (stillLoading || !(window.allEvents && window.allEvents.length)) && typeof ensureLajtEventCardRescue === 'function') {
        ensureLajtEventCardRescue('watchdog');
      }
    }catch(err){ console.warn('Event-card watchdog skipped safely', err); }
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(rescueIfBlank, 8000);
  });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(rescueIfBlank, 80); });
})();
;
document.addEventListener('DOMContentLoaded', function(){
  try{ if (typeof ensureMockMessagingDemoData === 'function') ensureMockMessagingDemoData(false); }catch(_){ }
});
;
(function(){
  const PATCH_ID = 'lajt-native-friend-discovery-v1';
  const STORE_KEY = 'lajt_native_friend_requests_v1';
  const QR_LINK_BASE = 'https://lajandrew.github.io/LiveFeed/?add_friend=1&profile=';

  const DISCOVERY_PEOPLE = [
    { id:'mock_sarah_m', name:'Sarah M. · MOCK USER', neighborhood:'Westwood', bio:'Coffee after learning, socials, young professionals.', photo_url:'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=160&h=160&fit=crop&crop=face', event:'Hillel at UCLA Mixer', mutual:'3 mutual events' },
    { id:'mock_daniel_r', name:'Daniel R. · MOCK USER', neighborhood:'Pico–Robertson', bio:'Learning, Shabbat tables, volunteer nights.', photo_url:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=face', event:'Awakening the Spark', mutual:'1 mutual friend' },
    { id:'mock_maya_b', name:'Maya B. · MOCK USER', neighborhood:'Beverly Hills', bio:'Arts, rooftop events, Jewish culture.', photo_url:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&h=160&fit=crop&crop=face', event:'Westside Young Professionals Mixer', mutual:'Same neighborhood' },
    { id:'mock_eli_k', name:'Eli K. · MOCK USER', neighborhood:'Santa Monica', bio:'Beach minyan, hiking, Friday night dinners.', photo_url:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop&crop=face', event:'Ocean Ave Shabbat Hang', mutual:'2 mutual friends' }
  ];

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(s){
    if (typeof escapeHtml === 'function') return escapeHtml(String(s ?? ''));
    return String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function initials(name){
    if (typeof getInitials === 'function') return getInitials(name || 'FR');
    return String(name || 'Friend').split(/\s+/).map(p => p[0] || '').join('').slice(0,2).toUpperCase() || 'F';
  }
  function personAvatar(p, cls='lajt-native-person-avatar'){
    return p.photo_url ? `<div class="${cls}"><img src="${esc(p.photo_url)}" alt="${esc(p.name)}"></div>` : `<div class="${cls}">${esc(initials(p.name))}</div>`;
  }
  let nativePeopleCache = [];
  let nativePeopleQuery = '';
  let nativePeopleSearchTimer = null;
  let nativePeopleLoading = false;

  function seedPeople(){
     
     
  }
  function isLiveProfileId(id){
    return typeof isSupabaseUuid === 'function' ? isSupabaseUuid(id) : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(id || ''));
  }
  function normalizeNativeProfile(p){
    const id = String(p?.id || '');
    return {
      id,
      name: p?.name || p?.full_name || p?.display_name || 'Community member',
      neighborhood: p?.neighborhood || p?.hood || p?.region || 'Los Angeles',
      bio: p?.bio || p?.tagline || 'LAJT community member',
      photo_url: p?.photo_url || p?.avatar_url || '',
      event: p?.event || 'LA Jewish Tonight',
      mutual: p?.mutual || 'Real LAJT profile',
      google_verified: p?.google_verified === true,
      is_real: isLiveProfileId(id)
    };
  }
  function getNativePeopleList(query='', limit=12){
    const me = String(currentProfile?.id || '');
    const q = String(query || '').trim().toLowerCase();
    const byId = new Map();
    (nativePeopleCache || []).forEach(p => {
      const row = normalizeNativeProfile(p);
      if (row.id && row.id !== me && row.is_real) byId.set(row.id, row);
    });
    let rows = Array.from(byId.values()).filter(row => {
      const hay = `${row.name} ${row.neighborhood} ${row.bio}`.toLowerCase();
      return !q || hay.includes(q);
    });
    rows.sort((a,b) => String(a.name || '').localeCompare(String(b.name || '')));
    return rows.slice(0, limit);
  }
  async function fetchNativePeople(query=''){
    const q = String(query || '').trim();
    nativePeopleQuery = q;
    nativePeopleLoading = true;
    updateNativePeopleCards(q, true);
    try{
      let rows = [];
      const client = typeof ensureSupabaseClient === 'function' ? await ensureSupabaseClient() : null;
      if (client?.from) {
        const result = await client.rpc('lajt_verified_directory',{p_query:'',p_limit:50});
        if (result.error) throw result.error;
        rows = Array.isArray(result.data) ? result.data : [];
      } else {
        const headers = { apikey: SUPABASE_KEY, Accept: 'application/json' };
        try {
          const session = client?.auth ? (await client.auth.getSession())?.data?.session : null;
          if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
        } catch(_){}
        const resp = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&limit=500`, { headers });
        if (!resp.ok) throw new Error(await resp.text().catch(() => 'profiles search failed'));
        rows = await resp.json().catch(() => []);
      }
      nativePeopleCache = (Array.isArray(rows) ? rows : [])
        .map(normalizeNativeProfile)
        .filter(p => p.id && p.is_real && p.id !== String(currentProfile?.id || ''));
      safe(() => {
        profilesById = profilesById || {};
        nativePeopleCache.forEach(profile => { profilesById[String(profile.id)] = { ...(profilesById[String(profile.id)] || {}), ...profile }; });
      });
      nativePeopleLoading = false;
      updateNativePeopleCards(q, false);
      return nativePeopleCache;
    }catch(err){
      nativePeopleLoading = false;
      console.warn('LAJT people search failed', err);
      updateNativePeopleCards(q, false, 'Could not load live LAJT profiles right now.');
      return [];
    }
  }
  function profileById(id){
    return safe(() => (typeof profilesById !== 'undefined' && profilesById[String(id)]) || null, null) || DISCOVERY_PEOPLE.find(p => String(p.id) === String(id)) || null;
  }
  function localRequests(){ return safe(() => JSON.parse(localStorage.getItem(STORE_KEY) || '[]') || [], []); }
  function saveLocalRequests(rows){ safe(() => localStorage.setItem(STORE_KEY, JSON.stringify(rows || []))); }
  function currentId(){ return safe(() => currentProfile && currentProfile.id ? String(currentProfile.id) : 'demo_current_profile', 'demo_current_profile'); }
  function isAlreadyNativeRequested(id){
    const target = String(id || '');
    const me = currentId();
    return localRequests().some(r => r.from === me && r.to === target && r.status === 'pending');
  }
  function isAlreadyFriend(id){
    return safe(() => typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(id) === 'friends', false);
  }
  function nativeFriendButton(id, label='Add'){
    if (isAlreadyFriend(id)) return `<button class="lajt-native-add-btn is-friend" disabled>Friends</button>`;
    if (isAlreadyNativeRequested(id) || safe(() => typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(id) === 'outgoing_pending', false)) return `<button class="lajt-native-add-btn requested" disabled>Request sent</button>`;
    return `<button class="lajt-native-add-btn" onclick="return lajtNativeAddFriend(event,'${esc(id)}')">${esc(label)}</button>`;
  }

  window.lajtNativeAddFriend = async function(ev, id){
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const target = profileById(id) || { id, name:'Friend' };
    const beforeState = safe(() => typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(id), 'none');
    if (beforeState === 'friends') { safe(() => showToast('Already friends')); return false; }
    if (beforeState === 'outgoing_pending' || isAlreadyNativeRequested(id)) { safe(() => showToast('Request already sent')); return false; }

    if (isLiveProfileId(currentId()) && isLiveProfileId(id) && typeof sendFriendRequestToProfile === 'function') {
      const ok = await sendFriendRequestToProfile(String(id));
      if (ok) {
        await fetchNativePeople(nativePeopleQuery || '');
        refreshNativeFriendDiscovery();
      }
      return false;
    }

    let rows = localRequests();
    rows.unshift({ id:'native_req_' + Date.now(), from: currentId(), to:String(id), status:'pending', context:target.event || 'LAJT', created_at:new Date().toISOString() });
    saveLocalRequests(rows.slice(0,80));
    safe(() => { if (Array.isArray(friendRequestsCache)) friendRequestsCache.unshift({ id: rows[0].id, from_profile_id: currentId(), to_profile_id: String(id), status:'pending', created_at: rows[0].created_at }); });
    safe(() => showToast(`Friend request sent to ${target.name || 'Friend'}`));
    refreshNativeFriendDiscovery();
    safe(() => { if (typeof renderProfileDashboard === 'function') renderProfileDashboard(); });
    safe(() => { if (typeof renderNetworkTab === 'function') renderNetworkTab(); });
    return false;
  };

  window.lajtOpenPersonCard = function(ev, id, context){
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    seedPeople();
    const p = profileById(id) || DISCOVERY_PEOPLE[0];
    ensurePersonOverlay();
    const overlay = document.getElementById('lajtPersonOverlay');
    const body = document.getElementById('lajtPersonSheetBody');
    const ctx = context || p.event || 'LAJT circle';
    body.innerHTML = `
      <div class="lajt-mini-profile-head">
        ${personAvatar(p, 'lajt-mini-profile-avatar')}
        <div class="lajt-mini-profile-copy">
          <h3>${esc(p.name || 'Friend')}${lajtGoogleBadge(p)}</h3>
          <p>${esc(p.neighborhood || 'Los Angeles')} · ${esc(p.mutual || 'People from your events')}</p>
        </div>
      </div>
      <div class="lajt-mini-profile-note">${esc(p.bio || 'Community member on LA Jewish Tonight.')}</div>
      <div class="lajt-mini-profile-context">Context: ${esc(ctx)}<br>Going to: ${esc(p.event || 'an upcoming event')}</div>
      <div class="lajt-mini-profile-actions">
        ${nativeFriendButton(p.id, 'Add Friend')}
        <button class="lajt-native-secondary-btn" onclick="return openChatWithProfile('${esc(p.id)}')">Message</button>
      </div>`;
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    return false;
  };

  window.lajtClosePersonCard = function(ev){
    if (ev && ev.target && ev.target.id !== 'lajtPersonOverlay' && !ev.target.closest('.lajt-person-close')) return false;
    const overlay = document.getElementById('lajtPersonOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.classList.remove('modal-open');
    return false;
  };

  window.lajtOpenMyQr = function(ev){
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    ensureQrOverlay();
    const name = safe(() => currentProfile?.name || 'Andrew', 'Andrew');
    const id = currentId();
    const link = QR_LINK_BASE + encodeURIComponent(id);
    const body = document.getElementById('lajtQrSheetBody');
    body.innerHTML = `
      <div class="lajt-qr-title">Add ${esc(name)} on LAJT</div>
      <div class="lajt-qr-box" aria-label="Mock QR code">${Array.from({length:49}).map((_,i)=>`<span class="${((i*7+i)%5<2 || [0,1,7,8,40,41,47,48].includes(i)) ? 'on' : ''}"></span>`).join('')}</div>
      <p class="lajt-qr-sub">Scan at events to open a native Add Friend prompt. No WhatsApp needed.</p>
      <div class="lajt-qr-link">${esc(link)}</div>
      <button class="lajt-native-add-btn" onclick="return lajtCopyQrLink(event,'${esc(link)}')">Copy add link</button>`;
    document.getElementById('lajtQrOverlay').classList.add('open');
    document.body.classList.add('modal-open');
    return false;
  };
  window.lajtCloseQr = function(ev){
    if (ev && ev.target && ev.target.id !== 'lajtQrOverlay' && !ev.target.closest('.lajt-person-close')) return false;
    const overlay = document.getElementById('lajtQrOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.classList.remove('modal-open');
    return false;
  };
  window.lajtCopyQrLink = function(ev, link){
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    safe(() => navigator.clipboard.writeText(link));
    safe(() => showToast('LAJT add link copied'));
    return false;
  };

  function renderNativePeopleRows(query='', compact=false){
    const people = getNativePeopleList(query, 300).filter(p=>!getAcceptedFriendIdsForCurrentProfile().includes(String(p.id))).slice(0,compact?8:12);
    if (!people.length) {
      const msg = nativePeopleLoading ? 'Loading real LAJT profiles…' : (String(query || '').trim() ? 'No matching real profiles yet.' : 'No suggestions yet. Try a name or neighborhood.');
      return `<div class="lajt-native-person-row"><div class="lajt-native-person-main"><span><strong>${esc(msg)}</strong><em>Invite a friend to join you.</em></span></div></div>`;
    }
    return people.map(p => `
      <div class="lajt-native-person-row" data-person117="${esc(p.id)}" data-name="${esc((p.name+' '+p.neighborhood+' '+p.bio).toLowerCase())}">
        <button class="lajt-native-person-main" onclick="return lajtOpenPersonCard(event,'${esc(p.id)}','${esc(p.mutual || 'Real LAJT profile')}')">
          ${personAvatar(p)}
          <span><strong>${esc(p.name)}${lajtGoogleBadge(p)}</strong><em>${esc(p.neighborhood)} · ${esc(p.bio || p.mutual || 'Real LAJT profile')}</em>${safe(() => window.lajtSharedEventForProfile && window.lajtSharedEventForProfile(p.id), null) ? `<em>Also going this week: ${esc(safe(() => window.lajtSharedEventForProfile(p.id).title, 'Community event'))}</em>` : `<em>No shared event this week yet</em>`}</span>
        </button>
        ${nativeFriendButton(p.id, compact ? 'Add' : 'Add Friend')}
      </div>`).join('');
  }
  function updateNativePeopleCards(query='', keepLoading=false, errorText=''){
    document.querySelectorAll('[data-lajt-native-card="people"]').forEach(card => {
      const list = card.querySelector('.lajt-native-people-list');
      const input = card.querySelector('input[type="search"]');
      const compact = card.getAttribute('data-compact') === '1';
      if (input && document.activeElement !== input) input.value = query || '';
      if (list) list.innerHTML = errorText
        ? `<div class="lajt-native-person-row"><div class="lajt-native-person-main"><span><strong>${esc(errorText)}</strong><em>Search will retry when you type again.</em></span></div></div>`
        : renderNativePeopleRows(query, compact);
    });
  }
  function renderDiscoveryRow(title='People you may know', compact=false){
    const q = nativePeopleQuery || '';
    const rows = renderNativePeopleRows(q, compact);
    return `<div class="lajt-native-discovery-card" data-lajt-native-card="people" data-compact="${compact ? '1' : '0'}">
      <div class="lajt-native-card-head">
        <div><h3>${esc(title)}</h3><p>Search real LAJT profiles and send internal friend requests.</p></div>
        <button class="lajt-native-secondary-btn" onclick="return lajtOpenMyQr(event)">▦ My QR</button>
      </div>
      <div class="lajt-native-search"><span>🔎</span><input type="search" value="${esc(q)}" placeholder="Search LAJT people" oninput="lajtFilterNativePeople(this)"></div>
      <div class="lajt-native-people-list">${rows}</div>
    </div>`;
  }
  window.lajtFilterNativePeople = function(input){
    const q = String(input.value || '').trim();
    nativePeopleQuery = q;
    const card = input.closest('.lajt-native-discovery-card');
    if (card) {
      const compact = card.getAttribute('data-compact') === '1';
      const list = card.querySelector('.lajt-native-people-list');
      if (list) list.innerHTML = renderNativePeopleRows(q, compact);
    }
    clearTimeout(nativePeopleSearchTimer);
    nativePeopleSearchTimer = setTimeout(() => fetchNativePeople(q), 260);
  };

  function enhanceProfileAndNetwork(){
    const dash = document.getElementById('profileDashboard');
    if (dash){
      const friendsAnchor = document.getElementById('profileFriendsCircleCard') || dash.querySelector('.connections-card');
      let peopleCard = dash.querySelector('[data-lajt-native-card="people"]');
      if (!peopleCard && friendsAnchor){
        friendsAnchor.insertAdjacentHTML('afterend', renderDiscoveryRow('People you may know'));
        peopleCard = dash.querySelector('[data-lajt-native-card="people"]');
      }
       
      if (friendsAnchor && peopleCard && peopleCard.previousElementSibling !== friendsAnchor){
        friendsAnchor.insertAdjacentElement('afterend', peopleCard);
      }
    }
    const networkShell = document.querySelector('#networkView .network-shell');
    if (networkShell && !networkShell.querySelector('[data-lajt-native-card="people"]')){
      const first = networkShell.querySelector('.network-card');
      if (first) first.insertAdjacentHTML('afterend', renderDiscoveryRow('People from your events', true));
    }
  }

  function enhanceEventCards(){
    document.querySelectorAll('.lajt-attendees-strip').forEach(el=>el.remove());
  }

  function ensurePersonOverlay(){
    if (document.getElementById('lajtPersonOverlay')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="lajt-person-overlay" id="lajtPersonOverlay" onclick="return lajtClosePersonCard(event)"><div class="lajt-person-sheet" onclick="event.stopPropagation()"><div class="lajt-person-sheet-top"><div class="lajt-person-title">Profile</div><button class="lajt-person-close" onclick="return lajtClosePersonCard(event)">Close</button></div><div id="lajtPersonSheetBody"></div></div></div>`);
  }
  function ensureQrOverlay(){
    if (document.getElementById('lajtQrOverlay')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="lajt-person-overlay" id="lajtQrOverlay" onclick="return lajtCloseQr(event)"><div class="lajt-person-sheet" onclick="event.stopPropagation()"><div class="lajt-person-sheet-top"><div class="lajt-person-title">My LAJT QR</div><button class="lajt-person-close" onclick="return lajtCloseQr(event)">Close</button></div><div id="lajtQrSheetBody"></div></div></div>`);
  }

  function refreshNativeFriendDiscovery(){
     
     
     
    document.querySelectorAll('.lajt-attendees-strip').forEach(el => el.remove());
    document.querySelectorAll('[data-lajt-native-attendees]').forEach(el => delete el.dataset.lajtNativeAttendees);
    enhanceProfileAndNetwork();
    updateNativePeopleCards(nativePeopleQuery || '', false);
    enhanceEventCards();
  }
  window.refreshNativeFriendDiscovery = refreshNativeFriendDiscovery;

  function init(){
    seedPeople();
    ensurePersonOverlay();
    ensureQrOverlay();
    refreshNativeFriendDiscovery();
    fetchNativePeople('').then(() => refreshNativeFriendDiscovery());
    setInterval(() => { enhanceProfileAndNetwork(); enhanceEventCards(); }, 2200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('lajt:events-rendered', () => setTimeout(enhanceEventCards, 80));
})();
;
(function(){
  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(s){
    if (typeof escapeHtml === 'function') return escapeHtml(String(s ?? ''));
    return String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function eventSearchText(e){
    const pieces = [
      e?.title, e?.name, e?.organization, e?.org, e?.organizer, e?.source,
      e?.description, e?.location, e?.region, e?.category, e?.subcategory, e?.tags,
      e?.vibe, e?.vibes, e?.rsvp_link, e?.google_html_link, e?.public_event_url,
      safe(() => formatDate(e?.start_time || e?.starts_at), '')
    ];
    return pieces.flatMap(v => {
      if (v === null || v === undefined) return [];
      if (Array.isArray(v)) return v;
      if (typeof v === 'object') return Object.values(v);
      return [v];
    }).map(v => String(v || '')).join(' ').toLowerCase();
  }
  function normalizeEventForSearch(e){
    if (!e) return null;
    const start = e.start_time || e.starts_at || e.start || e.date || '';
    return { ...e, start_time: start, end_time: e.end_time || e.ends_at || e.end || '' };
  }
  function getHomepageSearchPool(){
    const pools = [
      safe(() => allEvents, []), safe(() => window.allEvents, []),
      safe(() => feedEvents, []), safe(() => window.feedEvents, []),
      safe(() => filteredEvents, []), safe(() => window.filteredEvents, []),
      safe(() => tonightEventsCache, []), safe(() => thisWeekEventsCache, []),
      safe(() => window.tonightEventsCache, []), safe(() => window.thisWeekEventsCache, [])
    ];
    const out = [];
    const seen = new Set();
    pools.forEach(pool => {
      (Array.isArray(pool) ? pool : []).forEach(raw => {
        const e = normalizeEventForSearch(raw);
        if (!e) return;
        const key = String(e.id || e.google_event_id || e.source_event_id || e.title || '') + '|' + String(e.start_time || '');
        if (!key.trim() || seen.has(key)) return;
        seen.add(key);
        out.push(e);
      });
    });
    return out;
  }
  function searchEventsByKeyword(q){
    const terms = String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const source = getHomepageSearchPool();
    const upcoming = safe(() => upcomingOnly(source), source) || source;
    return (Array.isArray(upcoming) ? upcoming : [])
      .filter(e => terms.every(t => eventSearchText(e).includes(t)))
      .sort((a,b) => safe(() => safeTimeMs(a.start_time || a.starts_at, Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER) - safe(() => safeTimeMs(b.start_time || b.starts_at, Number.MAX_SAFE_INTEGER), Number.MAX_SAFE_INTEGER))
      .slice(0, 8);
  }
  function searchEventsFromVisibleCards(q){
    const terms = String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    const pool = upcomingOnly(getHomepageSearchPool());
    const byId = new Map(pool.map(e => [String(e?.id || e?.google_event_id || e?.source_event_id || ''), e]).filter(pair => pair[0]));
    const cards = Array.from(document.querySelectorAll('#feed .card, .featured-tonight-card')).slice(0, 60);
    return cards.map((card) => {
      const text = (card.innerText || '').toLowerCase();
      if (!terms.every(t => lajtHolidayNormalize(text).includes(lajtHolidayNormalize(t)))) return null;
      const id = card.getAttribute('data-event-id') || card.dataset.eventId || '';
      const event = byId.get(String(id));
       
       
      if (!event || !isUpcomingEvent(event)) return null;
      return event;
    }).filter(Boolean).slice(0, 8);
  }
  function shortDate(e){
    const d = safe(() => safeDateValue(e?.start_time || e?.starts_at), null) || new Date(e?.start_time || e?.starts_at || '');
    if (!d || Number.isNaN(d.getTime())) return 'TBA';
    return d.toLocaleDateString(undefined, { month:'short', day:'numeric' });
  }
  function ensureSearchResultsBox(){
    const row = document.querySelector('.top-search-row');
    if (!row) return null;
    let box = document.getElementById('lajtSearchResults');
    if (!box) {
      box = document.createElement('div');
      box.id = 'lajtSearchResults';
      box.className = 'lajt-search-results';
      row.appendChild(box);
    }
    return box;
  }
  function closeSearchResults(){
    const box = document.getElementById('lajtSearchResults');
    if (box) box.classList.remove('open');
  }
  window.lajtOpenSearchEvent = function(eventId){
    closeSearchResults();
    const input = document.getElementById('searchInput');
    const ev = getHomepageSearchPool().find(e => String(e?.id || e?.google_event_id || e?.source_event_id || '') === String(eventId));
    if (input && ev?.title) input.value = ev.title;
    safe(() => applyCurrentFilters());
    if (eventId && typeof openEventModal === 'function') openEventModal(String(eventId));
    return false;
  };
  window.lajtShowAllSearchMatches = function(){
    closeSearchResults();
    safe(() => applyCurrentFilters());
    return false;
  };
  function renderSearchResults(q){
    const box = ensureSearchResultsBox();
    if (!box) return;
    const query = String(q || '').trim();
    if (!query) { closeSearchResults(); return; }
    let rows = searchEventsByKeyword(query);
    if (!rows.length) rows = searchEventsFromVisibleCards(query);
     
     
    rows = upcomingOnly(rows).filter(isUpcomingEvent).slice(0, 8);
    if (!rows.length) {
      box.innerHTML = `<div class="lajt-search-empty">No live events match “${esc(query)}” yet.</div>`;
      box.classList.add('open');
      return;
    }
    box.innerHTML = rows.map(e => `
      <button type="button" class="lajt-search-result-row" onclick="return lajtOpenSearchEvent('${esc(String(e.id || ''))}')">
        <div class="lajt-search-result-date">${esc(shortDate(e))}</div>
        <div class="lajt-search-result-main">
          <div class="lajt-search-result-title">${esc(lajtDisplayTitle(e.title || 'Event'))}</div>
          <div class="lajt-search-result-meta">${esc(safe(() => formatDate(e.start_time || e.starts_at), '') || 'Time TBA')} · ${esc(e.location || e.region || e.organization || 'Los Angeles')}</div>
        </div>
        <div class="lajt-search-result-arrow">↗</div>
      </button>`).join('') + `<button type="button" class="lajt-search-result-row" onclick="return lajtShowAllSearchMatches()"><div class="lajt-search-result-date">${rows.length}</div><div class="lajt-search-result-main"><div class="lajt-search-result-title">Show all matching events</div><div class="lajt-search-result-meta">Keep the filtered list open below</div></div><div class="lajt-search-result-arrow">↓</div></button>`;
    box.classList.add('open');
  }
  function initSearchSuggestions(){
    const input = document.getElementById('searchInput');
    if (!input || input.dataset.lajtSuggestionsReady === '1') return;
    input.dataset.lajtSuggestionsReady = '1';
    ensureSearchResultsBox();
    input.addEventListener('input', function(){
      renderSearchResults(input.value);
      safe(() => applyCurrentFilters({ animate:false }));
    });
    input.addEventListener('focus', function(){ if (input.value.trim()) renderSearchResults(input.value); });
    input.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') closeSearchResults(); });
    document.addEventListener('click', function(ev){
      if (!ev.target.closest('.top-search-row')) closeSearchResults();
    });
  }

  function profileName(p){ return safe(() => profileDisplayName(p), p?.name || 'Community member'); }
  function profilePhoto(p){ return safe(() => profileAvatarUrl(p), p?.photo_url || p?.avatar_url || ''); }
  function profileHood(p){ return safe(() => profileNeighborhood(p), p?.neighborhood || 'Los Angeles'); }
  function homeNetworkRowForProfile(p){
    const id = String(p?.id || '');
    const name = profileName(p);
    const photo = profilePhoto(p);
    const avatar = typeof avatarMarkup === 'function'
      ? avatarMarkup({ name, initials: safe(() => getInitials(name), 'LA'), photo })
      : `<div class="network-avatar">${esc((name || 'LA').slice(0,2).toUpperCase())}</div>`;
    const action = typeof friendActionButtonMarkup === 'function' ? friendActionButtonMarkup(id) : '';
    return `<div class="network-row" style="margin-top:10px;">
      ${avatar}
      <div class="network-copy"><h4>${esc(name)}</h4><p>${esc(profileHood(p))}</p></div>
      ${action}
    </div>`;
  }
  function homeNetworkActivityRows(){
    const rows = safe(() => buildRecentFriendActivity(6), []) || [];
    if (!rows.length) return `<div class="network-item"><div class="network-copy"><h4>No network activity yet</h4><p>Add friends to see RSVPs, comments, and shared event plans here.</p><a href="#" class="network-event-link" onclick="return addFriendViaWhatsapp(event)">Invite Friends via WhatsApp ↗</a></div></div>`;
    return rows.slice(0,6).map(item => {
      const body = String(item?.body || 'Community activity');
      const eventId = String(item?.event_id || item?.eventId || '');
      return `<div class="network-item"><div class="network-copy"><h4>${esc(body)}</h4><p>${esc(safe(() => formatNotificationTime(item.created_at), 'Recently'))}</p>${eventId ? `<a href="#" class="network-event-link" onclick="openEventModal('${esc(eventId)}');return false;">View event ↗</a>` : ''}</div></div>`;
    }).join('');
  }
  window.renderNetworkActivitySection = function(){
    const listEl = document.getElementById('agendaList');
    const countEl = document.getElementById('agendaCount');
    const stripEl = document.getElementById('agendaTodayStrip');
    const sortBtn = document.getElementById('agendaSortBtn');
    if (!listEl) return;
    if (stripEl) stripEl.innerHTML = '';
    if (sortBtn) sortBtn.style.display = 'none';
    if (countEl) countEl.textContent = 'Network';
    const summary = safe(() => getFriendBackendSummary(), { friendIds:[], incoming:[], outgoing:[], friendCount:0 }) || {};
    const suggested = safe(() => getSuggestedFriendProfiles(8), []) || [];
    const friends = (summary.friendIds || []).map(id => (profilesById || {})[String(id)]).filter(Boolean).slice(0,4);
    const incoming = (summary.incoming || []).slice(0,3);
    const friendRows = friends.length
      ? friends.map(homeNetworkRowForProfile).join('')
      : suggested.slice(0,4).map(homeNetworkRowForProfile).join('') || `<div class="network-item"><div class="network-copy"><h4>Find friends</h4><p>Search and add people in the community.</p></div></div>`;
    const incomingRows = incoming.length ? incoming.map(req => {
      const p = (profilesById || {})[String(req.from_profile_id)] || {};
      const name = profileName(p);
      const avatar = typeof avatarMarkup === 'function' ? avatarMarkup({name, initials:safe(() => getInitials(name),'NF'), photo:profilePhoto(p)}) : `<div class="network-avatar">+</div>`;
      return `<div class="network-row" style="margin-top:10px;">${avatar}<div class="network-copy"><h4>${esc(name)} sent you a friend request</h4><p>Accept to unlock your shared network layer.</p></div><button class="pending-request-btn accept" onclick="return acceptFriendRequestById('${esc(String(req.id || ''))}')">Accept</button></div>`;
    }).join('') : `<div class="network-item"><div class="network-copy"><h4>No pending requests</h4><p>Invite friends or add people from events to build your circle.</p></div></div>`;
    const stats = document.getElementById('n59Stats');
    if(stats) stats.innerHTML = `<div><strong>${Number(summary.friendCount ?? (summary.friendIds || []).length) || 0}</strong><span>Friends</span></div><div><strong>${(summary.incoming || []).length}</strong><span>Requests</span></div>`;
    listEl.innerHTML = `<div class="home-network-mirror network-shell" style="padding:0;">
      ${friends.length ? `<div class="network-card n59-circle"><div class="n59-heading"><h2 class="network-title">Your circle</h2><button type="button" onclick="document.getElementById('homeNetworkFriendSearchInput').focus()">Find friends →</button></div><div class="network-list">${friendRows}</div></div>` : ''}
      <details class="network-card n33-fold" ${incoming.length ? "open" : ""}><summary>Friend requests <span>${incoming.length ? incoming.length+" pending" : "None pending"}</span></summary><div class="network-list">${incomingRows}</div></details>
      <div class="network-card n59-activity"><h2 class="network-title">Network activity</h2><p class="network-sub">Shared plans and updates from your friends.</p><div class="network-list">${homeNetworkActivityRows()}</div></div>
    </div>`;
  };

  document.addEventListener('DOMContentLoaded', function(){
    initSearchSuggestions();
     
    setTimeout(initSearchSuggestions, 400);
  });
  window.addEventListener('lajt:events-rendered', function(){
    initSearchSuggestions();
    const input = document.getElementById('searchInput');
    if (input && input.value.trim()) renderSearchResults(input.value);
  });
})();
;
(function(){
   
  const BOX_ID = 'lajtLiveSearchOverlay';
  let remoteTimer = null;
  let remoteRows = [];
  let lastRemoteQuery = '';

  function esc(v){
    return String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function getInput(){ return document.getElementById('searchInput'); }
  function getBox(){
    let box = document.getElementById(BOX_ID);
    if (!box) {
      box = document.createElement('div');
      box.id = BOX_ID;
      box.setAttribute('role','listbox');
      box.style.cssText = [
        'position:fixed','z-index:9999','display:none','background:rgba(255,255,255,.99)',
        'border:1px solid #e8dfd0','border-radius:16px','box-shadow:0 18px 42px rgba(15,45,79,.18)',
        'max-height:min(56vh,430px)','overflow:auto','-webkit-overflow-scrolling:touch','color:#0f2d4f'
      ].join(';');
      document.body.appendChild(box);
    }
    return box;
  }
  function positionBox(){
    const input = getInput();
    const box = getBox();
    if (!input || !box) return;
    const wrap = input.closest('.top-search-row') || input.closest('.search') || input;
    const r = wrap.getBoundingClientRect();
    const left = Math.max(12, r.left + 16);
    const right = Math.max(12, window.innerWidth - r.right + 16);
    box.style.left = left + 'px';
    box.style.right = right + 'px';
    box.style.top = Math.round(r.bottom + 4) + 'px';
  }
  function closeBox(){ const box = document.getElementById(BOX_ID); if (box) box.style.display = 'none'; }
  function dateLabel(e){
    const raw = e?.start_time || e?.starts_at || e?.start || '';
    const d = raw ? new Date(raw) : null;
    if (!d || Number.isNaN(d.getTime())) return 'TBA';
    try { return d.toLocaleDateString(undefined,{month:'short',day:'numeric'}); } catch(_) { return 'Soon'; }
  }
  function timeLabel(e){
    const raw = e?.start_time || e?.starts_at || e?.start || '';
    const d = raw ? new Date(raw) : null;
    if (!d || Number.isNaN(d.getTime())) return 'Time TBA';
    try { return d.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}); } catch(_) { return 'Time TBA'; }
  }
  function eventText(e){
    return [e?.title,e?.organization,e?.org,e?.location,e?.description,e?.category,e?.region,e?.source]
      .filter(Boolean).join(' ').toLowerCase();
  }
  function eventKey(e){ return String(e?.id || e?.google_event_id || e?.source_event_id || e?.google_ical_uid || e?.title || '') + '|' + String(e?.start_time || e?.starts_at || ''); }
  function localEventPools(){
    const pools = [];
    try { if (typeof allEvents !== 'undefined') pools.push(allEvents); } catch(_) {}
    try { if (typeof feedEvents !== 'undefined') pools.push(feedEvents); } catch(_) {}
    try { if (typeof filteredEvents !== 'undefined') pools.push(filteredEvents); } catch(_) {}
    try { if (typeof tonightEventsCache !== 'undefined') pools.push(tonightEventsCache); } catch(_) {}
    try { if (typeof thisWeekEventsCache !== 'undefined') pools.push(thisWeekEventsCache); } catch(_) {}
    ['allEvents','feedEvents','filteredEvents','tonightEventsCache','thisWeekEventsCache'].forEach(k => { if (Array.isArray(window[k])) pools.push(window[k]); });
    const out = [];
    const seen = new Set();
    pools.forEach(pool => (Array.isArray(pool) ? pool : []).forEach(e => {
      if (!e) return;
      const key = eventKey(e);
      if (!key.trim() || seen.has(key)) return;
      seen.add(key); out.push(e);
    }));
    return out;
  }
  function searchEventMs(e, fields){
    for (const field of fields) {
      const raw = e && e[field];
      if (!raw) continue;
      const ms = new Date(raw).getTime();
      if (Number.isFinite(ms)) return ms;
    }
    return NaN;
  }
  function isFutureSearchEvent(e){
    const startMs = searchEventMs(e, ['start_time','starts_at','start','date']);
    if (!Number.isFinite(startMs)) return false;
    const endMs = searchEventMs(e, ['end_time','ends_at','end']);
    const nowMs = Date.now();
     
     
    return Number.isFinite(endMs) ? endMs >= nowMs : startMs >= nowMs;
  }
  function cardMatches(q){
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const futurePool = localEventPools().filter(isFutureSearchEvent);
    const byId = new Map(futurePool.map(e => [String(e?.id || e?.google_event_id || e?.source_event_id || ''), e]).filter(pair => pair[0]));
    return Array.from(document.querySelectorAll('#feed .card, .featured-tonight-card')).map((card) => {
      const text = String(card.innerText || '').toLowerCase();
      if (!terms.every(t => lajtHolidayNormalize(text).includes(lajtHolidayNormalize(t)))) return null;
      const id = card.getAttribute('data-event-id') || card.dataset.eventId || '';
      const event = byId.get(String(id));
       
       
      return event && isFutureSearchEvent(event) ? event : null;
    }).filter(Boolean);
  }
  function findLocal(q){
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return localEventPools().filter(e => {
      if (!isFutureSearchEvent(e)) return false;
      const txt = eventText(e);
      return terms.every(term => lajtHolidayNormalize(txt).includes(lajtHolidayNormalize(term)));
    }).sort((a,b) => {
      const ta = searchEventMs(a, ['start_time','starts_at','start','date']);
      const tb = searchEventMs(b, ['start_time','starts_at','start','date']);
      return (Number.isFinite(ta)?ta:Number.MAX_SAFE_INTEGER) - (Number.isFinite(tb)?tb:Number.MAX_SAFE_INTEGER);
    }).slice(0,lajtHolidayNormalize(q).includes('hanukkah')?Infinity:8);
  }
  async function fetchRemote(q){
    if (!q || q.length < 2) return [];
    try {
      const base = (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : window.SUPABASE_URL);
      const key = (typeof SUPABASE_KEY !== 'undefined' ? SUPABASE_KEY : window.SUPABASE_KEY);
      if (!base || !key) return [];
      const safeQ = q.replace(/[,%()]/g,' ').trim();
      if (!safeQ) return [];
      const variants=lajtHolidayNormalize(safeQ)==='hanukkah'?['hanukkah','hanukah','chanukah','chanukkah','hannukah','hannukkah','hanuka','chanuka','hanukka','chanukka','חנוכה','חנכה']: [safeQ];
      const or = ['title','organization','location','description','category','region'].flatMap(c => variants.map(v=>`${c}.ilike.*${v}*`)).join(',');
      const nowIso = encodeURIComponent(new Date().toISOString());
      const url = `${base}/rest/v1/events?select=id,title,organization,location,region,category,start_time,starts_at,end_time,ends_at,image_url,rsvp_link,description&start_time=gte.${nowIso}&or=(${encodeURIComponent(or)})&order=start_time.asc.nullslast&limit=${variants.length>1?1000:8}`;
      const resp = await fetch(url, { headers:{ apikey:key, Authorization:`Bearer ${key}`, Accept:'application/json' }});
      if (!resp.ok) return [];
      const rows = await resp.json();
      return Array.isArray(rows) ? rows : [];
    } catch(_) { return []; }
  }
  function rowsFor(q){
    const local = findLocal(q);
    const cards = local.length ? [] : cardMatches(q);
    const remote = (lastRemoteQuery === q && (!local.length || lajtHolidayNormalize(q).includes('hanukkah'))) ? remoteRows : [];
    const seen = new Set();
    return [...local, ...cards, ...remote].filter(e => {
      if (!isFutureSearchEvent(e)) return false;
      const key = eventKey(e);
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).slice(0,lajtHolidayNormalize(q).includes('hanukkah')?Infinity:8);
  }
  function render(q){
    q = String(q || '').trim();
    const box = getBox();
    if (!q) { closeBox(); return; }
    positionBox();
    const rows = rowsFor(q);
    if (!rows.length) {
      box.innerHTML = `<div style="padding:13px 14px;color:#7a7085;font:700 13px 'DM Sans',system-ui,sans-serif;">Searching live events for “${esc(q)}”…</div>`;
      box.style.display = 'block';
      return;
    }
    box.innerHTML = rows.map(e => {
      const id = esc(String(e.id || ''));
      const meta = `${timeLabel(e)} · ${e.location || e.region || e.organization || e.category || 'Los Angeles'}`;
      return `<button type="button" data-lajt-live-event="${id}" style="width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border:0;border-top:1px solid #f4ede0;background:#fff;text-align:left;cursor:pointer;font-family:'DM Sans',system-ui,sans-serif;">
        <div style="width:46px;flex:0 0 46px;border-radius:12px;background:#f8f3e8;color:#8a5f00;border:1px solid #ead9aa;padding:7px 5px;text-align:center;font-size:11px;font-weight:900;line-height:1.1;">${esc(dateLabel(e))}</div>
        <div style="min-width:0;flex:1;"><div style="font-size:13.5px;font-weight:900;color:#0f2d4f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(lajtDisplayTitle(e.title || 'Event'))}</div><div style="font-size:11.5px;font-weight:700;color:#7a7085;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(meta)}</div></div>
        <div style="color:#c49a3c;font-weight:900;">↗</div>
      </button>`;
    }).join('');
    box.style.display = 'block';
  }
  function scheduleRemote(q){
    clearTimeout(remoteTimer);
    if (!q || q.trim().length < 2) return;
    remoteTimer = setTimeout(async () => {
      const latest = getInput()?.value?.trim() || '';
      if (latest !== q.trim()) return;
      const rows = await fetchRemote(q.trim());
      lastRemoteQuery = q.trim();
      remoteRows = rows;
      render(q.trim());
    }, 120);
  }
  function handleInput(){
    const input = getInput();
    if (!input) return;
    const q = input.value || '';
    render(q);
    scheduleRemote(q);
    try { if (typeof applyCurrentFilters === 'function') applyCurrentFilters({ animate:false }); } catch(_) {}
  }
  function bind(){
    const input = getInput();
    if (!input || input.dataset.lajtHardLiveSearch === '1') return;
    input.dataset.lajtHardLiveSearch = '1';
    input.addEventListener('input', handleInput, true);
    input.addEventListener('keyup', handleInput, true);
    input.addEventListener('focus', handleInput, true);
  }
  document.addEventListener('input', function(ev){ if (ev.target && ev.target.id === 'searchInput') handleInput(); }, true);
  document.addEventListener('click', function(ev){
    const btn = ev.target.closest && ev.target.closest('[data-lajt-live-event]');
    if (btn) {
      const id = btn.getAttribute('data-lajt-live-event') || '';
      closeBox();
      try { if (typeof openEventModal === 'function' && id) openEventModal(id); } catch(_) {}
      return;
    }
    if (!ev.target.closest || (!ev.target.closest('#'+BOX_ID) && !ev.target.closest('.top-search-row'))) closeBox();
  }, true);
  window.addEventListener('resize', positionBox);
  window.addEventListener('scroll', positionBox, true);
  document.addEventListener('DOMContentLoaded', bind);
  bind();
  setTimeout(bind, 250);
  setTimeout(bind, 1000);
  window.lajtForceLiveSearch = handleInput;
})();


 







 







 
function fbHomeDemoProfiles(){return [];}
function fbHomeActivityBadge(row){
  if (row?.type === 'join') return 'Joined';
  if (row?.type === 'like') return 'Liked';
  if (row?.type === 'rsvp') return 'Going';
  return 'Update';
}
function fbHomeBuildActivity(limit){return buildRecentFriendActivity(limit).map(x=>({...x,profile:profilesById[x.profile_id],event:allEvents.find(e=>e.id===x.event_id)}));}
function fbHomeActivityLine(row, name, event){
  if (row.body) return escapeHtml(row.body);
  if (row.type === 'join') return `<strong>${escapeHtml(name)}</strong> joined the LAJT network`;
  if (row.type === 'like') return `<strong>${escapeHtml(name)}</strong> liked <strong>${escapeHtml(lajtDisplayTitle(event?.title || 'an event'))}</strong>`;
  return `<strong>${escapeHtml(name)}</strong> is going to <strong>${escapeHtml(lajtDisplayTitle(event?.title || 'an event'))}</strong>`;
}
function fbHomeCompactEventPreview(event, eventId){
  if (!event) return '';
  return `<div class="fb-event-mini" onclick="event.stopPropagation(); openEventModal('${escapeHtml(eventId)}'); return false;">
    ${fbHomeEventImage(event)}
    <div class="fb-event-mini-body">
      <div class="fb-event-mini-title">${escapeHtml(lajtDisplayTitle(event.title || 'Event'))}</div>
      <div class="fb-event-mini-meta">${escapeHtml(formatDate(event.start_time || event.starts_at))} · ${escapeHtml(event.location || event.region || 'Los Angeles')}</div>
      <div class="fb-event-mini-actions">
        <button class="fb-mini-btn going" onclick="event.stopPropagation(); return handleGoing('${escapeHtml(eventId)}', this)">I’m going</button>
        <button class="fb-mini-btn" onclick="event.stopPropagation(); openEventModal('${escapeHtml(eventId)}'); return false;">Details</button>
      </div>
    </div>
  </div>`;
}
function fbHomeJoinedPreview(profile){
  const hood = profileNeighborhood(profile) || profile?.region || 'Los Angeles';
  return `<div class="fb-joined-card">
    <div class="fb-joined-icon">＋</div>
    <div class="fb-joined-copy"><strong>New community member</strong><span>${escapeHtml(hood)} · now discoverable in Network</span></div>
  </div>`;
}
function fbHomeActivityRow(row){
  const event = row.event || null;
  const eventId = String(event?.id || '');
  const profile = row.profile || null;
  const name = profile ? profileDisplayName(profile) : 'Jewish LA';
  const avatar = profile ? fbHomeAvatar(profile) : `<div class="fb-avatar">LA</div>`;
  const metaBase = row.type === 'join' ? 'joined network' : (row.type === 'like' ? 'liked an event' : 'going to an event');
  const meta = escapeHtml([profileNeighborhood(profile) || event?.region || 'Los Angeles', metaBase].filter(Boolean).join(' · '));
  const line = fbHomeActivityLine(row, name, event);
  const shareUrl = event ? whatsAppShareUrl(event) : '#';
  const body = row.type === 'join' ? fbHomeJoinedPreview(profile || {}) : fbHomeCompactEventPreview(event, eventId);
  return `<article class="fb-activity-row" ${eventId ? `onclick="openEventModal('${escapeHtml(eventId)}')"` : `onclick="showNetworkView();return false;"`}>
    <div class="fb-post-head">
      ${avatar}
      <div class="fb-post-author">
        <div class="fb-post-name">${escapeHtml(name)}</div>
        <div class="fb-post-meta">${meta}</div>
      </div>
      <div class="fb-activity-badge">${escapeHtml(fbHomeActivityBadge(row))}</div>
    </div>
    <div class="fb-activity-copy">
      <div class="fb-activity-line">${line}</div>
      ${body}
      ${event && row.type === 'rsvp' ? fbHomeGoingPeopleStrip(event, Number(countsByEvent?.[eventId]?.rsvps || event?.rsvp_count || event?.official_rsvp_count || 0)) : ''}
      <div class="fb-post-actions">
        ${event ? `<button class="fb-post-action" onclick="event.stopPropagation();return handleGoing('${escapeHtml(eventId)}', this)">✓ Going</button><button class="fb-post-action" onclick="event.stopPropagation();openEventModal('${escapeHtml(eventId)}');return false;">Details</button><button class="fb-post-action" onclick="event.stopPropagation();window.open('${escapeHtml(shareUrl)}','_blank');return false;">Share</button>` : `<button class="fb-post-action" onclick="event.stopPropagation();showNetworkView();return false;">View Network</button><button class="fb-post-action" onclick="event.stopPropagation();return addFriendViaWhatsapp(event);">Invite</button>`}
      </div>
    </div>
  </article>`;
}
function renderFacebookInspiredHome(){
  const mount = document.getElementById('facebookInspiredHome');
  if (!mount) return;
  try{
    ['theMoveWrap','hoodHeatRow','fomoStripWrap','happeningSoonWrap','featuredTonightWrap'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display = 'none'; });
  }catch(_){ }
  const my = currentProfile || { name:'LA' };
  const pending = typeof getPendingIncomingFriendRequests === 'function' ? getPendingIncomingFriendRequests().length : 0;
  const activity = fbHomeBuildActivity(7);
  const activityHtml = activity.length ? activity.map(fbHomeActivityRow).join('') : `<div class="fb-empty-social"><strong>Community activity will appear here.</strong><br>New joins, event likes, and “going” updates will show here.</div>`;
  mount.innerHTML = `
    <div class="fb-social-composer">
      ${fbHomeAvatar(my, 'fb-composer-avatar')}
      <div class="fb-composer-main" onclick="showNetworkView();return false;">
        <div class="fb-composer-title">Community Feed</div>
        <div class="fb-composer-sub">Who joined, who liked events, and who’s going — without bulky event cards.</div>
      </div>
      <button class="fb-composer-btn" onclick="showNetworkView();return false;">Friends${pending ? ` · ${pending}` : ''}</button>
    </div>
    <div class="fb-feed-grid">
      <div class="fb-feed-titlebar"><h2>Community Feed</h2><span>Live-style</span></div>
      <div class="fb-feed-subtitle">Recent profile activity from LAJT members: joins, likes, and RSVP plans.</div>
      <div class="fb-activity-list">${activityHtml}</div>
    </div>`;
}
;
(function(){
  function ehtml(v){
    try{ if (typeof escapeHtml === 'function') return escapeHtml(v); }catch(_){ }
    return String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function ms(v, fallback){
    try{ if (typeof safeTimeMs === 'function') return safeTimeMs(v, fallback || 0); }catch(_){ }
    const d = v ? new Date(v).getTime() : NaN;
    return Number.isFinite(d) ? d : (fallback || 0);
  }
  function nameOf(p){
    try{ if (typeof profileDisplayName === 'function') return profileDisplayName(p); }catch(_){ }
    return p?.display_name || p?.full_name || p?.name || 'Community member';
  }
  function hoodOf(p){
    try{ if (typeof profileNeighborhood === 'function') return profileNeighborhood(p); }catch(_){ }
    return p?.neighborhood || p?.region || 'Los Angeles';
  }
  function initials(name){
    try{ if (typeof getInitials === 'function') return getInitials(name); }catch(_){ }
    return String(name || 'LA').split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
  }
  function avatar(p){
    const n = nameOf(p);
    const url = p?.avatar_url || p?.photo_url || p?.picture || '';
    return `<div class="premium-activity-avatar">${url ? `<img src="${ehtml(url)}" alt="">` : ehtml(initials(n))}</div>`;
  }
  function demoProfiles(){
    return [
      {id:'demo_maya_tel', name:'Maya Tel · MOCK USER', neighborhood:'Westwood', photo_url:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face'},
      {id:'demo_noah_ezra', name:'Noah Ezra · MOCK USER', neighborhood:'Pico-Robertson', photo_url:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face'},
      {id:'demo_david_bar', name:'David Bar · MOCK USER', neighborhood:'Santa Monica', photo_url:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face'},
      {id:'demo_jackie_cohen', name:'Jackie Cohen · MOCK USER', neighborhood:'Culver City', photo_url:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=220&h=220&fit=crop&crop=face'}
    ];
  }
  function eventPools(){
    const pools=[];
    ['filteredEvents','feedEvents','allEvents','thisWeekEventsCache','tonightEventsCache'].forEach(k=>{
      try{ if (Array.isArray(window[k])) pools.push(window[k]); }catch(_){ }
      try{ if (typeof eval(k) !== 'undefined' && Array.isArray(eval(k))) pools.push(eval(k)); }catch(_){ }
    });
    const out=[]; const seen=new Set();
    pools.forEach(pool => pool.forEach(ev => {
      if (!ev) return;
      const key = String(ev.id || ev.google_event_id || ev.source_event_id || ev.title || '')+'|'+String(ev.start_time || ev.starts_at || '');
      if (!key.trim() || seen.has(key)) return;
      seen.add(key); out.push(ev);
    }));
    return out;
  }
  function upcomingEvents(limit){
    const now = Date.now() - 2*60*60*1000;
    return eventPools().filter(ev => ms(ev.start_time || ev.starts_at, 0) >= now)
      .sort((a,b) => ms(a.start_time || a.starts_at, 0) - ms(b.start_time || b.starts_at, 0))
      .slice(0, limit || 8);
  }
  function imgForEvent(event){
    const url = event?.image_url || event?.image || '';
    if (url) return `<img class="premium-event-thumb" src="${ehtml(url)}" alt="" loading="lazy" decoding="async" onerror="this.outerHTML='<div class=&quot;premium-event-thumb placeholder&quot;>✦</div>'">`;
    try{ if (typeof fbHomeEventImage === 'function') {
      const tmp = fbHomeEventImage(event);
      const m = String(tmp).match(/src=["']([^"']+)/);
      if (m && m[1]) return `<img class="premium-event-thumb" src="${ehtml(m[1])}" alt="" loading="lazy" decoding="async" onerror="this.outerHTML='<div class=&quot;premium-event-thumb placeholder&quot;>✦</div>'">`;
    }}catch(_){ }
    return `<div class="premium-event-thumb placeholder">✦</div>`;
  }
  function dateText(event){
    try{ if (typeof formatDate === 'function') return formatDate(event.start_time || event.starts_at); }catch(_){ }
    const d = new Date(event?.start_time || event?.starts_at || '');
    return Number.isFinite(d.getTime()) ? d.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : 'Soon';
  }
  function eventPreview(event){
    if (!event) return '';
    const id = String(event.id || '');
    return `<div class="premium-event-pill" onclick="event.stopPropagation();${id ? `openEventModal('${ehtml(id)}');` : ''}return false;">
      ${imgForEvent(event)}
      <div class="premium-event-copy">
        <div class="premium-event-title">${ehtml(lajtDisplayTitle(event.title || 'Community event'))}</div>
        <div class="premium-event-meta">${ehtml(dateText(event))} · ${ehtml(event.location || event.region || event.organization || 'Los Angeles')}</div>
      </div>
    </div>`;
  }
  function joinedPreview(profile){
    return `<div class="premium-joined-pill"><div class="premium-joined-icon">＋</div><div class="premium-joined-copy"><strong>${ehtml(nameOf(profile))} is now in the network</strong>${ehtml(hoodOf(profile))} · discoverable in Network</div></div>`;
  }
  function buildRows(){return fbHomeBuildActivity(7);}
  function typeLabel(type){ return type === 'joined' ? 'Joined' : type === 'liked' ? 'Liked' : 'Going'; }
  function lineFor(row){
    const n = nameOf(row.profile);
    if (row.body) return ehtml(row.body);
    if (row.type === 'joined') return `<strong>${ehtml(n)}</strong> joined the LAJT network`;
    if (row.type === 'liked') return `<strong>${ehtml(n)}</strong> liked <strong>${ehtml(row.event?.title || 'an event')}</strong>`;
    return `<strong>${ehtml(n)}</strong> is going to <strong>${ehtml(row.event?.title || 'an event')}</strong>`;
  }
  function rowHtml(row){
    const event = row.event || null;
    const eventId = String(event?.id || '');
    const t = row.type || 'going';
    const cls = t === 'joined' ? 'joined' : t === 'liked' ? 'liked' : 'going';
    const click = eventId ? `openEventModal('${ehtml(eventId)}')` : `showNetworkView()`;
    const share = event ? (typeof whatsAppShareUrl === 'function' ? whatsAppShareUrl(event) : '#') : '#';
    return `<article class="premium-activity-card" onclick="${click};return false;">
      ${avatar(row.profile || {})}
      <div class="premium-activity-main">
        <div class="premium-activity-top">
          <div style="min-width:0;">
            <div class="premium-activity-name">${ehtml(nameOf(row.profile))}</div>
            <div class="premium-activity-meta">${ehtml(hoodOf(row.profile))} · ${t === 'joined' ? 'new member' : 'community activity'}</div>
          </div>
          <span class="premium-activity-type ${cls}">${ehtml(typeLabel(t))}</span>
        </div>
        <div class="premium-activity-line">${lineFor(row)}</div>
        ${t === 'joined' ? joinedPreview(row.profile || {}) : eventPreview(event)}
        <div class="premium-activity-actions">
          ${event ? `<button class="primary" onclick="event.stopPropagation();return handleGoing('${ehtml(eventId)}', this);">I’m going</button><button onclick="event.stopPropagation();openEventModal('${ehtml(eventId)}');return false;">Details</button><button onclick="event.stopPropagation();window.open('${ehtml(share)}','_blank');return false;">Share</button>` : `<button class="primary" onclick="event.stopPropagation();showNetworkView();return false;">View Network</button><button onclick="event.stopPropagation();return addFriendViaWhatsapp(event);">Invite</button>`}
        </div>
      </div>
    </article>`;
  }
  window.renderFacebookInspiredHome = function(){
    const mount = document.getElementById('facebookInspiredHome');
    if (!mount) return;
    try{ ['theMoveWrap','hoodHeatRow','fomoStripWrap','happeningSoonWrap','featuredTonightWrap'].forEach(id => { const el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(_){ }
    const rows = buildRows();
    const html = rows.length ? rows.map(rowHtml).join('') : `<div class="premium-feed-empty"><strong>Community activity will appear here.</strong><br>New joins, likes, and “going” updates will show after members interact with events.</div>`;
    mount.innerHTML = `<section class="premium-feed-shell" aria-label="Community Feed">
      <div class="premium-feed-head"><div class="premium-feed-head-copy"><div class="premium-feed-eyebrow">Social signal</div><h2>Community Feed</h2></div><div class="premium-feed-chip">● Live-style</div></div>
      <p class="premium-feed-sub">Recent member activity — who joined, who liked an event, and who’s going — without bulky event cards.</p>
      <div class="premium-activity-list">${html}</div>
    </section>`;
  };
  function rerender(){ try{ window.renderFacebookInspiredHome(); }catch(err){ console.warn('Community feed render skipped', err); } }
  document.addEventListener('DOMContentLoaded', rerender);
  window.addEventListener('lajt:events-rendered', rerender);
  setTimeout(rerender, 250);
  setTimeout(rerender, 1000);
})();
;
(function(){
  const PATCH_ID = 'lajt-live-community-feed-supabase-patch';
  const oldRenderFacebookInspiredHome = window.renderFacebookInspiredHome;
  let liveRows = [];
  let loading = false;
  let loadedOnce = false;
  let realtimeStarted = false;

  function ehtml(v){
    try{ if (typeof escapeHtml === 'function') return escapeHtml(v); }catch(_){ }
    return String(v ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  }
  function ts(v){
    try{ if (typeof safeTimeMs === 'function') return safeTimeMs(v, 0); }catch(_){ }
    const d = v ? new Date(v).getTime() : NaN;
    return Number.isFinite(d) ? d : 0;
  }
  function fmtTime(v){
    try{ if (typeof formatNotificationTime === 'function') return formatNotificationTime(v); }catch(_){ }
    const d = v ? new Date(v) : new Date();
    if (!Number.isFinite(d.getTime())) return 'Recently';
    const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return d.toLocaleDateString(undefined, { month:'short', day:'numeric' });
  }
  function initials(name){
    try{ if (typeof getInitials === 'function') return getInitials(name); }catch(_){ }
    return String(name || 'LA').split(/\s+/).filter(Boolean).map(x=>x[0]).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function getActorName(row){
    return row.actor_display_name || row.actor_full_name || row.actor_name || row?.metadata?.display_name || 'Community member';
  }
  function getTargetName(row){
    return row.target_display_name || row.target_full_name || row.target_name || 'someone';
  }
  function getActorHood(row){
    return row.actor_neighborhood || row?.metadata?.neighborhood || row.event_region || 'Los Angeles';
  }
  function getActorAvatar(row){
    return row.actor_avatar_url || row?.metadata?.avatar_url || '';
  }
  function typeFor(activityType){
    if (activityType === 'joined_network') return 'joined';
    if (activityType === 'liked_event') return 'liked';
    if (activityType === 'connected') return 'connected';
    return 'going';
  }
  function typeLabel(type){
    if (type === 'joined') return 'Joined';
    if (type === 'liked') return 'Liked';
    if (type === 'connected') return 'Connected';
    return 'Going';
  }
  function mapLiveRow(row){
    const type = typeFor(row.activity_type);
    const actorName = getActorName(row);
    const actor = {
      id: row.actor_profile_id,
      name: actorName,
      display_name: row.actor_display_name || row?.metadata?.display_name || actorName,
      full_name: row.actor_full_name,
      neighborhood: getActorHood(row),
      avatar_url: getActorAvatar(row),
      photo_url: getActorAvatar(row)
    };
    const event = row.event_id ? {
      id: row.event_id,
      title: row.event_title || 'an event',
      start_time: row.event_start_time,
      location: row.event_location,
      region: row.event_region,
      image_url: row.event_image_url
    } : null;
    const target = row.target_profile_id ? {
      id: row.target_profile_id,
      name: getTargetName(row),
      display_name: row.target_display_name || getTargetName(row),
      full_name: row.target_full_name,
      avatar_url: row.target_avatar_url,
      photo_url: row.target_avatar_url,
      neighborhood: row.target_neighborhood
    } : null;
    return {
      id: row.id,
      type,
      activity_type: row.activity_type,
      profile: actor,
      target,
      event,
      created_at: row.created_at,
      sort: ts(row.created_at),
      source: 'activity_feed_enriched',
      raw: row
    };
  }
  async function loadLiveCommunityFeed(force){
    if (loading && !force) return liveRows;
    loading = true;
    try{
      const client = (typeof ensureSupabaseClient === 'function') ? await ensureSupabaseClient() : (window.lajtSupabaseClient || null);
      if (!client || typeof client.from !== 'function') return liveRows;
      const { data, error } = await client
        .from('activity_feed')
        .select('*')
        .order('created_at', { ascending:false })
        .limit(30);
      if (error) throw error;
      liveRows = (Array.isArray(data) ? data : []).map(mapLiveRow).filter(Boolean);
      loadedOnce = true;
      return liveRows;
    }catch(err){
      console.warn('LAJT live community feed unavailable; keeping fallback feed.', err);
      return liveRows;
    }finally{
      loading = false;
    }
  }
  function avatar(row){
    const name = row?.profile?.display_name || row?.profile?.name || 'LA';
    const url = row?.profile?.avatar_url || row?.profile?.photo_url || '';
    return `<div class="premium-activity-avatar">${url ? `<img src="${ehtml(url)}" alt="">` : ehtml(initials(name))}</div>`;
  }
  function eventPreview(event){
    if (!event) return '';
    const id = String(event.id || '');
    let img = '';
    const url = event.image_url || event.image || '';
    if (url){
      img = `<img class="premium-event-thumb" src="${ehtml(url)}" alt="" loading="lazy" decoding="async" onerror="this.outerHTML='<div class=&quot;premium-event-thumb placeholder&quot;>✦</div>'">`;
    }else{
      img = `<div class="premium-event-thumb placeholder">✦</div>`;
    }
    let date = 'Soon';
    try{ if (typeof formatDate === 'function') date = formatDate(event.start_time || event.starts_at); }catch(_){ }
    return `<div class="premium-event-pill" onclick="event.stopPropagation();${id ? `openEventModal('${ehtml(id)}');` : ''}return false;">
      ${img}
      <div class="premium-event-copy">
        <div class="premium-event-title">${ehtml(lajtDisplayTitle(event.title || 'Community event'))}</div>
        <div class="premium-event-meta">${ehtml(date)} · ${ehtml(event.location || event.region || 'Los Angeles')}</div>
      </div>
    </div>`;
  }
  function joinedPreview(row){
    const name = row?.profile?.display_name || row?.profile?.name || 'Community member';
    const hood = row?.profile?.neighborhood || 'Los Angeles';
    return `<div class="premium-joined-pill"><div class="premium-joined-icon">＋</div><div class="premium-joined-copy"><strong>${ehtml(name)} is now in the network</strong>${ehtml(hood)} · discoverable in Network</div></div>`;
  }
  function connectedPreview(row){
    const target = row.target || {};
    const targetName = target.display_name || target.full_name || target.name || 'someone';
    const targetHood = target.neighborhood || 'Los Angeles';
    return `<div class="premium-joined-pill"><div class="premium-joined-icon">✓</div><div class="premium-joined-copy"><strong>New friend connection</strong>${ehtml(targetName)} · ${ehtml(targetHood)}</div></div>`;
  }
  function lineFor(row){
    const actor = row?.profile?.display_name || row?.profile?.full_name || row?.profile?.name || 'Someone';
    const title = row?.event?.title || 'an event';
    const target = row?.target?.display_name || row?.target?.full_name || row?.target?.name || 'someone';
    if (row.type === 'joined') return `<strong>${ehtml(actor)}</strong> joined the LAJT network`;
    if (row.type === 'liked') return `<strong>${ehtml(actor)}</strong> liked <strong>${ehtml(title)}</strong>`;
    if (row.type === 'connected') return `<strong>${ehtml(actor)}</strong> connected with <strong>${ehtml(target)}</strong>`;
    return `<strong>${ehtml(actor)}</strong> is going to <strong>${ehtml(title)}</strong>`;
  }
  function rowHtml(row){
    const event = row.event || null;
    const eventId = String(event?.id || '');
    const type = row.type || 'going';
    const cls = type === 'joined' ? 'joined' : type === 'liked' ? 'liked' : type === 'connected' ? 'joined' : 'going';
    const click = eventId ? `openEventModal('${ehtml(eventId)}')` : `showNetworkView()`;
    const share = event && typeof whatsAppShareUrl === 'function' ? whatsAppShareUrl(event) : '#';
    const name = row?.profile?.display_name || row?.profile?.full_name || row?.profile?.name || 'Community member';
    const hood = row?.profile?.neighborhood || row?.event?.region || 'Los Angeles';
    const meta = `${hood} · ${fmtTime(row.created_at)}`;
    const body = type === 'joined' ? joinedPreview(row) : type === 'connected' ? connectedPreview(row) : eventPreview(event);
    return `<article class="premium-activity-card" onclick="${click};return false;">
      ${avatar(row)}
      <div class="premium-activity-main">
        <div class="premium-activity-top">
          <div style="min-width:0;">
            <div class="premium-activity-name">${ehtml(name)}</div>
            <div class="premium-activity-meta">${ehtml(meta)}</div>
          </div>
          <span class="premium-activity-type ${cls}">${ehtml(typeLabel(type))}</span>
        </div>
        <div class="premium-activity-line">${lineFor(row)}</div>
        ${body}
        <div class="premium-activity-actions">
          ${event ? `<button class="primary" onclick="event.stopPropagation();return handleGoing('${ehtml(eventId)}', this);">I’m going</button><button onclick="event.stopPropagation();openEventModal('${ehtml(eventId)}');return false;">Details</button><button onclick="event.stopPropagation();window.open('${ehtml(share)}','_blank');return false;">Share</button>` : `<button class="primary" onclick="event.stopPropagation();showNetworkView();return false;">View Network</button>`}
        </div>
      </div>
    </article>`;
  }
  function fallbackRows(){
    try{
      if (typeof fbHomeBuildActivity === 'function'){
        const rows = fbHomeBuildActivity(7);
        if (Array.isArray(rows) && rows.length){
          return rows.map(r => ({
            type: r.type === 'join' ? 'joined' : r.type === 'like' ? 'liked' : r.type === 'liked' ? 'liked' : r.type === 'connected' ? 'connected' : 'going',
            profile: r.profile || { name:'Jewish LA', neighborhood:'Los Angeles' },
            event: r.event || null,
            created_at: r.created_at || new Date().toISOString(),
            sort: r.sort || ts(r.created_at)
          }));
        }
      }
    }catch(_){ }
    return [];
  }
  window.renderFacebookInspiredHome = function(){
    const mount = document.getElementById('facebookInspiredHome');
    if (!mount) return;
    try{ ['theMoveWrap','hoodHeatRow','fomoStripWrap','happeningSoonWrap','featuredTonightWrap'].forEach(id => { const el=document.getElementById(id); if(el) el.style.display='none'; }); }catch(_){ }
    if (!loadedOnce && !loading){
      loadLiveCommunityFeed(false).then(() => {
        try{ window.renderFacebookInspiredHome(); }catch(_){ }
      });
    }
    const rows = (liveRows.length ? liveRows : fallbackRows()).sort((a,b)=>(b.sort||0)-(a.sort||0)).slice(0,7);
    const html = rows.length
      ? rows.map(rowHtml).join('')
      : `<div class="premium-feed-empty"><strong>Community activity will appear here.</strong><br>New joins, likes, friend connections, and “going” updates will show after members interact with events.</div>`;
    mount.innerHTML = `<section class="premium-feed-shell" aria-label="Community Feed" data-source="${liveRows.length ? 'activity_feed_enriched' : 'fallback'}">
      <div class="premium-feed-head"><div class="premium-feed-head-copy"><div class="premium-feed-eyebrow">Social signal</div><h2>Community Feed</h2></div><div class="premium-feed-chip">● ${liveRows.length ? 'Live' : 'Loading'}</div></div>
      <p class="premium-feed-sub">Recent member activity — who joined, who liked an event, who connected, and who’s going — without bulky event cards.</p>
      <div class="premium-activity-list">${html}</div>
    </section>`;
  };
  window.loadLiveCommunityFeed = loadLiveCommunityFeed;
  function startRealtime(){
    if (realtimeStarted) return;
    realtimeStarted = true;
    (async()=>{
      try{
        const client = (typeof ensureSupabaseClient === 'function') ? await ensureSupabaseClient() : null;
        if (!client || typeof client.channel !== 'function') return;
        client.channel('lajt-live-community-activity-feed')
          .on('postgres_changes', { event:'*', schema:'public', table:'activity_feed' }, () => {
            loadLiveCommunityFeed(true).then(() => { try{ window.renderFacebookInspiredHome(); }catch(_){ } });
          })
          .subscribe();
      }catch(err){ console.warn('Community feed realtime skipped', err); }
    })();
  }
  function boot(){
    try{ window.renderFacebookInspiredHome(); }catch(err){ console.warn(PATCH_ID + ' render skipped', err); try{ if (typeof oldRenderFacebookInspiredHome === 'function') oldRenderFacebookInspiredHome(); }catch(_){ } }
    loadLiveCommunityFeed(true).then(() => { try{ window.renderFacebookInspiredHome(); }catch(_){ } });
    startRealtime();
  }
  document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('lajt:events-rendered', boot);
  setTimeout(boot, 300);
  setTimeout(boot, 1200);
})();
;
(function(){
  const PATCH_ID = 'lajt-clickable-profile-card-privacy-v1';
  if (window[PATCH_ID]) return;
  window[PATCH_ID] = true;
  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(s){
    if (typeof escapeHtml === 'function') return escapeHtml(String(s ?? ''));
    return String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function initials(name){
    const parts = String(name || 'LA').trim().split(/\s+/).filter(Boolean).slice(0,2);
    return (parts.map(p => p[0]).join('') || 'LA').toUpperCase();
  }
  function profileName(p){ return String(p?.display_name || p?.full_name || p?.name || p?.actor_display_name || p?.actor_name || 'Community member').trim(); }
  function profileHood(p){ return String(p?.neighborhood || p?.hood || p?.region || p?.city || 'Los Angeles').trim(); }
  function profilePhoto(p){ return String(p?.photo_url || p?.avatar_url || p?.image || p?.photo || '').trim(); }
  function normalizePerson(p){
    if (!p) return null;
    const name = profileName(p);
    return {
      ...p,
      id: String(p.id || p.profile_id || p.actor_profile_id || p.user_id || ('name_' + name.toLowerCase().replace(/[^a-z0-9]+/g,'_'))),
      name,
      neighborhood: profileHood(p),
      photo_url: profilePhoto(p),
      bio: String(p.bio || p.about || p.headline || p.role || 'Community member on LA Jewish Tonight.'),
      mutual: String(p.mutual || p.context || 'LAJT community profile'),
      event: String(p.event || p.event_title || '')
    };
  }
  function allKnownPeople(){
    const rows = [];
    safe(() => { if (typeof profilesById !== 'undefined') rows.push(...Object.values(profilesById || {})); });
    safe(() => { if (typeof currentProfile !== 'undefined' && currentProfile) rows.push(currentProfile); });
    safe(() => { if (typeof lajtMockFriendProfiles === 'function') rows.push(...lajtMockFriendProfiles()); });
    safe(() => { if (typeof fbHomeDemoProfiles === 'function') rows.push(...fbHomeDemoProfiles()); });
    safe(() => { if (Array.isArray(window.DISCOVERY_PEOPLE)) rows.push(...window.DISCOVERY_PEOPLE); });
    return rows.map(normalizePerson).filter(Boolean);
  }
  function resolvePerson(idOrName){
    const key = String(idOrName || '').trim();
    if (!key) return null;
    let found = safe(() => typeof profilesById !== 'undefined' && profilesById[String(key)], null);
    if (found) return normalizePerson(found);
    const people = allKnownPeople();
    found = people.find(p => String(p.id) === key) || people.find(p => profileName(p).toLowerCase() === key.toLowerCase());
    if (found) return normalizePerson(found);
    return normalizePerson({ id:'name_' + key.toLowerCase().replace(/[^a-z0-9]+/g,'_'), name:key, neighborhood:'Los Angeles', bio:'Community member on LA Jewish Tonight.' });
  }
  function isFriend(id){
    const target = String(id || '');
    if (!target) return false;
    const state = safe(() => typeof getFriendStateForProfile === 'function' ? getFriendStateForProfile(target) : '', '');
    if (state === 'friends') return true;
    const acceptedIds = safe(() => typeof getAcceptedFriendIdsForCurrentProfile === 'function' ? getAcceptedFriendIdsForCurrentProfile() : [], []);
    if (Array.isArray(acceptedIds) && acceptedIds.map(String).includes(target)) return true;
    return false;
  }
  function avatarHtml(p, cls){
    const url = profilePhoto(p);
    return `<div class="${cls}">${url ? `<img src="${esc(url)}" alt="${esc(profileName(p))}" onerror="this.parentElement.textContent='${esc(initials(profileName(p)))}'">` : esc(initials(profileName(p)))}</div>`;
  }
  function friendButton(id){
    if (typeof nativeFriendButton === 'function') return nativeFriendButton(id, 'Add Friend');
    return `<button class="lajt-native-add-btn" onclick="return window.lajtNativeAddFriend ? lajtNativeAddFriend(event,'${esc(id)}') : false">Add Friend</button>`;
  }
  function lockedSection(icon, title, text){
    return `<div class="lajt-profile-private-section locked"><div class="lajt-profile-private-head"><div class="lajt-profile-private-icon">${icon}</div><div>${esc(title)}</div></div><div class="lajt-profile-private-text">${esc(text)}</div></div>`;
  }
  function unlockedSections(p){
    const eventTitle = p.event || safe(() => window.lajtSharedEventForProfile && window.lajtSharedEventForProfile(p.id)?.title, '') || 'No upcoming shared event yet';
    return `<div class="lajt-profile-private-section"><div class="lajt-profile-private-head"><div class="lajt-profile-private-icon">👥</div><div>Friends</div></div><div class="lajt-profile-private-text">Visible because you’re connected on LAJT.</div><div class="lajt-profile-unlocked-list"><div class="lajt-profile-unlocked-pill">Mutual connections and friend list can appear here.</div></div></div>
      <div class="lajt-profile-private-section"><div class="lajt-profile-private-head"><div class="lajt-profile-private-icon">📅</div><div>Upcoming events</div></div><div class="lajt-profile-unlocked-list"><div class="lajt-profile-unlocked-pill">${esc(eventTitle)}</div></div></div>
      <div class="lajt-profile-private-section"><div class="lajt-profile-private-head"><div class="lajt-profile-private-icon">✨</div><div>Activity</div></div><div class="lajt-profile-private-text">Recent RSVPs, likes, and shared-event activity can appear here.</div></div>`;
  }
  function ensurePersonOverlay(){
    if (document.getElementById('lajtPersonOverlay')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="lajt-person-overlay" id="lajtPersonOverlay" onclick="return lajtClosePersonCard(event)"><div class="lajt-person-sheet" onclick="event.stopPropagation()"><div class="lajt-person-sheet-top"><div class="lajt-person-title">Profile</div><button class="lajt-person-close" onclick="return lajtClosePersonCard(event)">Close</button></div><div id="lajtPersonSheetBody"></div></div></div>`);
  }
  window.lajtOpenPersonCard = function(ev, idOrName, context){
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    const p = resolvePerson(idOrName);
    if (!p) return false;
    ensurePersonOverlay();
    const overlay = document.getElementById('lajtPersonOverlay');
    const sheet = overlay?.querySelector('.lajt-person-sheet');
    const body = document.getElementById('lajtPersonSheetBody');
    if (!overlay || !body) return false;
    if (sheet) sheet.classList.add('profile-card-upgraded');
    const connected = isFriend(p.id);
    const ctx = context || p.mutual || p.event || 'LA Jewish Tonight';
    body.innerHTML = `<div class="lajt-profile-hero">
        <div class="lajt-profile-hero-cover"></div>
        <div class="lajt-profile-hero-body">
          ${avatarHtml(p, 'lajt-profile-avatar-xl')}
          <div class="lajt-profile-name-row"><h3>${esc(profileName(p))}${lajtGoogleBadge(p)}</h3><div class="lajt-profile-state-pill${connected ? ' friend' : ''}">${connected ? 'Friends' : 'Private until friends'}</div></div>
          <div class="lajt-profile-meta">${esc(profileHood(p))} · LAJT community</div>
          <div class="lajt-profile-bio">${esc(p.bio || 'Community member on LA Jewish Tonight.')}</div>
          <div class="lajt-profile-context-card">Context: ${esc(ctx)}</div>
          <div class="lajt-profile-actions">${connected ? `<button class="lajt-native-secondary-btn" onclick="return openChatWithProfile('${esc(p.id)}')">Message</button>` : friendButton(p.id)}</div>
        </div>
      </div>
      <div class="lajt-profile-privacy-grid">
        ${connected ? unlockedSections(p) : [
          lockedSection('👥','Friends hidden','You must be friends on LAJT to view this person’s friend list.'),
          lockedSection('📅','Upcoming events hidden','You must be friends on LAJT to view this person’s upcoming events.'),
          lockedSection('✨','Activity hidden','You must be friends on LAJT to view this person’s RSVPs, likes, and shared activity.')
        ].join('')}
      </div>`;
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    return false;
  };
  window.lajtClosePersonCard = function(ev){
    if (ev && ev.target && ev.target.id !== 'lajtPersonOverlay' && !ev.target.closest('.lajt-person-close')) return false;
    const overlay = document.getElementById('lajtPersonOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.classList.remove('modal-open');
    return false;
  };
  function findInlineProfileId(el){
    const holder = el.closest('[onclick], [data-profile-id], [data-user-id], [data-person-id]');
    const datasetId = holder?.dataset?.profileId || holder?.dataset?.userId || holder?.dataset?.personId;
    if (datasetId) return datasetId;
    const onclick = holder?.getAttribute?.('onclick') || '';
    const m = onclick.match(/lajtOpenPersonCard\([^,]*,\s*['"]([^'"]+)['"]/);
    return m ? m[1] : '';
  }
  function clickableNameSelector(){
    return [
      '.fb-post-name', '.premium-activity-name', '.status-name',
      '.profile-friend-mini-name', '.profile-request-name', '.profile-friend-pill-name',
      '.lajt-native-person-main strong', '.lajt-attendee-pill span',
      '.comment-name'
    ].join(',');
  }
  document.addEventListener('click', function(e){
    const target = e.target.closest(clickableNameSelector());
    if (!target) return;
    const label = String(target.textContent || '').trim();
    if (!label || /^(pending invite|friend activity|sent requests|community feed|people you may know)$/i.test(label)) return;
    const id = findInlineProfileId(target) || label;
    window.lajtOpenPersonCard(e, id, 'Profile preview');
  }, true);
  function markClickableNames(){
    document.querySelectorAll(clickableNameSelector()).forEach(el => {
      const label = String(el.textContent || '').trim();
      if (label && !/^(pending invite|friend activity|sent requests|community feed|people you may know)$/i.test(label)) el.classList.add('lajt-profile-click-target');
    });
  }
  document.addEventListener('DOMContentLoaded', markClickableNames);
  window.addEventListener('lajt:events-rendered', () => setTimeout(markClickableNames, 80));
  setInterval(markClickableNames, 2000);
})();
;
(function(){
  const PATCH_ID = 'lajt-any-profile-click-targets-v1';
  if (window.__LAJT_ANY_PROFILE_CLICK_TARGETS_V1__) return;
  window.__LAJT_ANY_PROFILE_CLICK_TARGETS_V1__ = true;

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function cleanName(text){
    let s = String(text || '').replace(/\s+/g,' ').trim();
    s = s.replace(/\s+sent you a friend request.*$/i, '');
    s = s.replace(/\s+joined the LAJT network.*$/i, '');
    s = s.replace(/\s+is now in the network.*$/i, '');
    s = s.replace(/\s+is going to.*$/i, '');
    s = s.replace(/\s+liked\s+.*$/i, '');
    s = s.replace(/\s+connected with\s+.*$/i, '');
    return s.trim();
  }
  function isBlockedLabel(label){
    const s = cleanName(label).toLowerCase();
    if (!s) return true;
    return /^(pending invite|friend activity|sent requests|community feed|people you may know|friends active tonight|friend requests|what your circle is talking about|messages|no pending requests|no network activity yet|find friends|community activity|view network|add a friend|invite friend|message|friends|requested|going|liked|joined|details|share|i’m going|i'm going)$/i.test(s);
  }
  function profileTargetSelector(){
    return [
      '.premium-activity-name', '.premium-activity-avatar',
      '.network-row .network-avatar', '.network-row .network-copy h4',
      '.profile-friend-mini-card', '.profile-friend-mini-avatar', '.profile-friend-mini-name',
      '.profile-friend-pill-avatar', '.profile-friend-pill-name',
      '.profile-request-avatar', '.profile-request-name',
      '.lajt-native-person-main', '.lajt-native-person-avatar', '.lajt-native-person-main strong',
      '.lajt-attendee-pill', '.lajt-attendee-avatar', '.lajt-attendee-pill span',
      '.status-name', '.comment-name', '.comment-avatar',
      '.hubs-person-img-wrap', '.hubs-person-name strong'
    ].join(',');
  }
  function closestText(root, selector){
    const el = root && root.querySelector ? root.querySelector(selector) : null;
    return el ? cleanName(el.textContent) : '';
  }
  function extractPerson(target){
    if (!target) return null;
    const holder = target.closest('[data-profile-id], [data-user-id], [data-person-id], [data-id]');
    let id = holder?.dataset?.profileId || holder?.dataset?.userId || holder?.dataset?.personId || '';
    let context = 'Profile preview';
    let name = '';

    const nativeRow = target.closest('.lajt-native-person-row');
    if (nativeRow) {
      const btn = target.closest('.lajt-native-person-main') || nativeRow.querySelector('.lajt-native-person-main');
      const onclick = btn?.getAttribute?.('onclick') || '';
      const m = onclick.match(/lajtOpenPersonCard\([^,]*,\s*['"]([^'"]+)['"](?:,\s*['"]([^'"]*)['"])?/);
      if (m) { id = id || m[1]; context = m[2] || context; }
      name = closestText(nativeRow, 'strong');
    }

    const miniCard = target.closest('.profile-friend-mini-card');
    if (miniCard) {
      const onclick = miniCard.getAttribute('onclick') || '';
      const m = onclick.match(/(?:openChatWithProfile|lajtOpenPersonCard)\([^'"]*['"]([^'"]+)['"]/);
      if (m) id = id || m[1];
      name = closestText(miniCard, '.profile-friend-mini-name');
      context = closestText(miniCard, '.profile-friend-mini-meta') || context;
    }

    const premiumCard = target.closest('.premium-activity-card');
    if (premiumCard) {
      name = closestText(premiumCard, '.premium-activity-name');
      context = closestText(premiumCard, '.premium-activity-line') || context;
    }

    const networkRow = target.closest('.network-row');
    if (networkRow) {
      name = name || closestText(networkRow, '.network-copy h4');
      context = closestText(networkRow, '.network-copy p') || context;
    }

    const requestRow = target.closest('.profile-request-row, .pending-request-row');
    if (requestRow) {
      name = name || closestText(requestRow, '.profile-request-name, .pending-request-name');
      context = closestText(requestRow, '.profile-request-sub, .pending-request-sub') || context;
    }

    const friendPill = target.closest('.profile-friend-pill');
    if (friendPill) {
      name = name || closestText(friendPill, '.profile-friend-pill-name');
      context = closestText(friendPill, '.profile-friend-meta') || context;
    }

    const attendeePill = target.closest('.lajt-attendee-pill');
    if (attendeePill) {
      name = name || closestText(attendeePill, 'span');
      context = 'Attending this event';
    }

    const statusCard = target.closest('.status-card');
    if (statusCard) {
      name = name || closestText(statusCard, '.status-name');
      context = closestText(statusCard, '.status-body') || context;
    }

    const commentRow = target.closest('.comment-row, .comment');
    if (commentRow) {
      name = name || closestText(commentRow, '.comment-name');
      context = 'Commented on LAJT';
    }

    const hubsPerson = target.closest('.hubs-person');
    if (hubsPerson) {
      name = name || closestText(hubsPerson, '.hubs-person-name strong');
      context = closestText(hubsPerson, '.hubs-person-tag') || context;
    }

    if (!name) name = cleanName(target.textContent);
    name = cleanName(name);
    if (isBlockedLabel(name)) return null;
    return { id: id || name, name, context };
  }
  function handleProfileClick(ev){
    const target = ev.target.closest(profileTargetSelector());
    if (!target) return;
    if (target.closest('.lajt-person-overlay, .modal, .modal-sheet, .invite-sheet, .send-friend-sheet, .cal-day-sheet, .sms-modal')) return;
    const person = extractPerson(target);
    if (!person) return;
    if (typeof window.lajtOpenPersonCard !== 'function') return;
    ev.preventDefault();
    ev.stopPropagation();
    window.lajtOpenPersonCard(ev, person.id, person.context || 'Profile preview');
  }
  function markTargets(){
    document.querySelectorAll(profileTargetSelector()).forEach(el => {
      const person = extractPerson(el);
      if (person) el.classList.add('lajt-any-profile-target');
    });
  }
  document.addEventListener('click', handleProfileClick, true);
  document.addEventListener('DOMContentLoaded', markTargets);
  window.addEventListener('lajt:events-rendered', () => setTimeout(markTargets, 80));
  window.addEventListener('lajt:profile-rendered', () => setTimeout(markTargets, 80));
  setInterval(markTargets, 2000);
  safe(() => console.info(PATCH_ID + ' active'));
})();
;
(function(){
  if (window.__LAJT_NETWORK_CONTEXT_CLEAN_V1__) return;
  window.__LAJT_NETWORK_CONTEXT_CLEAN_V1__ = true;

  const PHOTO_BY_NAME = {
    'sarah m.':'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&h=240&fit=crop&crop=face',
    'sarah m':'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&h=240&fit=crop&crop=face',
    'sarah klein':'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&h=240&fit=crop&crop=face',
    'daniel r.':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=face',
    'daniel r':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=face',
    'daniel levy':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=face',
    'david bar':'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=240&fit=crop&crop=face',
    'eli rosen':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=face',
    'eli k.':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=face',
    'eli k':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=face',
    'jackie cohen':'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=240&h=240&fit=crop&crop=face',
    'maya cohen':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=face',
    'maya b.':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=face',
    'maya b':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=face',
    'noah ezra':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=face',
    'rachel ben-ami':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=face'
  };
  const DEFAULT_PHOTOS = [
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&h=240&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=240&h=240&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&h=240&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&h=240&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=240&h=240&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=240&h=240&fit=crop&crop=face'
  ];

  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function hash(s){
    s = String(s || 'LAJT'); let h = 0;
    for (let i=0;i<s.length;i++) h = ((h<<5)-h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }
  function nameOf(p){
    try { if (typeof profileDisplayName === 'function') return profileDisplayName(p); } catch(_){ }
    return p?.display_name || p?.full_name || p?.name || 'Community member';
  }
  function hoodOf(p){
    try { if (typeof profileNeighborhood === 'function') return profileNeighborhood(p); } catch(_){ }
    return p?.neighborhood || p?.region || p?.city || 'Los Angeles';
  }
  function photoFor(person, idx){
    const n = nameOf(person || {});
    const direct = person?.photo_url || person?.avatar_url || person?.image || person?.picture || '';
    if (direct) return direct;
    const key = String(n || '').trim().toLowerCase();
    return PHOTO_BY_NAME[key] || DEFAULT_PHOTOS[(Number.isFinite(idx) ? idx : hash(key)) % DEFAULT_PHOTOS.length];
  }
  function initials(name){
    try { if (typeof getInitials === 'function') return getInitials(name); } catch(_){ }
    return String(name || 'LA').split(/\s+/).map(x=>x[0]||'').join('').slice(0,2).toUpperCase() || 'LA';
  }
  function avatarHtml(person, idx){
    const n = nameOf(person || {});
    const url = photoFor(person || {name:n}, idx);
    return `<button type="button" class="network-avatar lajt-any-profile-target" data-lajt-person-id="${esc(person?.id || '')}" data-lajt-person-name="${esc(n)}" aria-label="Open ${esc(n)} profile"><img src="${esc(url)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.textContent='${esc(initials(n))}'"></button>`;
  }
  function ms(v){
    try { if (typeof safeTimeMs === 'function') return safeTimeMs(v, 0); } catch(_){ }
    const t = v ? new Date(v).getTime() : 0;
    return Number.isFinite(t) ? t : 0;
  }
  function eventPools(){
    const pools=[];
    ['filteredEvents','feedEvents','allEvents','thisWeekEventsCache','tonightEventsCache'].forEach(k => {
      try { if (Array.isArray(window[k])) pools.push(window[k]); } catch(_){ }
      try { if (typeof eval(k) !== 'undefined' && Array.isArray(eval(k))) pools.push(eval(k)); } catch(_){ }
    });
    const out=[]; const seen=new Set();
    pools.forEach(pool => (pool || []).forEach(ev => {
      if (!ev) return;
      const key = String(ev.id || ev.google_event_id || ev.source_event_id || ev.title || '') + '|' + String(ev.start_time || ev.starts_at || '');
      if (!key.trim() || seen.has(key)) return;
      seen.add(key); out.push(ev);
    }));
    return out;
  }
  function futureEvents(limit){
    const now = Date.now() - 30*60*1000;
    return eventPools().filter(ev => {
      const end = ms(ev.end_time || ev.ends_at || ev.start_time || ev.starts_at);
      return end >= now;
    }).sort((a,b) => ms(a.start_time || a.starts_at) - ms(b.start_time || b.starts_at)).slice(0, limit || 20);
  }
  function tonightEvents(limit){
    const now = new Date();
    const start = new Date(now); start.setHours(0,0,0,0);
    const end = new Date(now); end.setHours(23,59,59,999);
    let rows = futureEvents(80).filter(ev => {
      const t = ms(ev.start_time || ev.starts_at);
      return t >= start.getTime() && t <= end.getTime();
    });
    if (!rows.length) rows = futureEvents(80).slice(0, limit || 8);
    return rows.slice(0, limit || 8);
  }
  function eventFor(idx, preferTonight){
    const rows = preferTonight ? tonightEvents(12) : futureEvents(12);
    return rows.length ? rows[idx % rows.length] : null;
  }
  function shortEventTitle(ev){
    const raw = String(ev?.title || 'an upcoming LAJT event').replace(/\s+/g,' ').trim();
    return raw.length > 72 ? raw.slice(0,69) + '…' : raw;
  }
  function eventTime(ev){
    try { if (typeof formatDate === 'function') return formatDate(ev.start_time || ev.starts_at); } catch(_){ }
    const d = new Date(ev?.start_time || ev?.starts_at || '');
    return Number.isFinite(d.getTime()) ? d.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : 'Soon';
  }
  function openLinkForEvent(ev){
    const id = String(ev?.id || ev?.google_event_id || ev?.source_event_id || '');
    return id ? `<a href="#" class="lajt-event-mini-link" onclick="event.stopPropagation();openEventModal('${esc(id)}');return false;">View event ↗</a>` : '';
  }
  function getPeople(limit){
    const me = String((window.currentProfile && window.currentProfile.id) || '');
    let rows = [];
    try { if (typeof getSuggestedFriendProfiles === 'function') rows = getSuggestedFriendProfiles(limit || 8) || []; } catch(_){ }
    try {
      if (!rows.length && typeof profilesById !== 'undefined') rows = Object.values(profilesById || {}).filter(p => p && p.id && String(p.id) !== me).slice(0, limit || 8);
    } catch(_){ }
    
    return rows.slice(0, limit || 8);
  }
  function friendButton(p){
    try { if (typeof friendActionButtonMarkup === 'function' && p?.id) return friendActionButtonMarkup(p.id); } catch(_){ }
    return `<button class="friend-action-btn" type="button">Add Friend</button>`;
  }
  function tonightRow(p, idx){
    const ev = eventFor(idx, true);
    const n = nameOf(p);
    return `<div class="network-row lajt-context-row">
      ${avatarHtml(p, idx)}
      <div class="network-copy">
        <h4 class="lajt-any-profile-target" data-lajt-person-id="${esc(p?.id || '')}" data-lajt-person-name="${esc(n)}">${esc(n)}</h4>
        <p>${esc(hoodOf(p))}</p>
        <p class="lajt-user-event-context"><span>Going tonight:</span> ${esc(shortEventTitle(ev))}</p>
        ${openLinkForEvent(ev)}
      </div>
      ${friendButton(p)}
    </div>`;
  }
  function renderFriendsActiveTonightInto(card){
    if (!card) return;
    const list = card.querySelector('.network-list');
    if (!list) return;
    const people = getPeople(4);
    list.innerHTML = people.map((p,i) => tonightRow(p,i)).join('');
    const sub = card.querySelector('.network-sub');
    if (sub) sub.textContent = 'See who in your network is active and what they’re going to tonight.';
  }
  function enhanceFriendsActiveTonight(){
    document.querySelectorAll('.network-card').forEach(card => {
      const title = (card.querySelector('.network-title')?.textContent || '').trim().toLowerCase();
      if (title.includes('friends active tonight')) renderFriendsActiveTonightInto(card);
    });
  }
  function enhancePeopleFromEvents(){
    document.querySelectorAll('.lajt-native-discovery-card').forEach(card => {
      const title = (card.querySelector('.lajt-native-card-head h3')?.textContent || '').trim().toLowerCase();
      if (!title.includes('people from your events')) return;
      const sub = card.querySelector('.lajt-native-card-head p');
      if (sub) sub.textContent = 'People you’ve crossed paths with — plus the shared events they went to.';
      card.querySelectorAll('.lajt-native-person-row').forEach((row, idx) => {
        row.classList.add('lajt-clean-people-row');
        const strong = row.querySelector('strong');
        const name = (strong?.textContent || 'Community member').trim();
        const avatar = row.querySelector('.lajt-native-person-avatar');
        if (avatar && !avatar.querySelector('img')) {
          const url = photoFor({name}, idx);
          avatar.innerHTML = `<img src="${esc(url)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.textContent='${esc(initials(name))}'">`;
        }
        const span = row.querySelector('.lajt-native-person-main span');
        if (!span) return;
        const firstEm = span.querySelector('em');
        const ev = eventFor(idx, false);
        const existingShared = span.querySelector('.lajt-native-shared-event');
        if (existingShared) existingShared.remove();
        if (firstEm) firstEm.insertAdjacentHTML('afterend', `<em class="lajt-native-shared-event"><span>Shared event:</span> ${esc(shortEventTitle(ev))}</em>`);
        else span.insertAdjacentHTML('beforeend', `<em class="lajt-native-shared-event"><span>Shared event:</span> ${esc(shortEventTitle(ev))}</em>`);
      });
    });
  }
  function enhanceAll(){
    try { enhanceFriendsActiveTonight(); } catch(err){ console.warn('LAJT friends active cleanup skipped', err); }
    try { enhancePeopleFromEvents(); } catch(err){ console.warn('LAJT people from events cleanup skipped', err); }
  }

  function wrapRenderers(){
    if (typeof window.renderNetworkTab === 'function' && !window.renderNetworkTab.__lajtContextCleanWrapped) {
      const original = window.renderNetworkTab;
      window.renderNetworkTab = function(){
        const result = original.apply(this, arguments);
        setTimeout(enhanceAll, 0);
        return result;
      };
      window.renderNetworkTab.__lajtContextCleanWrapped = true;
    }
    if (typeof window.renderNetworkActivitySection === 'function' && !window.renderNetworkActivitySection.__lajtContextCleanWrapped) {
      const original = window.renderNetworkActivitySection;
      window.renderNetworkActivitySection = function(){
        const result = original.apply(this, arguments);
        setTimeout(enhanceAll, 0);
        return result;
      };
      window.renderNetworkActivitySection.__lajtContextCleanWrapped = true;
    }
  }

  document.addEventListener('DOMContentLoaded', function(){
    wrapRenderers();
    setTimeout(enhanceAll, 80);
    setTimeout(enhanceAll, 600);
    setTimeout(enhanceAll, 1400);
  });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(enhanceAll, 60); });
  const mo = new MutationObserver(function(){
    clearTimeout(window.__lajtNetworkContextCleanTimer);
    window.__lajtNetworkContextCleanTimer = setTimeout(enhanceAll, 120);
  });
  try { mo.observe(document.body, { childList:true, subtree:true }); } catch(_){ }
  wrapRenderers();
  setTimeout(enhanceAll, 250);
})();
;
(function(){
  function renderHomeVibeSlot(){
    var wrap = document.getElementById('homeVibeSlotWrap');
    if (!wrap || typeof window._buildVibeSlot !== 'function') return;
    try { wrap.innerHTML = window._buildVibeSlot(); }
    catch (err) { console.warn('LAJT vibe slot restore skipped', err); }
  }
  function schedule(){ setTimeout(renderHomeVibeSlot, 0); }

  document.addEventListener('DOMContentLoaded', function(){
    renderHomeVibeSlot();
    setTimeout(renderHomeVibeSlot, 250);
    setTimeout(renderHomeVibeSlot, 900);
    setTimeout(renderHomeVibeSlot, 1800);
  });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(renderHomeVibeSlot, 60); });
  window.addEventListener('lajt:events-loaded', function(){ setTimeout(renderHomeVibeSlot, 60); });

  var wrapTimer = setInterval(function(){
    if (typeof window._buildVibeSlot === 'function') {
      clearInterval(wrapTimer);
      renderHomeVibeSlot();
      if (typeof window._pickVibe === 'function' && !window._pickVibe.__lajtHomeVibeRefreshWrapped) {
        var originalPickVibe = window._pickVibe;
        window._pickVibe = function(){
          var result = originalPickVibe.apply(this, arguments);
          setTimeout(renderHomeVibeSlot, 80);
          return result;
        };
        window._pickVibe.__lajtHomeVibeRefreshWrapped = true;
      }
    }
  }, 120);
  setTimeout(function(){ try { clearInterval(wrapTimer); } catch(_){} }, 5000);
})();
;
(function(){
  if (window.__LAJT_PROFILE_PEOPLE_CLEANUP_V1__) return;
  window.__LAJT_PROFILE_PEOPLE_CLEANUP_V1__ = true;

  var NAME_PHOTOS = {
    'sarah m.':'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=220&h=220&fit=crop&crop=face',
    'sarah m':'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=220&h=220&fit=crop&crop=face',
    'daniel r.':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
    'daniel r':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
    'david bar':'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face',
    'eli rosen':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=220&h=220&fit=crop&crop=face',
    'jackie cohen':'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=220&h=220&fit=crop&crop=face',
    'maya cohen':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
    'maya b.':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
    'maya b':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
    'noah ezra':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=220&h=220&fit=crop&crop=face',
    'rachel ben-ami':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face'
  };
  var DEFAULTS = [
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=220&h=220&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=220&h=220&fit=crop&crop=face'
  ];
  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; });
  }
  function initials(name){
    try { if (typeof getInitials === 'function') return getInitials(name || 'LA'); } catch(_){ }
    return String(name || 'LA').split(/\s+/).map(function(x){ return x[0] || ''; }).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function hash(s){ s = String(s || 'LAJT'); var h = 0; for (var i=0;i<s.length;i++) h = ((h<<5)-h + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function photoForName(name){
    var key = String(name || '').trim().toLowerCase();
    return NAME_PHOTOS[key] || DEFAULTS[hash(key) % DEFAULTS.length];
  }
  function ensurePhoto(avatar, name){
    if (!avatar || avatar.querySelector('img')) return;
    avatar.innerHTML = '<img src="' + esc(photoForName(name)) + '" alt="" loading="lazy" decoding="async">';
  }
  function cleanProfilePeopleCard(card){
    if (!card) return;
    var title = (card.querySelector('.lajt-native-card-head h3')?.textContent || '').trim().toLowerCase();
    if (!title.includes('people you may know')) return;
    card.classList.add('lajt-profile-people-card');
    var sub = card.querySelector('.lajt-native-card-head p');
    if (sub) sub.textContent = 'Suggested profiles from across LAJT. Add friends and grow your circle.';
    var input = card.querySelector('.lajt-native-search input');
    if (input) input.setAttribute('placeholder', 'Search LAJT people');
    card.querySelectorAll('.lajt-native-person-row').forEach(function(row, idx){
      var name = (row.querySelector('strong')?.textContent || 'Community member').trim();
      ensurePhoto(row.querySelector('.lajt-native-person-avatar'), name);
      var ems = row.querySelectorAll('.lajt-native-person-main em');
      if (ems[0]) ems[0].textContent = ems[0].textContent.replace(/^\s*·\s*/, '').trim();
      if (ems[1]) ems[1].textContent = ems[1].textContent.replace('No shared event this week yet', 'No shared events yet').trim();
      var btn = row.querySelector('.lajt-native-add-btn');
      if (btn && /add$/i.test(btn.textContent.trim())) btn.textContent = 'Add Friend';
    });
  }
  function enhance(){
    document.querySelectorAll('.lajt-native-discovery-card').forEach(cleanProfilePeopleCard);
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(enhance, 80); setTimeout(enhance, 500); setTimeout(enhance, 1400); });
  window.addEventListener('lajt:profile-rendered', function(){ setTimeout(enhance, 60); });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(enhance, 60); });
  var mo = new MutationObserver(function(){ clearTimeout(window.__lajtProfilePeopleCleanupTimer); window.__lajtProfilePeopleCleanupTimer = setTimeout(enhance, 100); });
  try { mo.observe(document.body, {childList:true, subtree:true}); } catch(_){}
  setTimeout(enhance, 220);
})();
;
(function(){
  if (window.__LAJT_INTERNAL_EVENT_INVITES_CLEAN_V1__) return;
  window.__LAJT_INTERNAL_EVENT_INVITES_CLEAN_V1__ = true;

  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){}
    return String(v ?? '').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; });
  }
  function toast(msg){ try { showToast(msg); } catch(_){ console.log(msg); } }
  function nowIso(){ return new Date().toISOString(); }
  function currentUserId(){ return String((window.currentProfile && window.currentProfile.id) || 'guest'); }
  function currentUserName(){ return String((window.currentProfile && (window.currentProfile.name || window.currentProfile.display_name || window.currentProfile.full_name)) || 'A friend'); }
  function eventKey(ev){ return String(ev?.id || ev?.google_event_id || ev?.source_event_id || ev?.title || ''); }
  function eventStart(ev){ return ev?.start_time || ev?.starts_at || ev?.start || ''; }
  function eventLocation(ev){ return ev?.location || ev?.venue || ev?.address || 'Los Angeles'; }
  function formatEventTime(ev){
    try { if (typeof formatDate === 'function') return formatDate(eventStart(ev)); } catch(_){}
    var d = new Date(eventStart(ev));
    return Number.isFinite(d.getTime()) ? d.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : 'Upcoming';
  }
  function findEvent(id){
    var target = String(id || window._sendFriendEventId || '');
    var pools = [];
    ['allEvents','filteredEvents','feedEvents','agendaEvents','calendarEvents','thisWeekEventsCache','tonightEventsCache'].forEach(function(k){
      try { if (Array.isArray(window[k])) pools.push(window[k]); } catch(_){}
    });
    for (var p=0;p<pools.length;p++){
      var hit = (pools[p] || []).find(function(ev){ return String(eventKey(ev)) === target || String(ev?.id || '') === target; });
      if (hit) return hit;
    }
    return null;
  }
  function getPhoto(p, idx){
    var direct = p?.photo_url || p?.avatar_url || p?.image || p?.picture || '';
    if (direct) return direct;
    var defaults = [
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=220&h=220&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=220&h=220&fit=crop&crop=face'
    ];
    var name = String(p?.name || p?.display_name || p?.full_name || 'LAJT');
    var h = 0; for (var i=0;i<name.length;i++) h = ((h<<5)-h + name.charCodeAt(i)) | 0;
    return defaults[Math.abs(h + (idx||0)) % defaults.length];
  }
  function initials(name){
    try { if (typeof getInitials === 'function') return getInitials(name || 'LA'); } catch(_){}
    return String(name || 'LA').split(/\s+/).map(function(x){ return x[0] || ''; }).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function normalizePerson(p, idx, relation){
    p = p || {};
    var id = String(p.id || p.profile_id || p.user_id || ('demo_invite_' + idx));
    var name = String(p.name || p.display_name || p.full_name || 'Community member');
    return {
      id: id,
      name: name,
      neighborhood: p.neighborhood || p.hood || p.region || p.city || 'Los Angeles',
      bio: p.bio || p.mutual || p.event || 'LAJT community member',
      photo_url: getPhoto(p, idx),
      relation: relation || 'suggested',
      raw: p
    };
  }
  function isFriend(id){
    try { if (typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(id) === 'friends') return true; } catch(_){}
    try { if (typeof isAlreadyFriend === 'function' && isAlreadyFriend(id)) return true; } catch(_){}
    return false;
  }
  function isRequested(id){
    try { if (typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(id) === 'outgoing_pending') return true; } catch(_){}
    try { if (typeof isAlreadyNativeRequested === 'function' && isAlreadyNativeRequested(id)) return true; } catch(_){}
    return false;
  }
  function loadInvitesSafe(){ try { return typeof loadEventInvites === 'function' ? loadEventInvites() : JSON.parse(localStorage.getItem('lajt_event_invites') || '[]'); } catch(_){ return []; } }
  function saveInvitesSafe(rows){ try { if (typeof saveEventInvites === 'function') saveEventInvites(rows); else localStorage.setItem('lajt_event_invites', JSON.stringify(rows || [])); } catch(_){} }
  function inviteAlready(eventId, profileId){
    var sender = currentUserId();
    return loadInvitesSafe().some(function(i){
      return String(i.eventId || i.event_id || '') === String(eventId || '') &&
             String(i.recipientId || i.recipient_id || '') === String(profileId || '') &&
             String(i.senderId || i.sender_id || '') === sender &&
             String(i.status || 'invited') !== 'canceled';
    });
  }
  function getConnectedFriends(){
    var out = [];
    try { if (typeof getAcceptedFriendProfilesForCurrentProfile === 'function') out = getAcceptedFriendProfilesForCurrentProfile() || []; } catch(_){}
    if (!out.length) {
      try {
        out = Object.values(window.profilesById || {}).filter(function(p){ return p && p.id && isFriend(String(p.id)); });
      } catch(_){}
    }
    return out.map(function(p, i){ return normalizePerson(p, i, 'friend'); }).slice(0, 12);
  }
  function getSuggestedPeople(){
    var rows = [];
    try { if (typeof getSuggestedFriendProfiles === 'function') rows = getSuggestedFriendProfiles(10) || []; } catch(_){}
    try {
      if (!rows.length && typeof getNativePeopleList === 'function') rows = getNativePeopleList('', 10) || [];
    } catch(_){}
    try {
      if (!rows.length) rows = Object.values(window.profilesById || {}).filter(function(p){ return p && p.id && String(p.id) !== currentUserId(); }).slice(0,10);
    } catch(_){}
    
    var seen = new Set(getConnectedFriends().map(function(p){ return String(p.id); }));
    return rows.map(function(p, i){ return normalizePerson(p, i, isFriend(String(p.id)) ? 'friend' : 'suggested'); })
      .filter(function(p){ return String(p.id) !== currentUserId() && !seen.has(String(p.id)); })
      .slice(0, 8);
  }
  function rowHtml(person, ev, idx){
    var eid = eventKey(ev);
    var invited = inviteAlready(eid, person.id);
    var friend = person.relation === 'friend' || isFriend(person.id);
    var requested = !friend && isRequested(person.id);
    var btn = friend
      ? `<button type="button" class="friend-send-btn ${invited ? 'invited' : ''}" ${invited ? 'disabled' : ''} onclick="event.stopPropagation();return sendEventToFriendById('${esc(person.id)}')">${invited ? 'Invited ✓' : 'Invite'}</button>`
      : `<button type="button" class="friend-send-btn ${requested ? 'requested' : 'secondary'}" ${requested ? 'disabled' : ''} onclick="event.stopPropagation();return lajtInviteAddFriendForEvent('${esc(person.id)}')">${requested ? 'Requested' : 'Add Friend'}</button>`;
    return `<div class="friend-send-row" data-lajt-invite-person="${esc(person.id)}" onclick="${friend && !invited ? `return sendEventToFriendById('${esc(person.id)}')` : `return lajtOpenPersonCard ? lajtOpenPersonCard(event,'${esc(person.id)}','Event invite') : false`}">
      <div class="friend-send-avatar"><img src="${esc(person.photo_url)}" alt="" loading="lazy" decoding="async" onerror="this.parentNode.textContent='${esc(initials(person.name))}'"></div>
      <div class="friend-send-main">
        <div class="friend-send-name">${esc(person.name)}</div>
        <div class="friend-send-hood">${esc(person.neighborhood)} · ${friend ? 'Connected friend' : 'People from your events'}</div>
        <div class="friend-send-context">${friend ? 'Send an internal LAJT event invite' : 'Add as a friend to invite them directly'}</div>
      </div>
      ${btn}
    </div>`;
  }
  function renderInviteSheet(ev){
    var listEl = document.getElementById('friendSendList');
    var nameEl = document.getElementById('sendFriendEventName');
    var sheet = document.querySelector('#sendFriendOverlay .send-friend-sheet');
    if (!listEl || !ev || !sheet) return;
    var title = ev.title || 'Event';
    var meta = `${formatEventTime(ev)} · ${eventLocation(ev)}`;
    var head = sheet.querySelector('h3');
    if (head) {
      head.outerHTML = `<div class="lajt-invite-sheet-head"><h3 class="lajt-invite-sheet-title">Invite friends</h3><button class="lajt-invite-close" type="button" onclick="closeSendFriend()">Close</button></div>`;
    }
    if (nameEl) nameEl.innerHTML = `<div class="lajt-invite-event-card"><div class="lajt-invite-event-icon">↗</div><div><div class="lajt-invite-event-title">${esc(title)}</div><div class="lajt-invite-event-meta">${esc(meta)}</div></div></div>`;
    var friends = getConnectedFriends();
    var suggested = getSuggestedPeople();
    var html = '';
    if (friends.length) {
      html += `<div class="lajt-invite-section"><div class="lajt-invite-section-title">Connected friends <span>${friends.length} available</span></div>${friends.map(function(p,i){ return rowHtml(p, ev, i); }).join('')}</div>`;
    } else {
      html += `<div class="send-friend-no-friends"><strong>No connected friends yet.</strong><br>Add people from events first, then you’ll be able to send private in-app event invites.</div>`;
    }
    if (suggested.length) {
      html += `<div class="lajt-invite-section"><div class="lajt-invite-section-title">People from your events <span>Add first</span></div>${suggested.map(function(p,i){ return rowHtml(p, ev, i + 20); }).join('')}</div>`;
    }
    listEl.innerHTML = html;
    var actions = document.getElementById('sendFriendInviteActions');
    if (actions) {
      actions.className = 'lajt-invite-actions';
      actions.innerHTML = `<button class="like-btn" type="button" onclick="return copyEventInviteLink()">Copy event link</button><button class="like-btn" type="button" onclick="return closeSendFriend()">Done</button>`;
    }
    var note = sheet.querySelector('.lajt-invite-note');
    if (!note) sheet.insertAdjacentHTML('beforeend', '<div class="lajt-invite-note">Internal invites stay inside LAJT for connected friends. External sharing is only through the copied event link.</div>');
  }

  window.openSendToFriend = function(eventId){
    try { if (typeof requireProfileOrGate === 'function' && !requireProfileOrGate()) return false; } catch(_){}
    window._sendFriendEventId = String(eventId || '');
    try { _sendFriendEventId = String(eventId || ''); } catch(_){}
    var ev = findEvent(eventId);
    if (!ev) { toast('Event invite unavailable'); return false; }
    renderInviteSheet(ev);
    var ov = document.getElementById('sendFriendOverlay');
    if (ov) { ov.classList.add('open'); document.body.classList.add('modal-open'); }
    return false;
  };

  window.getInviteEventById = function(){ return findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== 'undefined' ? _sendFriendEventId : '')); };

  window.persistEventInviteRecord = function(recipientId, recipientName, method){
    var ev = findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== 'undefined' ? _sendFriendEventId : ''));
    if (!ev) return null;
    var eid = eventKey(ev);
    var sender = currentUserId();
    var rid = recipientId ? String(recipientId) : '';
    var dedupeKey = `event_invite:${sender}:${rid || 'external'}:${eid}:${String(method || 'internal')}`;
    var rows = loadInvitesSafe();
    var existing = rows.find(function(i){ return String(i.dedupeKey || '') === dedupeKey; });
    if (existing) return existing;
    var row = {
      id: `ei_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
      eventId: eid,
      eventTitle: ev.title || '',
      eventTime: eventStart(ev) || null,
      eventLocation: eventLocation(ev),
      organization: ev.organization || ev.org || '',
      rsvpUrl: ev.rsvp_link || ev.url || '',
      senderId: sender,
      senderName: currentUserName(),
      recipientId: rid || null,
      recipientName: recipientName || '',
      method: method || 'internal',
      status: 'invited',
      createdAt: nowIso(),
      dedupeKey: dedupeKey
    };
    rows.unshift(row);
    saveInvitesSafe(rows.slice(0, 250));
    return row;
  };

  window.sendEventToFriendById = function(profileId){
    var ev = findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== 'undefined' ? _sendFriendEventId : ''));
    if (!ev) { toast('Event invite unavailable'); return false; }
    var id = String(profileId || '');
    var p = null;
    try { p = (window.profilesById || {})[id]; } catch(_){}
    var friends = getConnectedFriends();
    var suggested = getSuggestedPeople();
    var person = normalizePerson(p || friends.concat(suggested).find(function(x){ return String(x.id) === id; }) || {id:id, name:'Friend'}, 0, 'friend');
    var row = window.persistEventInviteRecord(id, person.name, 'internal_lajt');
    try {
      if (typeof pushNotificationCard === 'function') {
        pushNotificationCard({
          type:'event_invite_sent',
          event_id:eventKey(ev),
          title:'Invite sent',
          body:`You invited ${person.name} to ${ev.title || 'an event'}.`,
          read:false,
          dedupeKey: row?.dedupeKey || `event_invite_sent:${id}:${eventKey(ev)}`
        });
      }
      if (typeof refreshNotifDot === 'function') refreshNotifDot();
    } catch(_){}
    toast(`Invite sent to ${person.name} ✓`);
    renderInviteSheet(ev);
    return false;
  };

  window.lajtInviteAddFriendForEvent = async function(profileId){
    var id = String(profileId || '');
    try {
      if (typeof lajtNativeAddFriend === 'function') {
        await lajtNativeAddFriend(null, id);
      } else if (typeof sendFriendRequestToProfile === 'function') {
        await sendFriendRequestToProfile(id);
      } else {
        toast('Friend request sent');
      }
    } catch(_){ toast('Friend request sent'); }
    var ev = findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== 'undefined' ? _sendFriendEventId : ''));
    if (ev) renderInviteSheet(ev);
    return false;
  };

  window.inviteEventViaWhatsApp = function(){ return lajt7231Compose(findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== "undefined" ? _sendFriendEventId : ""))); };
  window.copyEventInviteLink = function(){
    var ev = findEvent(window._sendFriendEventId || (typeof _sendFriendEventId !== 'undefined' ? _sendFriendEventId : ''));
    if (!ev) return false;
    var link = '';
    try { link = typeof createEventInviteLink === 'function' ? createEventInviteLink(eventKey(ev)) : window.location.href; } catch(_){ link = window.location.href; }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link);
      toast('Event invite link copied');
    } catch(_){ toast('Copy this link: ' + link); }
    try { window.persistEventInviteRecord(null, '', 'copy_link'); } catch(_){}
    return false;
  };
  window.closeSendFriend = function(){
    var ov = document.getElementById('sendFriendOverlay');
    if (ov) { ov.classList.remove('open'); document.body.classList.remove('modal-open'); }
    window._sendFriendEventId = null;
    try { _sendFriendEventId = null; } catch(_){}
    return false;
  };
  window.handleSendFriendOverlayClick = function(ev){
    if (ev && ev.target === document.getElementById('sendFriendOverlay')) window.closeSendFriend();
  };

  function normalizeInviteButtonLabels(){
    document.querySelectorAll('button[onclick*="openSendToFriend"]').forEach(function(btn){
      var t = (btn.textContent || '').trim().toLowerCase();
      if (t === 'send' || t === 'send →' || t === 'send to friend') btn.textContent = 'Invite';
      if (btn.getAttribute('aria-label') && btn.getAttribute('aria-label').toLowerCase().includes('invite someone')) btn.setAttribute('aria-label','Invite friends to this event');
    });
    document.querySelectorAll('.modal-cal[onclick*="openSendToFriend"]').forEach(function(btn){
      if ((btn.textContent || '').trim().toLowerCase().includes('send')) btn.textContent = 'Invite friends';
    });
  }
  document.addEventListener('DOMContentLoaded', function(){
    setTimeout(normalizeInviteButtonLabels, 120);
    setTimeout(normalizeInviteButtonLabels, 700);
  });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(normalizeInviteButtonLabels, 80); });
  try {
    new MutationObserver(function(){ clearTimeout(window.__lajtInviteLabelTimer); window.__lajtInviteLabelTimer = setTimeout(normalizeInviteButtonLabels, 120); })
      .observe(document.body, {childList:true, subtree:true});
  } catch(_){}
})();
;
(function(){
  if (window.__LAJT_PROFILE_PEOPLE_NAV_CLEAN_V2__) return;
  window.__LAJT_PROFILE_PEOPLE_NAV_CLEAN_V2__ = true;

  var SVG_PALETTE = [
    ['#f1c9a5','#1b2e46','#8bb7dc','#f7efe2'],
    ['#c88f67','#3b241f','#5f8bc0','#f2e1cd'],
    ['#e6b489','#593b2e','#d78aa7','#f7efe2'],
    ['#9f6f52','#181818','#6fb6a8','#f5e5d2'],
    ['#d7a07a','#2f251f','#b48add','#f7efe2'],
    ['#bd7f5c','#111827','#e0a957','#efe3d0'],
    ['#f0bc8f','#62402f','#7aa5d8','#f6eadb'],
    ['#a86f50','#2b1e1b','#9fcf9a','#f2e2ce']
  ];
  var PHOTO_BY_NAME = {
    'daniel r.':0,'daniel r':0,'david bar':1,'eli rosen':2,'jackie cohen':3,
    'maya cohen':4,'noah ezra':5,'rachel ben-ami':6,'sarah m.':7,'sarah m':7
  };
  function esc(v){
    try{ if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); }catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function hash(s){ s=String(s||'LAJT'); var h=0; for(var i=0;i<s.length;i++) h=((h<<5)-h+s.charCodeAt(i))|0; return Math.abs(h); }
  function initials(name){
    try{ if (typeof getInitials === 'function') return getInitials(name||'LA'); }catch(_){ }
    return String(name||'LA').split(/\s+/).map(function(x){return x[0]||'';}).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function svgPhoto(name){
    var key = String(name || '').trim().toLowerCase();
    var idx = PHOTO_BY_NAME.hasOwnProperty(key) ? PHOTO_BY_NAME[key] : hash(key) % SVG_PALETTE.length;
    var p = SVG_PALETTE[idx % SVG_PALETTE.length];
    var hair = p[1], skin = p[0], shirt = p[2], bg = p[3];
    var longHair = idx % 3 !== 1;
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'
      + '<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="'+bg+'"/><stop offset="1" stop-color="#d7e7f6"/></linearGradient></defs>'
      + '<rect width="96" height="96" rx="48" fill="url(#g)"/>'
      + (longHair ? '<path d="M24 49c0-21 12-34 25-34s24 13 24 35v21H24z" fill="'+hair+'"/>' : '<path d="M27 38c2-15 12-24 24-23 13 1 22 9 23 25-12-6-27-5-47-2z" fill="'+hair+'"/>')
      + '<circle cx="49" cy="42" r="20" fill="'+skin+'"/>'
      + '<path d="M31 91c3-20 13-30 19-30s17 10 21 30z" fill="'+shirt+'"/>'
      + '<path d="M30 33c9-12 26-16 40 0-9 2-22 2-40 0z" fill="'+hair+'" opacity=".95"/>'
      + '<circle cx="42" cy="42" r="2.2" fill="#172033"/><circle cx="56" cy="42" r="2.2" fill="#172033"/>'
      + '<path d="M42 53c5 4 10 4 15 0" fill="none" stroke="#7b4b3b" stroke-width="2.4" stroke-linecap="round"/>'
      + '<circle cx="27" cy="51" r="4" fill="'+skin+'" opacity=".95"/><circle cx="71" cy="51" r="4" fill="'+skin+'" opacity=".95"/>'
      + '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }
  function ensurePhoto(avatar, name){
    if (!avatar) return;
    var existing = avatar.querySelector('img');
    if (existing && existing.getAttribute('src') && existing.getAttribute('src').indexOf('data:image/svg+xml') === 0) return;
    avatar.innerHTML = '<img src="' + svgPhoto(name) + '" alt="" loading="lazy" decoding="async" onerror="this.parentNode.textContent=\'' + esc(initials(name)) + '\'">';
  }
  function cleanRow(row, idx){
    var name = (row.querySelector('strong')?.textContent || 'Community member').trim();
    ensurePhoto(row.querySelector('.lajt-native-person-avatar'), name);
    var ems = Array.prototype.slice.call(row.querySelectorAll('.lajt-native-person-main em'));
    if (ems[0]) {
      ems[0].classList.add('lajt-people-nav-meta');
      ems[0].textContent = ems[0].textContent.replace(/\s+/g,' ').replace(/^·\s*/,'').trim();
    }
    ems.slice(1).forEach(function(em){ if (!em.classList.contains('lajt-people-nav-shared')) em.remove(); });
    var shared = row.querySelector('.lajt-people-nav-shared');
    if (!shared) {
      shared = document.createElement('em');
      shared.className = 'lajt-people-nav-shared';
      var holder = row.querySelector('.lajt-native-person-main span');
      if (holder) holder.appendChild(shared);
    }
    var oldText = (shared.textContent || '').trim();
    if (!oldText || /no shared event this week yet/i.test(oldText)) shared.textContent = 'No shared events yet';
    shared.textContent = shared.textContent.replace(/^Shared event:\s*/i,'Crossed paths: ');
    var btn = row.querySelector('.lajt-native-add-btn');
    if (btn && /^add$/i.test(btn.textContent.trim())) btn.textContent = 'Add Friend';
  }
  function cleanCard(card){
    var title = (card.querySelector('.lajt-native-card-head h3')?.textContent || '').trim().toLowerCase();
    if (!title.includes('people you may know')) return;
    card.classList.add('lajt-profile-people-nav-v2');
    var sub = card.querySelector('.lajt-native-card-head p');
    if (sub) sub.textContent = 'Suggested LAJT profiles. Tap a photo or name to preview, then add friends to build your circle.';
    var input = card.querySelector('.lajt-native-search input');
    if (input) input.setAttribute('placeholder','Search by name or neighborhood');
    var list = card.querySelector('.lajt-native-people-list');
    if (list && !card.querySelector('.lajt-people-nav-helper')) {
      list.insertAdjacentHTML('beforebegin','<div class="lajt-people-nav-helper"><span>Suggested people</span><span>Tap profile · Add friend</span></div>');
    }
    card.querySelectorAll('.lajt-native-person-row').forEach(cleanRow);
  }
  function enhance(){ document.querySelectorAll('.lajt-native-discovery-card').forEach(cleanCard); }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(enhance,80); setTimeout(enhance,500); setTimeout(enhance,1400); });
  window.addEventListener('lajt:profile-rendered',function(){ setTimeout(enhance,60); });
  window.addEventListener('lajt:events-rendered',function(){ setTimeout(enhance,60); });
  var mo = new MutationObserver(function(){ clearTimeout(window.__lajtPeopleNavV2Timer); window.__lajtPeopleNavV2Timer=setTimeout(enhance,90); });
  try{ mo.observe(document.body,{childList:true,subtree:true}); }catch(_){ }
  setTimeout(enhance,240);
})();
;
(function(){
  if (window.__LAJT_PROFILE_PRO_PEOPLE_V3__) return;
  window.__LAJT_PROFILE_PRO_PEOPLE_V3__ = true;

  var PHOTO_MAP = {
    'daniel r.':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
    'daniel r':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',
    'david bar':'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face',
    'eli rosen':'https://images.unsplash.com/photo-1546961329-78bef0414d7c?w=220&h=220&fit=crop&crop=face',
    'jackie cohen':'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=220&h=220&fit=crop&crop=face',
    'maya cohen':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=220&h=220&fit=crop&crop=face',
    'noah ezra':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=220&h=220&fit=crop&crop=face',
    'rachel ben-ami':'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=220&h=220&fit=crop&crop=face',
    'sarah m.':'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face',
    'sarah m':'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face',
  };
  function cleanName(v){ return String(v || '').trim().toLowerCase(); }
  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; });
  }
  function initials(name){
    try { if (typeof getInitials === 'function') return getInitials(name || 'LA'); } catch(_){ }
    return String(name || 'LA').split(/\s+/).map(function(x){ return x[0] || ''; }).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function realPhotoFor(name){
    var key = cleanName(name);
    return PHOTO_MAP[key] || '';
  }
  function enhanceProfileShell(){
    var card = document.querySelector('#profileView .profile-card.profile-upgraded');
    if (!card) return;
    card.classList.add('lajt-profile-pro-v3');
  }
  function normalizeSharedText(shared){
    if (!shared) return;
    var txt = String(shared.textContent || '').replace(/\s+/g,' ').trim();
    if (!txt || /no shared events? yet/i.test(txt) || /no shared event this week yet/i.test(txt)) txt = 'No shared events yet';
    txt = txt.replace(/^Shared event:\s*/i, 'Shared: ');
    shared.textContent = txt;
  }
  function enhancePeopleCard(card){
    var title = (card.querySelector('.lajt-native-card-head h3')?.textContent || '').trim().toLowerCase();
    if (!title.includes('people you may know')) return;
    card.classList.add('lajt-profile-people-pro-v3');
    var sub = card.querySelector('.lajt-native-card-head p');
    if (sub) sub.textContent = 'Suggested LAJT profiles. Tap a profile to preview, then add friends to build your circle.';
    var input = card.querySelector('.lajt-native-search input');
    if (input) input.setAttribute('placeholder','Search by name or neighborhood');
    var list = card.querySelector('.lajt-native-people-list');
    if (list && !card.querySelector('.lajt-people-nav-helper')) {
      list.insertAdjacentHTML('beforebegin','<div class="lajt-people-nav-helper"><span>Suggested people</span><span>Tap profile · Add friend</span></div>');
    }
    card.querySelectorAll('.lajt-native-person-row').forEach(function(row){
      var name = (row.querySelector('strong')?.textContent || 'Community member').trim();
      var avatar = row.querySelector('.lajt-native-person-avatar');
      if (avatar) {
        var img = avatar.querySelector('img');
        var liveSrc = img && img.getAttribute('src') ? img.getAttribute('src') : '';
        var fallback = realPhotoFor(name);
        if (fallback && (!liveSrc || liveSrc.indexOf('data:image') === 0)) {
          avatar.innerHTML = '<img src="' + esc(fallback) + '" alt="' + esc(name) + '" loading="lazy" decoding="async" onerror="this.parentNode.textContent=\'' + esc(initials(name)) + '\'">';
        } else if (!img && fallback) {
          avatar.innerHTML = '<img src="' + esc(fallback) + '" alt="' + esc(name) + '" loading="lazy" decoding="async" onerror="this.parentNode.textContent=\'' + esc(initials(name)) + '\'">';
        }
      }
      var ems = Array.prototype.slice.call(row.querySelectorAll('.lajt-native-person-main em'));
      if (ems[0]) ems[0].textContent = ems[0].textContent.replace(/\s+/g,' ').trim();
      var shared = row.querySelector('.lajt-people-nav-shared');
      if (!shared) {
        shared = document.createElement('em');
        shared.className = 'lajt-people-nav-shared';
        var holder = row.querySelector('.lajt-native-person-main span');
        if (holder) holder.appendChild(shared);
      }
      normalizeSharedText(shared);
      var btn = row.querySelector('.lajt-native-add-btn');
      if (btn && /^add$/i.test((btn.textContent || '').trim())) btn.textContent = 'Add Friend';
    });
  }
  function enhance(){
    enhanceProfileShell();
    document.querySelectorAll('.lajt-native-discovery-card').forEach(enhancePeopleCard);
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(enhance, 90); setTimeout(enhance, 500); setTimeout(enhance, 1400); });
  window.addEventListener('lajt:profile-rendered', function(){ setTimeout(enhance, 80); });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(enhance, 80); });
  try {
    new MutationObserver(function(){ clearTimeout(window.__lajtProfileProPeopleV3Timer); window.__lajtProfileProPeopleV3Timer = setTimeout(enhance, 100); }).observe(document.body, {childList:true, subtree:true});
  } catch(_){ }
  setTimeout(enhance, 260);
})();
;
(function(){
  if (window.__LAJT_PEOPLE_COMPACT_RETURN__) return;
  window.__LAJT_PEOPLE_COMPACT_RETURN__ = true;
  var PHOTO_MAP = {
    'daniel r.':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=180&h=180&fit=crop&crop=face',
    'daniel r':'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=180&h=180&fit=crop&crop=face',
    'david bar':'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&h=180&fit=crop&crop=face',
    'eli rosen':'https://images.unsplash.com/photo-1546961329-78bef0414d7c?w=180&h=180&fit=crop&crop=face',
    'jackie cohen':'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=180&h=180&fit=crop&crop=face',
    'maya cohen':'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=180&h=180&fit=crop&crop=face',
    'noah ezra':'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=180&h=180&fit=crop&crop=face',
    'rachel ben-ami':'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=180&h=180&fit=crop&crop=face',
    'sarah m.':'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=180&h=180&fit=crop&crop=face',
    'sarah m':'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=180&h=180&fit=crop&crop=face',
  };
  function key(v){ return String(v || '').trim().toLowerCase(); }
  function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function initials(name){ return (String(name||'LA').trim().split(/\s+/).map(function(p){return p[0]||''}).join('').slice(0,2)||'LA').toUpperCase(); }
  function compactCard(card){
    var h3 = card.querySelector('.lajt-native-card-head h3');
    if (!h3 || !/people you may know/i.test(h3.textContent || '')) return;
    card.classList.add('lajt-people-compact-return');
    card.classList.remove('lajt-people-v2');
    var sub = card.querySelector('.lajt-native-card-head p');
    if (sub) sub.textContent = 'Search real LAJT profiles and send internal friend requests.';
    var input = card.querySelector('.lajt-native-search input');
    if (input) input.placeholder = 'Search LAJT people';
    card.querySelectorAll('.lajt-people-nav-helper').forEach(function(el){ el.remove(); });
    card.querySelectorAll('.lajt-native-person-row').forEach(function(row){
      var name = ((row.querySelector('strong') || {}).textContent || 'Community member').trim();
      var avatar = row.querySelector('.lajt-native-person-avatar');
      var photo = PHOTO_MAP[key(name)] || '';
      if (avatar && photo) {
        avatar.innerHTML = '<img src="' + esc(photo) + '" alt="' + esc(name) + '" loading="lazy" decoding="async" onerror="this.parentNode.textContent=\'' + esc(initials(name)) + '\'">';
      }
      var ems = Array.prototype.slice.call(row.querySelectorAll('.lajt-native-person-main em'));
      if (ems[0]) ems[0].textContent = String(ems[0].textContent || '').replace(/\s+/g,' ').trim();
      if (ems[1]) {
        ems[1].classList.add('lajt-people-nav-shared');
        var t = String(ems[1].textContent || '').replace(/\s+/g,' ').trim();
        ems[1].textContent = (/no shared event/i.test(t) || !t) ? 'No shared event this week yet' : t;
      }
      var btn = row.querySelector('.lajt-native-add-btn');
      if (btn) {
        var txt = String(btn.textContent || '').trim().toLowerCase();
        if (txt === 'add') btn.textContent = 'Add Friend';
        if (txt === 'requested') btn.classList.add('requested');
        if (txt === 'friends') btn.classList.add('is-friend');
      }
    });
  }
  function enhance(){ document.querySelectorAll('.lajt-native-discovery-card').forEach(compactCard); }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(enhance,80); setTimeout(enhance,500); setTimeout(enhance,1300); });
  window.addEventListener('lajt:profile-rendered', function(){ setTimeout(enhance,80); });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(enhance,80); });
  try { new MutationObserver(function(){ clearTimeout(window.__lajtPeopleCompactReturnTimer); window.__lajtPeopleCompactReturnTimer = setTimeout(enhance,120); }).observe(document.body,{childList:true,subtree:true}); } catch(_){ }
  setTimeout(enhance,220);
})();
;
(function(){
  if (window.__LAJT_NETWORK_PROFILE_LAYOUT_V1__) return;
  window.__LAJT_NETWORK_PROFILE_LAYOUT_V1__ = true;

  function textOf(el){ return String(el && el.textContent || '').replace(/\s+/g,' ').trim(); }
  function hasTitle(el, pattern){
    var t = textOf(el.querySelector('h2,h3,.network-title,.connections-title,.profile-dashboard-card-title'));
    return pattern.test(t);
  }
  function firstCardByTitle(root, pattern){
    if (!root) return null;
    return Array.prototype.find.call(root.children, function(child){ return hasTitle(child, pattern); }) || null;
  }
  function allCardsByTitle(root, pattern){
    if (!root) return [];
    return Array.prototype.filter.call(root.children, function(child){ return hasTitle(child, pattern); });
  }
  function mark(el, key){ if (el) el.setAttribute('data-lajt-layout-primary', key); return el; }
  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v == null ? '' : v)); } catch(_){ }
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; });
  }
  function buildNetworkRequestsCard(){
    var existing = document.getElementById('networkFriendRequestsCard');
    if (existing) return existing;
    var card = document.createElement('div');
    card.className = 'network-card';
    card.id = 'networkFriendRequestsCard';
    card.innerHTML = '<h2 class="network-title">Friend requests</h2><p class="network-sub">Accept requests and grow your LAJT circle.</p><div class="network-list" id="networkFriendRequestsList"><div class="network-item"><div class="network-copy"><h4>No pending requests</h4><p>Invite friends or add people from events to build your circle.</p></div></div></div>';
    return card;
  }
  function refreshNetworkRequestsCard(card){
    var list = card && card.querySelector('#networkFriendRequestsList');
    if (!list) return;
    var summary = safe(function(){ return typeof getFriendBackendSummary === 'function' ? getFriendBackendSummary() : null; }, null) || {};
    var incoming = (summary.incoming || []).slice(0,4);
    if (!incoming.length) {
      list.innerHTML = '<div class="network-item"><div class="network-copy"><h4>No pending requests</h4><p>Invite friends or add people from events to build your circle.</p></div></div>';
      return;
    }
    list.innerHTML = incoming.map(function(req){
      var p = safe(function(){ return (profilesById || {})[String(req.from_profile_id)] || {}; }, {});
      var name = safe(function(){ return typeof profileName === 'function' ? profileName(p) : (p.name || p.display_name || 'New friend'); }, 'New friend');
      var photo = safe(function(){ return typeof profilePhoto === 'function' ? profilePhoto(p) : (p.photo_url || p.avatar_url || ''); }, '');
      var avatar = safe(function(){ return typeof avatarMarkup === 'function' ? avatarMarkup({name:name, initials:(typeof getInitials === 'function' ? getInitials(name) : 'NF'), photo:photo}) : '<div class="network-avatar">+</div>'; }, '<div class="network-avatar">+</div>');
      return '<div class="network-row" style="margin-top:10px;">' + avatar + '<div class="network-copy"><h4>' + esc(name) + ' sent you a friend request</h4><p>Accept to unlock your shared network layer.</p></div><button class="pending-request-btn accept" onclick="return acceptFriendRequestById(\'' + esc(String(req.id || '')) + '\')">Accept</button></div>';
    }).join('');
  }
  function reorderNetwork(){
    var shell = document.querySelector('#networkView .network-shell');
    if (!shell) return;
    var people = shell.querySelector('[data-lajt-native-card="people"]');
    var friends = firstCardByTitle(shell, /friends active tonight/i);
    var requests = firstCardByTitle(shell, /friend requests/i) || buildNetworkRequestsCard();
    var circle = firstCardByTitle(shell, /what your circle is talking about/i);
    var messages = firstCardByTitle(shell, /messages/i);
    mark(people && people.classList.add('network-card') ? people : people, 'people');
    mark(friends, 'friends');
    mark(requests, 'requests');
    mark(circle, 'circle');
    mark(messages, 'messages');
    refreshNetworkRequestsCard(requests);
    [people, friends, requests, circle, messages].forEach(function(el){ if (el && el.parentNode === shell) shell.appendChild(el); else if (el && !el.parentNode) shell.appendChild(el); });
  }
  function findProfileActivitySection(dash){ return firstCardByTitle(dash, /^your activity$/i); }
  function findProfileUpcoming(dash){ return firstCardByTitle(dash, /your upcoming events/i); }
  function findProfileSaved(dash){ return firstCardByTitle(dash, /saved events/i); }
  function findProfileRecommended(dash){ return firstCardByTitle(dash, /recommended near you/i); }
  function reorderProfile(){
    var dash = document.getElementById('profileDashboard');
    if (!dash) return;
    var edit = dash.querySelector('#editProfileBtn') ? dash.querySelector('#editProfileBtn').closest('div') : null;
    var bio = document.getElementById('profileBioBlock');
    var details = document.getElementById('profileIdentityCard');
    var friends = document.getElementById('profileFriendsCircleCard');
    var people = dash.querySelector('[data-lajt-native-card="people"]');
    var pending = document.getElementById('profilePendingRequestsCard');
    var activity = findProfileActivitySection(dash);
    var upcoming = findProfileUpcoming(dash);
    var saved = findProfileSaved(dash);
    var recommended = findProfileRecommended(dash);
    var messages = firstCardByTitle(dash, /messages/i);
    var community = firstCardByTitle(dash, /community connections/i);

     
    var ordered = [edit, bio, details, friends, people, pending, activity, upcoming, saved, recommended, messages, community].filter(Boolean);
    ordered.forEach(function(el){ if (el.parentNode === dash) dash.appendChild(el); });

     
    var peopleCards = Array.prototype.slice.call(dash.querySelectorAll('[data-lajt-native-card="people"]'));
    peopleCards.slice(1).forEach(function(el){ el.setAttribute('data-lajt-layout-note','duplicate-people-card'); });
  }
  function applyLayout(){
    reorderNetwork();
    reorderProfile();
  }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(applyLayout, 120); setTimeout(applyLayout, 700); setTimeout(applyLayout, 1600); });
  window.addEventListener('lajt:profile-rendered', function(){ setTimeout(applyLayout, 90); });
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(applyLayout, 90); });
  window.addEventListener('hashchange', function(){ setTimeout(applyLayout, 120); });
  try {
    new MutationObserver(function(){ clearTimeout(window.__lajtLayoutV1Timer); window.__lajtLayoutV1Timer = setTimeout(applyLayout, 160); }).observe(document.body, {childList:true, subtree:true});
  } catch(_){ }
  setTimeout(applyLayout, 260);
})();
;
(function(){
  if (window.__LAJT_FRIEND_INVITE_BACKEND_V1__) return;
  window.__LAJT_FRIEND_INVITE_BACKEND_V1__ = true;

  const FRIEND_TABLE = 'friend_requests';
  const FRIENDSHIP_TABLE = 'accepted_friendships';
  const MY_FRIENDS_VIEW = 'my_friends';
  const PEOPLE_VIEW = 'people_you_may_know';
  const INVITE_TABLE = 'event_invites';
  const INVITE_VIEW = 'event_invites_with_profiles';

  window.lajtEventInvitesCache = window.lajtEventInvitesCache || [];
  window.lajtMyFriendsCache = window.lajtMyFriendsCache || [];
  window.lajtPeopleYouMayKnowCache = window.lajtPeopleYouMayKnowCache || [];
  window.lajtFriendBackendSource = window.lajtFriendBackendSource || 'raw_tables';
  window.lajtInviteBackendReady = false;

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function toast(msg){ safe(() => showToast(msg)); }
  function liveUuid(id){
    const s = String(id || '');
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
  }
  function activeProfile(){
    const lexical = safe(() => (typeof currentProfile !== 'undefined' ? currentProfile : null), null);
    return lexical || window.currentProfile || null;
  }
  function me(){ return String(activeProfile()?.id || ''); }
  function profileDirectory(){
    const lexical = safe(() => (typeof profilesById !== 'undefined' ? profilesById : null), null);
    if (lexical && typeof lexical === 'object') return lexical;
    window.profilesById = window.profilesById || {};
    return window.profilesById;
  }
  function syncProfileDirectory(directory){
    if (!directory || typeof directory !== 'object') return;
    safe(() => { if (typeof profilesById !== 'undefined') profilesById = directory; });
    window.profilesById = directory;
  }
  function getFriendRequestCache(){
    const lexical = safe(() => (typeof friendRequestsCache !== 'undefined' ? friendRequestsCache : null), null);
    return Array.isArray(lexical) ? lexical : (Array.isArray(window.friendRequestsCache) ? window.friendRequestsCache : []);
  }
  function setFriendRequestCache(rows){
    const next = Array.isArray(rows) ? rows : [];
    safe(() => { if (typeof friendRequestsCache !== 'undefined') friendRequestsCache = next; });
    window.friendRequestsCache = next;
    return next;
  }
  function setAcceptedFriendshipCache(rows){
    const next = Array.isArray(rows) ? rows : [];
    safe(() => { if (typeof acceptedFriendshipsCache !== 'undefined') acceptedFriendshipsCache = next; });
    window.acceptedFriendshipsCache = next;
    return next;
  }
  function setFriendCountCache(value){
    const next = value && typeof value === 'object' ? value : {};
    safe(() => { if (typeof friendCountsByProfile !== 'undefined') friendCountsByProfile = next; });
    window.friendCountsByProfile = next;
    return next;
  }
  function normalizeEventId(value){ return String(value || '').trim(); }
  function eventId(ev){
    return normalizeEventId(safe(() => eventKey(ev), '') || ev?.id || ev?.event_id || '');
  }
  function eventTitle(ev){ return String(ev?.title || ev?.event_title || 'Event'); }
  function getEvent(){
    return safe(() => window.getInviteEventById && window.getInviteEventById(), null)
      || safe(() => (window.allEvents || []).find(e => String(e.id) === String(window._sendFriendEventId || '')), null)
      || null;
  }
  async function client(){
    if (typeof ensureSupabaseClient === 'function') return await ensureSupabaseClient();
    if (window.lajtSupabaseClient) return window.lajtSupabaseClient;
    if (window.supabase?.createClient && window.SUPABASE_URL && window.SUPABASE_KEY) return window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_KEY);
    return null;
  }
  function headers(){
    return { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Accept:'application/json', 'Content-Type':'application/json' };
  }
  function profileName(p){ return safe(() => profileDisplayName(p), p?.name || p?.display_name || p?.full_name || 'Friend') || 'Friend'; }
  function profilePhoto(p){ return safe(() => profileAvatarUrl(p), p?.photo_url || p?.avatar_url || '') || p?.photo_url || p?.avatar_url || ''; }
  function hydrateProfile(p){
    if (!p) return null;
    const id = String(p.friend_profile_id || p.profile_id || p.id || p.user_id || p.to_profile_id || p.from_profile_id || '');
    if (!id) return null;
    const row = {
      id,
      name: p.friend_name || p.profile_name || p.name || p.display_name || p.full_name || 'Community member',
      display_name: p.friend_display_name || p.display_name || p.name || p.full_name || '',
      full_name: p.friend_full_name || p.full_name || '',
      photo_url: p.friend_photo_url || p.profile_photo_url || p.photo_url || p.avatar_url || '',
      avatar_url: p.friend_avatar_url || p.avatar_url || p.photo_url || '',
      neighborhood: p.friend_neighborhood || p.profile_neighborhood || p.neighborhood || p.region || 'Los Angeles',
      bio: p.friend_bio || p.bio || p.tagline || 'LAJT community member'
    };
    const directory = profileDirectory();
    directory[id] = { ...(directory[id] || {}), ...row };
    syncProfileDirectory(directory);
    return row;
  }
  function normalizeFriendViewRow(row){
    const my = me();
    const direct = hydrateProfile(row);
    if (direct && String(direct.id) !== my) return direct;
    const a = String(row.user_a || row.profile_id_a || row.profile_one_id || row.from_profile_id || '');
    const b = String(row.user_b || row.profile_id_b || row.profile_two_id || row.to_profile_id || '');
    const friendId = a === my ? b : b === my ? a : String(row.friend_id || row.friend_profile_id || '');
    return friendId ? hydrateProfile({ id: friendId, name: row.friend_name || row.name, photo_url: row.friend_photo_url || row.photo_url, neighborhood: row.friend_neighborhood || row.neighborhood }) : null;
  }
  async function selectMaybe(table, queryBuilder){
    const c = await client();
    if (c?.from) {
      const res = await queryBuilder(c.from(table));
      if (res.error) throw res.error;
      return Array.isArray(res.data) ? res.data : [];
    }
    return [];
  }

  window.loadEventInvitesFromBackend = async function(){
    const my = me();
    if (!liveUuid(my)) { window.lajtEventInvitesCache = []; return []; }
    try{
      const rows = await selectMaybe(INVITE_VIEW, q => q.select('*').or(`inviter_profile_id.eq.${my},invitee_profile_id.eq.${my}`).order('created_at', { ascending:false }).limit(200));
      window.lajtEventInvitesCache = rows;
      window.lajtInviteBackendReady = true;
      return rows;
    }catch(viewErr){
      try{
        const rows = await selectMaybe(INVITE_TABLE, q => q.select('*').or(`inviter_profile_id.eq.${my},invitee_profile_id.eq.${my}`).order('created_at', { ascending:false }).limit(200));
        window.lajtEventInvitesCache = rows;
        window.lajtInviteBackendReady = true;
        return rows;
      }catch(tableErr){
        console.warn('LAJT event invite backend read failed', viewErr, tableErr);
        window.lajtInviteBackendReady = false;
        return window.lajtEventInvitesCache || [];
      }
    }
  };
  function hasBackendInvite(eid, targetId){
    const my = me();
    return (window.lajtEventInvitesCache || []).some(r => {
      const rid = String(r.event_id || r.eventId || '');
      const inviter = String(r.inviter_profile_id || r.senderId || '');
      const invitee = String(r.invitee_profile_id || r.recipientId || '');
      const status = String(r.status || 'sent').toLowerCase();
      return rid === String(eid) && inviter === my && invitee === String(targetId) && ['sent','seen','accepted','invited'].includes(status);
    });
  }
  async function sendEventInviteRpc(profileId, ev){
    const my = me();
    const target = String(profileId || '');
    const eid = eventId(ev);
    if (!liveUuid(my) || !liveUuid(target)) throw new Error('Live Google/Supabase profile required for internal invites.');
    if (!eid) throw new Error('Missing event_id for invite.');
    const c = await client();
    if (c?.rpc) {
      const { data, error } = await c.rpc('send_event_invite', {
        p_event_id: eid,
        p_invitee_profile_id: target,
        p_message: null
      });
      if (error) throw error;
      return data;
    }
    const resp = await lajtV72PrivateFetch(`${SUPABASE_URL}/rest/v1/rpc/send_event_invite`, {
      method:'POST', headers: headers(), body: JSON.stringify({ p_event_id:eid, p_invitee_profile_id:target, p_message:null })
    });
    if (!resp.ok) throw new Error(await resp.text().catch(() => 'send_event_invite failed'));
    return await resp.json().catch(() => null);
  }

  const oldLoadFriendBackendData = window.loadFriendBackendData;
  window.loadFriendBackendData = async function(){
    if (typeof ensureCurrentProfile === 'function') {
      try { await ensureCurrentProfile(); } catch(_) { }
    }
    const my = me();
    if (!liveUuid(my)) {
      setFriendRequestCache([]);
      setAcceptedFriendshipCache([]);
      setFriendCountCache({});
      window.lajtMyFriendsCache = [];
      window.lajtPeopleYouMayKnowCache = [];
      return;
    }
    let loadedCanonical = false;
    try{
      const [friends, people] = await Promise.allSettled([
        selectMaybe(MY_FRIENDS_VIEW, q => q.select('*').limit(200)),
        selectMaybe(PEOPLE_VIEW, q => q.select('*').limit(200))
      ]);
      if (friends.status === 'fulfilled') {
        window.lajtMyFriendsCache = friends.value.map(normalizeFriendViewRow).filter(Boolean);
        setAcceptedFriendshipCache(window.lajtMyFriendsCache.map(p => ({ id:`view_${p.id}`, user_a:my, user_b:String(p.id), status:'accepted', created_at:p.created_at || new Date().toISOString(), _source:'my_friends' })));
        loadedCanonical = true;
      }
      if (people.status === 'fulfilled') {
        window.lajtPeopleYouMayKnowCache = people.value.map(hydrateProfile).filter(Boolean).filter(p => String(p.id) !== my);
      }
      if (loadedCanonical) window.lajtFriendBackendSource = 'helper_views';
    }catch(err){
      console.warn('LAJT helper friend views unavailable; falling back to raw friend tables.', err);
    }
     
     
    if (typeof oldLoadFriendBackendData === 'function') {
      await oldLoadFriendBackendData();
      if (!loadedCanonical) window.lajtFriendBackendSource = 'raw_tables';
    }
    await window.loadEventInvitesFromBackend();
    safe(() => refreshNotifDot());
  };

  const oldGetAcceptedIds = window.getAcceptedFriendIdsForCurrentProfile;
  window.getAcceptedFriendIdsForCurrentProfile = function(){
    const viewIds = (window.lajtMyFriendsCache || []).map(p => String(p.id || '')).filter(Boolean);
    if (viewIds.length) return Array.from(new Set(viewIds));
    return typeof oldGetAcceptedIds === 'function' ? oldGetAcceptedIds() : [];
  };
  window.getAcceptedFriendProfilesForCurrentProfile = function(){
    const fromView = (window.lajtMyFriendsCache || []).filter(p => p?.id);
    if (fromView.length) return fromView;
    const directory = profileDirectory();
    return (window.getAcceptedFriendIdsForCurrentProfile() || []).map(id => directory[String(id)]).filter(Boolean);
  };
  const oldSuggested = window.getSuggestedFriendProfiles;
  window.getSuggestedFriendProfiles = function(limit){
    const my = me();
    const friendIds = new Set((window.getAcceptedFriendIdsForCurrentProfile() || []).map(String));
    const rows = (window.lajtPeopleYouMayKnowCache || []).filter(p => p?.id && String(p.id) !== my && !friendIds.has(String(p.id)));
    if (rows.length) return rows.slice(0, limit || 6);
    return typeof oldSuggested === 'function' ? oldSuggested(limit) : [];
  };
  const oldFriendState = window.getFriendStateForProfile;
  window.getFriendStateForProfile = function(profileId){
    const my = me();
    const target = String(profileId || '');
    if (!my || !target) return 'unavailable';
    if (my === target) return 'self';
    if ((window.getAcceptedFriendIdsForCurrentProfile() || []).map(String).includes(target)) return 'friends';
    const outgoing = safe(() => getPendingOutgoingFriendRequests(), []).some(r => String(safe(() => requestToProfileId(r), r.to_profile_id || '')) === target);
    if (outgoing) return 'outgoing_pending';
    const incoming = safe(() => getPendingIncomingFriendRequests(), []).some(r => String(safe(() => requestFromProfileId(r), r.from_profile_id || '')) === target);
    if (incoming) return 'incoming_pending';
    return typeof oldFriendState === 'function' ? oldFriendState(profileId) : 'none';
  };

  const oldSendFriendRequest = window.sendFriendRequestToProfile;
  window.sendFriendRequestToProfile = async function(targetProfileId, options = {}){
    if (typeof ensureCurrentProfile === 'function') {
      try { await ensureCurrentProfile(); } catch(_) { }
    }
    const target = String(targetProfileId || '');
    const myId = me();
    if (!liveUuid(myId)) {
       
       
      if (typeof oldSendFriendRequest === 'function') return await oldSendFriendRequest(targetProfileId, options);
      toast('Connect your LAJT profile before adding friends');
      return false;
    }
    if (!liveUuid(target)) {
      toast('This community profile is not ready for friend requests yet');
      return false;
    }
    if (window.getFriendStateForProfile(target) === 'friends') { toast('Already friends'); return false; }
    if (window.getFriendStateForProfile(target) === 'outgoing_pending') { toast('Request already sent'); return false; }
    try{
      const c = await client();
      const payload = { from_profile_id: myId, to_profile_id: target, status:'pending' };
      let data = null;
      if (c?.from) {
        const res = await c.from(FRIEND_TABLE).insert(payload).select('*').limit(1);
        if (res.error) throw res.error;
        data = Array.isArray(res.data) ? res.data[0] : res.data;
      } else {
        const resp = await fetch(`${SUPABASE_URL}/rest/v1/${FRIEND_TABLE}`, { method:'POST', headers:{...headers(), Prefer:'return=representation'}, body:JSON.stringify(payload) });
        if (!resp.ok) throw new Error(await resp.text().catch(() => 'friend request insert failed'));
        data = (await resp.json().catch(() => []))[0];
      }
      setFriendRequestCache([data || payload, ...getFriendRequestCache()]);
      await window.loadFriendBackendData();
      safe(() => renderNetworkTab());
      safe(() => { if (activeProfile()) renderProfileDashboard(); });
      toast('Friend request sent');
      return false;
    }catch(err){
      console.warn('Canonical friend request failed; trying legacy sender.', err);
      if (typeof oldSendFriendRequest === 'function') return await oldSendFriendRequest(targetProfileId, options);
      toast('Could not send friend request');
      return false;
    }
  };

  function inviteButton(person, ev){
    const eid = eventId(ev);
    const invited = hasBackendInvite(eid, person.id);
    const state = window.getFriendStateForProfile(person.id);
    if (state === 'friends') {
      return `<button type="button" class="friend-send-btn ${invited ? 'invited' : ''}" ${invited ? 'disabled' : ''} onclick="event.stopPropagation();return sendEventToFriendById('${esc(person.id)}')">${invited ? 'Invited ✓' : 'Invite'}</button>`;
    }
    if (state === 'incoming_pending') return `<button type="button" class="friend-send-btn secondary" onclick="event.stopPropagation();return lajtOpenPersonCard ? lajtOpenPersonCard(event,'${esc(person.id)}','Accept request to invite') : false">Accept first</button>`;
    if (state === 'outgoing_pending') return `<button type="button" class="friend-send-btn requested" disabled>Request sent</button>`;
    return `<button type="button" class="friend-send-btn secondary" onclick="event.stopPropagation();return lajtInviteAddFriendForEvent('${esc(person.id)}')">Add Friend</button>`;
  }
  function personRow(person, ev){
    const name = profileName(person);
    const photo = profilePhoto(person);
    const avatar = photo ? `<div class="friend-send-avatar"><img src="${esc(photo)}" alt="" loading="lazy" decoding="async"></div>` : `<div class="friend-send-avatar">${esc(safe(() => getInitials(name), name.slice(0,2).toUpperCase()))}</div>`;
    const friend = window.getFriendStateForProfile(person.id) === 'friends';
    const invited = hasBackendInvite(eventId(ev), person.id);
    return `<div class="friend-send-row" data-lajt-invite-person="${esc(person.id)}" data-lajt-backend-state="${invited ? 'sent' : ''}" onclick="${friend && !invited ? `return sendEventToFriendById('${esc(person.id)}')` : `return lajtOpenPersonCard ? lajtOpenPersonCard(event,'${esc(person.id)}','Event invite') : false`}">
      ${avatar}
      <div class="friend-send-main">
        <div class="friend-send-name">${esc(name)}</div>
        <div class="friend-send-hood">${esc(person.neighborhood || person.region || 'Los Angeles')} · ${friend ? 'Connected friend' : 'People you may know'}</div>
        <div class="friend-send-context">${friend ? 'Internal LAJT invite via Supabase' : 'Add as friend before sending private event invites'}</div>
      </div>
      ${inviteButton(person, ev)}
    </div>`;
  }
  window.renderBackendInviteSheet = function(ev){
    const listEl = document.getElementById('friendSendList');
    const nameEl = document.getElementById('sendFriendEventName');
    const sheet = document.querySelector('#sendFriendOverlay .send-friend-sheet');
    if (!listEl || !ev || !sheet) return;
    const title = eventTitle(ev);
    const meta = `${safe(() => formatEventTime(ev), '') || ''}${safe(() => eventLocation(ev), '') ? ' · ' + eventLocation(ev) : ''}`;
    const head = sheet.querySelector('h3');
    if (head) head.textContent = 'Invite friends';
    if (nameEl) nameEl.innerHTML = `<div class="lajt-invite-event-card"><div class="lajt-invite-event-icon">↗</div><div><div class="lajt-invite-event-title">${esc(title)}</div><div class="lajt-invite-event-meta">${esc(meta || 'Event details')}</div></div></div>`;
    const friends = window.getAcceptedFriendProfilesForCurrentProfile().slice(0, 30);
    const suggested = window.getSuggestedFriendProfiles(12).filter(p => !friends.some(f => String(f.id) === String(p.id))).slice(0, 8);
    let html = `<div class="lajt-backend-pill">✓ Live Supabase invite state</div>`;
    html += friends.length
      ? `<div class="lajt-invite-section"><div class="lajt-invite-section-title">Connected friends <span>${friends.length} available</span></div>${friends.map(p => personRow(p, ev)).join('')}</div>`
      : `<div class="send-friend-no-friends"><strong>No connected friends yet.</strong><br>Add people first, then you can send private in-app event invites.</div>`;
    if (suggested.length) html += `<div class="lajt-invite-section"><div class="lajt-invite-section-title">People you may know <span>Add first</span></div>${suggested.map(p => personRow(p, ev)).join('')}</div>`;
    if (!window.lajtInviteBackendReady) console.info('LAJT invite backend will be verified when a connected friend invite is sent.');
    listEl.innerHTML = html;
    const actions = document.getElementById('sendFriendInviteActions');
    if (actions) actions.innerHTML = `<button class="like-btn" type="button" onclick="return copyEventInviteLink()">Copy event link</button><button class="like-btn" type="button" onclick="return closeSendFriend()">Done</button>`;
  };

  window.openSendToFriend = async function(eventIdValue){
    try { if (typeof requireProfileOrGate === 'function' && !requireProfileOrGate()) return false; } catch(_){ }
    window._sendFriendEventId = String(eventIdValue || '');
    try { _sendFriendEventId = String(eventIdValue || ''); } catch(_){ }
    const ev = getEvent();
    if (!ev) { toast('Event invite unavailable'); return false; }
    const ov = document.getElementById('sendFriendOverlay');
    if (ov) { ov.classList.add('open'); document.body.classList.add('modal-open'); }
    const listEl = document.getElementById('friendSendList');
    if (listEl) listEl.innerHTML = '<div class="send-friend-no-friends">Loading live friend + invite state…</div>';
    await window.loadFriendBackendData();
    await window.loadEventInvitesFromBackend();
    window.renderBackendInviteSheet(ev);
    return false;
  };

  window.sendEventToFriendById = async function(profileId){
    const ev = getEvent();
    if (!ev) { toast('Event invite unavailable'); return false; }
    const target = String(profileId || '');
    const person = profileDirectory()[target] || (window.lajtMyFriendsCache || []).find(p => String(p.id) === target) || { id:target, name:'Friend' };
    const eid = eventId(ev);
    if (hasBackendInvite(eid, target)) { toast('Invite already sent'); window.renderBackendInviteSheet(ev); return false; }
    const btn = document.querySelector(`[data-lajt-invite-person="${CSS && CSS.escape ? CSS.escape(target) : target}"] .friend-send-btn`);
    if (btn) { btn.classList.add('loading'); btn.textContent = 'Sending…'; btn.disabled = true; }
    try{
      await sendEventInviteRpc(target, ev);
      await window.loadEventInvitesFromBackend();
      toast(`Invite sent to ${profileName(person)} ✓`);
      safe(() => pushNotificationCard({ type:'event_invite_sent', title:'Invite sent', body:`You invited ${profileName(person)} to ${eventTitle(ev)}.`, read:false, dedupeKey:`event_invite_sent:${target}:${eid}` }));
      window.renderBackendInviteSheet(ev);
      return false;
    }catch(err){
      console.error('send_event_invite RPC failed', err);
      toast('Could not send invite. Check send_event_invite RPC/RLS.');
      window.renderBackendInviteSheet(ev);
      return false;
    }
  };

  window.lajtRefreshFriendInviteBackend = async function(){
    await window.loadFriendBackendData();
    safe(() => renderNetworkTab());
    safe(() => { if (activeProfile()) renderProfileDashboard(); });
    return { source:window.lajtFriendBackendSource, friends:window.lajtMyFriendsCache.length, suggested:window.lajtPeopleYouMayKnowCache.length, invites:window.lajtEventInvitesCache.length, invitesReady:window.lajtInviteBackendReady };
  };

  document.addEventListener('DOMContentLoaded', () => setTimeout(() => window.lajtRefreshFriendInviteBackend().catch(()=>{}), 700));
})();
;
(function(){
  function normalizeMockDirectory(){
    try{
      Object.values(profilesById || {}).forEach(profile => {
        if (!isLajtMockUser(profile)) return;
        ['name','display_name','full_name'].forEach(key => {
          if (profile[key] && !/\bMOCK USER\b/i.test(String(profile[key]))) profile[key] = `${profile[key]} · MOCK USER`;
        });
        profile.is_mock = true;
      });
    }catch(_){ }
  }

  async function restorePersistentGoogleSession(){
    try{
      const client = await ensureSupabaseClient();
      if (!client?.auth?.getSession) return;
      const { data } = await client.auth.getSession();
      if (data?.session?.user){
        await ensureCurrentProfile();
        normalizeMockDirectory();
        setGoogleButtonState('connected');
      }else if (currentProfile?.id && isSupabaseUuid(currentProfile.id)){
         
        setGoogleButtonState('connected');
      }
    }catch(err){
      console.warn('Persistent Google session restore deferred', err);
      if (currentProfile?.id && isSupabaseUuid(currentProfile.id)) setGoogleButtonState('connected');
    }
  }

  const wrapLoader = name => {
    try{
      const original = window[name];
      if (typeof original !== 'function' || original.__lajtMockLabelWrapped) return;
      const wrapped = async function(){
        const result = await original.apply(this, arguments);
        normalizeMockDirectory();
        return result;
      };
      wrapped.__lajtMockLabelWrapped = true;
      window[name] = wrapped;
    }catch(_){ }
  };

  document.addEventListener('DOMContentLoaded', () => {
    normalizeMockDirectory();
    wrapLoader('loadFriendBackendData');
    wrapLoader('loadProfilesFromSupabase');
    restorePersistentGoogleSession();
    [600, 1600, 3200].forEach(delay => setTimeout(() => {
      normalizeMockDirectory();
      try{ renderNetworkTab?.(); }catch(_){ }
      try{ if (typeof syncFriendRequestSentButtons === 'function') syncFriendRequestSentButtons(); }catch(_){ }
    }, delay));
  });
  window.addEventListener('pageshow', restorePersistentGoogleSession);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) restorePersistentGoogleSession(); });
  window.isLajtMockUser = isLajtMockUser;
  window.syncFriendRequestSentButtons = syncFriendRequestSentButtons;
})();
;
(function(){
  if (window.__LAJT_20260721_HOME_CALENDAR_NETWORK_PATCH__) return;
  window.__LAJT_20260721_HOME_CALENDAR_NETWORK_PATCH__ = true;

  function esc(value){
    if (typeof escapeHtml === 'function') return escapeHtml(String(value ?? ''));
    return String(value ?? '').replace(/[&<>"']/g, function(ch){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]; });
  }
  function eventDate(ev){
    try{
      if (typeof safeDateValue === 'function') return safeDateValue(ev?.start_time || ev?.starts_at || ev?.start || '');
      var d = new Date(ev?.start_time || ev?.starts_at || ev?.start || '');
      return Number.isNaN(d.getTime()) ? null : d;
    }catch(_){ return null; }
  }
  function dateKey(d){
    if (!d) return '';
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function eventDayKey(ev){
    var d = eventDate(ev);
    if (!d) return '';
    try{
      var parts = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
      var values = {};
      parts.forEach(function(part){ if (part.type !== 'literal') values[part.type] = part.value; });
      return [values.year, values.month, values.day].join('-');
    }catch(_){ return dateKey(d); }
  }
  function monthEventRows(){
    var rows = Array.isArray(window.allEvents) ? window.allEvents : (typeof allEvents !== 'undefined' && Array.isArray(allEvents) ? allEvents : []);
    return rows.filter(function(ev){ return !!eventDate(ev); }).slice().sort(function(a,b){ return eventDate(a)-eventDate(b); });
  }
  function calendarCursor(){
    if (window.__lajtMonthCalendarCursor instanceof Date && !Number.isNaN(window.__lajtMonthCalendarCursor.getTime())) return window.__lajtMonthCalendarCursor;
    var now = new Date();
    window.__lajtMonthCalendarCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    return window.__lajtMonthCalendarCursor;
  }
  function rowsForDay(key){
    return monthEventRows().filter(function(ev){ return eventDayKey(ev) === key; });
  }
  function eventId(ev){ return String(ev?.id || ev?.google_event_id || ev?.source_event_id || ''); }
  function titleForDate(key){
    var parts = String(key || '').split('-').map(Number);
    if (parts.length !== 3) return 'Selected date';
    var d = new Date(parts[0], parts[1]-1, parts[2]);
    return d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  }

  window.lajtChangeCalendarMonth = function(delta){
    var cur = calendarCursor();
    window.__lajtMonthCalendarCursor = new Date(cur.getFullYear(), cur.getMonth() + Number(delta || 0), 1);
    window.__lajtMonthCalendarSelectedDay = '';
    window.__lajtMonthCalendarSelectedEvent = '';
    var drop = document.getElementById('monthCalendarEventDrop');
    if (drop) drop.innerHTML = '';
    window.renderCommunityFeedDayPills();
    return false;
  };

  window.lajtSelectMonthEvent = function(dayKey, id){
    window.__lajtMonthCalendarSelectedDay = String(dayKey || '');
    window.__lajtMonthCalendarSelectedEvent = String(id || '');
    renderMonthEventDrop();
    window.renderCommunityFeedDayPills();
    return false;
  };

  window.lajtSelectMonthDay = function(dayKey){
    var key = String(dayKey || '');
    var rows = rowsForDay(key);
    window.__lajtMonthCalendarSelectedDay = key;
    window.__lajtMonthCalendarSelectedEvent = rows.length ? eventId(rows[0]) : '';
    window.renderCommunityFeedDayPills();
    renderMonthEventDrop();
    return false;
  };

  function renderMonthEventDrop(){
    var drop = document.getElementById('monthCalendarEventDrop');
    if (!drop) return;
    var key = String(window.__lajtMonthCalendarSelectedDay || '');
    var rows = rowsForDay(key);
    if (!key || !rows.length){ drop.innerHTML = ''; return; }
    var chosenId = String(window.__lajtMonthCalendarSelectedEvent || eventId(rows[0]));
    var chosen = rows.find(function(ev){ return eventId(ev) === chosenId; }) || rows[0];
    window.__lajtMonthCalendarSelectedEvent = eventId(chosen);
    var picker = '<div class="month-event-picker"><div class="month-event-picker-head"><div class="month-event-picker-title">'+esc(titleForDate(key))+'</div><div class="month-event-picker-count">'+rows.length+' '+(rows.length===1?'event':'events')+'</div></div><div class="month-event-picker-list">'+rows.map(function(ev){
      var id = eventId(ev);
      return '<button type="button" class="month-event-picker-btn'+(id===window.__lajtMonthCalendarSelectedEvent?' active':'')+'" onclick="return window.lajtSelectMonthEvent(\''+esc(key)+'\',\''+esc(id)+'\')">'+esc(String(ev.title || 'Event').replace(/^\s*(?:\[[^\]]*\]\s*)+/,''))+'</button>';
    }).join('')+'</div></div>';
    var card = typeof eventCard === 'function' ? eventCard(chosen) : '';
    drop.innerHTML = picker + card;
  }

  window.renderCommunityFeedDayPills = function(){
    var grid = document.getElementById('communityDayBrowser');
    if (!grid) return;
    var cursor = calendarCursor();
    var year = cursor.getFullYear(), month = cursor.getMonth();
    var title = document.getElementById('eventCalendarMonthTitle');
    if (title) title.textContent = cursor.toLocaleDateString(undefined,{month:'long',year:'numeric'});
    var rows = monthEventRows();
    var byDay = new Map();
    rows.forEach(function(ev){
      var key = eventDayKey(ev);
      if (!byDay.has(key)) byDay.set(key, []);
      byDay.get(key).push(ev);
    });
    var monthPrefix = String(year)+'-'+String(month+1).padStart(2,'0')+'-';
    var monthCount = rows.filter(function(ev){ return eventDayKey(ev).indexOf(monthPrefix) === 0; }).length;
    var total = document.getElementById('eventCalendarTotal');
    if (total) total.textContent = String(monthCount);

    var first = new Date(year, month, 1);
    var gridStart = new Date(year, month, 1 - first.getDay());
    var selected = String(window.__lajtMonthCalendarSelectedDay || '');
    var todayKey = dateKey(new Date());
    var html = '';
    for (var i=0;i<42;i++){
      var d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate()+i);
      var key = dateKey(d);
      var count = (byDay.get(key) || []).length;
      var classes = ['month-calendar-day'];
      if (d.getMonth() !== month) classes.push('outside-month');
      if (count) classes.push('has-events');
      if (key === selected) classes.push('selected');
      if (key === todayKey) classes.push('today');
      html += '<button type="button" class="'+classes.join(' ')+'" onclick="return window.lajtSelectMonthDay(\''+esc(key)+'\')" aria-label="'+esc(d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))+', '+count+' '+(count===1?'event':'events')+'"><span class="month-calendar-day-num">'+d.getDate()+'</span>'+(count?'<span class="month-calendar-event-count">'+count+'</span>':'<span class="month-calendar-no-event"></span>')+'</button>';
    }
    grid.innerHTML = html;
    var label = document.getElementById('eventCalendarSelectedLabel');
    if (label){
      var selectedRows = selected ? (byDay.get(selected) || []) : [];
      label.innerHTML = selectedRows.length
        ? '<span><strong>'+esc(titleForDate(selected))+'</strong> · '+selectedRows.length+' '+(selectedRows.length===1?'event':'events')+' below</span>'
        : '<span><strong>Tap an event date</strong> to open its event card below.</span>';
    }
    if (selected) renderMonthEventDrop();
  };

  function renderFilterVibe(){
    var wrap = document.getElementById('filterVibeSlotWrap');
    if (!wrap || typeof window._buildVibeSlot !== 'function') return;
    try { wrap.innerHTML = window._buildVibeSlot(); }
    catch(err){ console.warn('Vibe filter render skipped', err); }
  }
  var originalToggle = window._toggleFilterPanel;
  if (typeof originalToggle === 'function' && !originalToggle.__lajtVibeOnlyWrapped){
    window._toggleFilterPanel = function(){
      renderFilterVibe();
      var result = originalToggle.apply(this, arguments);
      setTimeout(renderFilterVibe, 0);
      return result;
    };
    window._toggleFilterPanel.__lajtVibeOnlyWrapped = true;
  }

  function initials(name){
    return String(name || 'LA').trim().split(/\s+/).map(function(part){return part[0]||'';}).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function friendState(id){
    try { return typeof getFriendStateForProfile === 'function' ? getFriendStateForProfile(id) : 'none'; }
    catch(_){ return 'none'; }
  }
  function friendAction(profile){
    var state = friendState(profile.id);
    if (state === 'friends') return '<button type="button" class="home-network-friend-action friends" disabled>Friends</button>';
    if (state === 'outgoing_pending') return '<button type="button" class="home-network-friend-action requested" disabled>Request sent</button>';
    return '<button type="button" class="home-network-friend-action" onclick="return window.lajtNativeAddFriend ? window.lajtNativeAddFriend(event,\''+esc(profile.id)+'\') : false">Add</button>';
  }
  function renderFriendResults(rows, message){
    var mount = document.getElementById('homeNetworkFriendSearchResults');
    if (!mount) return;
    if (!Array.isArray(rows) || !rows.length){
      mount.innerHTML = '<div class="home-network-friend-search-empty">'+esc(message || 'No matching people found yet.')+'</div>';
      return;
    }
    mount.innerHTML = rows.map(function(p){
      var name = p.name || p.full_name || p.display_name || 'Community member';
      var hood = p.neighborhood || p.region || 'Los Angeles';
      var bio = p.bio || 'LAJT community member';
      var photo = p.photo_url || p.avatar_url || '';
      var avatar = photo ? '<div class="home-network-friend-avatar"><img src="'+esc(photo)+'" alt=""></div>' : '<div class="home-network-friend-avatar">'+esc(initials(name))+'</div>';
      return '<div class="home-network-friend-result"><button type="button" class="home-network-friend-main" onclick="return window.lajtOpenPersonCard ? window.lajtOpenPersonCard(event,\''+esc(p.id)+'\',\'Network search\') : false">'+avatar+'<span class="home-network-friend-copy"><strong>'+esc(name)+'</strong><span>'+esc(hood)+' · '+esc(bio)+'</span></span></button>'+friendAction(p)+'</div>';
    }).join('');
  }
  var friendSearchTimer = null;
  var friendSearchController = null;
  async function searchFriends(query){
    var q = String(query || '').trim();
    if (!q){ renderFriendResults([], 'Search for someone you know or discover people nearby.'); return; }
    renderFriendResults([], 'Searching LAJT…');
    try{
      if (friendSearchController) friendSearchController.abort();
      friendSearchController = new AbortController();
      var rows = [];
      var client = typeof ensureSupabaseClient === 'function' ? await ensureSupabaseClient() : null;
      if (client?.from) {
        var result = await client.rpc('lajt_verified_directory',{p_query:'',p_limit:50});
        if (result.error) throw result.error;
        rows = Array.isArray(result.data) ? result.data : [];
      } else {
        var headers = {apikey:SUPABASE_KEY,Accept:'application/json'};
        try {
          var session = client?.auth ? (await client.auth.getSession())?.data?.session : null;
          if (session?.access_token) headers.Authorization = 'Bearer ' + session.access_token;
        } catch(_){}
        var response = await fetch(String(SUPABASE_URL) + '/rest/v1/profiles?select=*&limit=500', {headers:headers,signal:friendSearchController.signal});
        if (!response.ok) throw new Error(await response.text().catch(function(){return 'Profile search failed';}));
        rows = await response.json().catch(function(){return [];});
      }
      var myId = String((typeof currentProfile !== 'undefined' && currentProfile?.id) || '');
      var needle = q.toLowerCase();
      rows = (Array.isArray(rows)?rows:[]).map(function(p){
        var normalized = Object.assign({}, p);
        normalized.name = p.name || p.display_name || p.full_name || (p.email ? String(p.email).split('@')[0] : '') || 'Community member';
        normalized.photo_url = p.photo_url || p.avatar_url || p.picture || '';
        normalized.neighborhood = p.neighborhood || p.region || p.city || 'Los Angeles';
        normalized.bio = p.bio || p.tagline || 'LAJT community member';
        return normalized;
      }).filter(function(p){
        if (!p?.id || String(p.id) === myId) return false;
        var hay = [p.name,p.display_name,p.full_name,p.email,p.neighborhood,p.region,p.city,p.bio,p.tagline].filter(Boolean).join(' ').toLowerCase();
        return hay.indexOf(needle) >= 0;
      }).slice(0,12);
      try{
        if (typeof profilesById !== 'undefined') rows.forEach(function(p){ profilesById[String(p.id)] = Object.assign({}, profilesById[String(p.id)] || {}, p); });
      }catch(_){ }
      renderFriendResults(rows, 'No matching people found yet.');
    }catch(err){
      if (err && err.name === 'AbortError') return;
      console.warn('Homepage Network friend search failed', err);
      renderFriendResults([], 'Could not load live LAJT profiles right now.');
    }
  }
  function initFriendSearch(){
    var input = document.getElementById('homeNetworkFriendSearchInput');
    if (!input || input.dataset.lajtReady === '1') return;
    input.dataset.lajtReady = '1';
    input.addEventListener('input', function(){
      clearTimeout(friendSearchTimer);
      friendSearchTimer = setTimeout(function(){ searchFriends(input.value); }, 260);
    });
  }

  function init(){
    renderFilterVibe();
    initFriendSearch();
    window.renderCommunityFeedDayPills();
    [250,900,1800].forEach(function(delay){ setTimeout(function(){ renderFilterVibe(); initFriendSearch(); window.renderCommunityFeedDayPills(); }, delay); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(function(){ renderFilterVibe(); window.renderCommunityFeedDayPills(); }, 50); });
  window.addEventListener('lajt:events-loaded', function(){ setTimeout(function(){ renderFilterVibe(); window.renderCommunityFeedDayPills(); }, 50); });
})();
;
(function(){
  if (window.__LAJT_20260721_CALENDAR_V2_PROFILE_CLEANUP__) return;
  window.__LAJT_20260721_CALENDAR_V2_PROFILE_CLEANUP__ = true;

  var sentIds = new Set();
  try{
    (JSON.parse(localStorage.getItem('lajt_friend_request_sent_ui_v2') || '[]') || []).forEach(function(id){ sentIds.add(String(id)); });
  }catch(_){ }

  function saveSentIds(){
    try{ localStorage.setItem('lajt_friend_request_sent_ui_v2', JSON.stringify(Array.from(sentIds).slice(-250))); }catch(_){ }
  }
  function setSentButton(button){
    if (!button) return;
    button.classList.add('friend-request-sent-v2','requested');
    button.disabled = true;
    button.setAttribute('aria-label','Friend Request sent');
    button.innerHTML = '<span class="sent-check" aria-hidden="true">✓</span>Friend Request sent';
  }
  function hasOutgoingRequest(id){
    var target = String(id || '');
    if (!target) return false;
    if (sentIds.has(target)) return true;
    try{ if (typeof getFriendStateForProfile === 'function' && getFriendStateForProfile(target) === 'outgoing_pending') return true; }catch(_){ }
    try{
      var me = String((typeof currentProfile !== 'undefined' && currentProfile && currentProfile.id) || '');
      if (Array.isArray(friendRequestsCache) && friendRequestsCache.some(function(r){
        return String(r && (r.from_profile_id || r.inviter_profile_id || '')) === me && String(r && (r.to_profile_id || r.invitee_profile_id || '')) === target && String(r && r.status || 'pending') === 'pending';
      })) return true;
    }catch(_){ }
    return false;
  }

  function ensureEventsFirst(){
    var tabs = document.getElementById('feedPageTabs');
    var events = document.getElementById('feedSubFeed');
    var network = document.getElementById('feedSubAgenda');
    if (tabs && events && tabs.firstElementChild !== events) tabs.insertBefore(events, tabs.firstChild);
    try{ if (typeof setFeedSubTab === 'function' && typeof _feedSubTab !== 'undefined' && !_feedSubTab) setFeedSubTab('feed'); }
    catch(_){
      events && events.classList.add('active');
      network && network.classList.remove('active');
      document.getElementById('feedSection')?.classList.add('active');
      document.getElementById('agendaSection')?.classList.remove('active');
    }
  }

  function ensureHeroPlacement(){
    var hero = document.getElementById('homeHero');
    if (hero && hero.closest && hero.closest('#lajtHeroClusterV16')) return;
    var calendar = document.getElementById('eventCalendarModule');
    if (hero && calendar && calendar.closest('#feedSection') && hero.nextElementSibling !== calendar) calendar.parentNode.insertBefore(hero, calendar);
  }

  function removeWhatsappInviteSection(){
    document.querySelectorAll('.profile-requests-panel.whatsapp-invites').forEach(function(section){ section.remove(); });
  }

  function polishPeopleCards(){
    document.querySelectorAll('#profileDashboard .lajt-native-discovery-card[data-lajt-native-card="people"]').forEach(function(card){
      card.classList.add('lajt-profile-people-v2');
      var heading = card.querySelector('.lajt-native-card-head h3');
      var copy = card.querySelector('.lajt-native-card-head p');
      var input = card.querySelector('.lajt-native-search input');
      if (heading && heading.textContent.trim() !== 'People you may know') heading.textContent = 'People you may know';
      var peopleCopy = 'Find people already on LAJT and send an in-app friend request.';
      if (copy && copy.textContent.trim() !== peopleCopy) copy.textContent = peopleCopy;
      if (input && input.getAttribute('placeholder') !== 'Search by name or neighborhood') input.placeholder = 'Search by name or neighborhood';
      card.querySelectorAll('.lajt-native-person-row').forEach(function(row){
        var action = row.querySelector('.lajt-native-add-btn');
        var main = row.querySelector('.lajt-native-person-main');
        if (!action && main){
          row.classList.add('lajt-people-empty-v2');
          var raw = (main.textContent || '').toLowerCase();
          var title = raw.indexOf('matching') >= 0 ? 'No matching people' : 'No profiles to show yet';
          var detail = raw.indexOf('matching') >= 0
            ? 'Try another name or neighborhood.'
            : 'Search by name or neighborhood, or check back as more members join.';
          if (!main.querySelector('.lajt-people-empty-icon-v2')){
            main.innerHTML = '<span><span class="lajt-people-empty-icon-v2" aria-hidden="true">👥</span><strong>'+title+'</strong><em>'+detail+'</em></span>';
          }
        } else {
          row.classList.remove('lajt-people-empty-v2');
        }
      });
    });
  }

  function syncOpenPersonButton(id){
    if (!hasOutgoingRequest(id)) return;
    var sheet = document.getElementById('lajtPersonSheetBody');
    if (!sheet) return;
    var button = sheet.querySelector('.lajt-mini-profile-actions .lajt-native-add-btn');
    setSentButton(button);
  }

  function wrapFriendRequestUi(){
    if (typeof window.lajtNativeAddFriend === 'function' && !window.lajtNativeAddFriend.__lajtV2Wrapped){
      var originalAdd = window.lajtNativeAddFriend;
      var wrappedAdd = async function(ev, id){
        var button = ev && (ev.currentTarget || (ev.target && ev.target.closest && ev.target.closest('.lajt-native-add-btn')));
        var result;
        try{ result = await originalAdd.apply(this, arguments); }
        finally{
          sentIds.add(String(id || ''));
          saveSentIds();
          setSentButton(button);
          setTimeout(function(){ syncOpenPersonButton(id); polishPeopleCards(); }, 0);
        }
        return result;
      };
      wrappedAdd.__lajtV2Wrapped = true;
      window.lajtNativeAddFriend = wrappedAdd;
    }
    if (typeof window.lajtOpenPersonCard === 'function' && !window.lajtOpenPersonCard.__lajtV2Wrapped){
      var originalOpen = window.lajtOpenPersonCard;
      var wrappedOpen = function(ev, id, context){
        var result = originalOpen.apply(this, arguments);
        setTimeout(function(){ syncOpenPersonButton(id); }, 0);
        return result;
      };
      wrappedOpen.__lajtV2Wrapped = true;
      window.lajtOpenPersonCard = wrappedOpen;
    }
  }

  function enhance(){
    ensureHeroPlacement();
    removeWhatsappInviteSection();
    polishPeopleCards();
    wrapFriendRequestUi();
  }

  function init(){
    ensureEventsFirst();
    enhance();
    [120,500,1200,2600].forEach(function(delay){ setTimeout(enhance, delay); });
    var observer = new MutationObserver(function(){
      clearTimeout(window.__lajtV2PolishTimer);
      window.__lajtV2PolishTimer = setTimeout(enhance, 35);
    });
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
;
(function(){
  if (window.__LAJT_20260721_DIRECTORY_PROFILE_GOING_V3__) return;
  window.__LAJT_20260721_DIRECTORY_PROFILE_GOING_V3__ = true;

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function profileActive(){
    var view = document.getElementById('profileView');
    return !!(view && !view.classList.contains('hidden'));
  }
  function visibleAnchor(){
    if (!profileActive()) return null;
    var view = document.getElementById('profileView');
    var selectors = [
      '[data-lajt-native-card="people"]', '#profileFriendsCircleCard > *',
      '#profilePendingRequestsCard > *', '.dashboard-section', '.connections-card',
      '#profileIdentityCard', '.profile-friends-section'
    ].join(',');
    var nodes = Array.from(view.querySelectorAll(selectors));
    var topLine = Math.max(0, view.querySelector('.top')?.getBoundingClientRect().bottom || 0) + 8;
    var target = nodes.find(function(node){ var r=node.getBoundingClientRect(); return r.bottom > topLine && r.top < window.innerHeight; });
    return target ? { node:target, top:target.getBoundingClientRect().top, y:window.scrollY } : { node:null, top:0, y:window.scrollY };
  }
  function restoreAnchor(anchor){
    if (!anchor || !profileActive()) return;
    

    if (anchor.node && anchor.node.isConnected) {
      var delta = anchor.node.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) > 1) window.scrollBy(0, delta);
    } else if (Math.abs(window.scrollY - anchor.y) > 1) {
      window.scrollTo(0, anchor.y);
    }
  }

  var originalRender = window.renderProfileDashboard;
  if (typeof originalRender === 'function' && !originalRender.__lajtStableProfileV3){
    var stableRender = function(){
      var anchor = visibleAnchor();
      var result = originalRender.apply(this, arguments);
      restoreAnchor(anchor);
      return result;
    };
    stableRender.__lajtStableProfileV3 = true;
    window.renderProfileDashboard = stableRender;
  }

  function forceGoingLabels(root){
    (root || document).querySelectorAll('.card .lajt-plan-btn').forEach(function(btn){
      var desired = btn.classList.contains('active') ? 'Going ✓' : 'Going';
      if (btn.textContent !== desired) btn.textContent = desired;
    });
  }
  forceGoingLabels(document);
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(function(){ forceGoingLabels(document); }, 0); });
  window.addEventListener('lajt:events-loaded', function(){ setTimeout(function(){ forceGoingLabels(document); }, 0); });
  var observer = new MutationObserver(function(mutations){
    var needsLabels = mutations.some(function(m){ return m.addedNodes && m.addedNodes.length; });
    if (needsLabels) forceGoingLabels(document);
    document.querySelectorAll('.profile-requests-panel.whatsapp-invites').forEach(function(section){ section.remove(); });
  });
  observer.observe(document.body,{childList:true,subtree:true});
})();
;
(function(){
  if (window.__LAJT_20260721_HOME_PERSONAL_AGENDA_V4__) return;
  window.__LAJT_20260721_HOME_PERSONAL_AGENDA_V4__ = true;

  function selectedAgendaState(eventId){
    var key = String(eventId || '');
    var local = (typeof localActions !== 'undefined' && localActions && localActions[key]) || {};
    var going = !!local.going;
    try{ going = going || !!(userRsvpEventIds && userRsvpEventIds.has && userRsvpEventIds.has(key)); }catch(_){ }
    return { going:going, liked:!!local.liked };
  }
  function statusClass(eventId){
    var state = selectedAgendaState(eventId);
    if (state.going && state.liked) return 'plan-both';
    if (state.going) return 'plan-going';
    return 'plan-liked';
  }
  function statusBadges(eventId){
    var state = selectedAgendaState(eventId);
    var html = '';
    if (state.going) html += '<span class="agenda-status-badge going">✓ Going</span>';
    if (state.liked) html += '<span class="agenda-status-badge liked">♥ Liked</span>';
    return html;
  }

   
  getAllCalEvents = function(){
    var source = (typeof getProfileEventSource === 'function') ? getProfileEventSource() : (allEvents || []);
    var upcoming = (typeof upcomingOnly === 'function') ? upcomingOnly(source || []) : (source || []).filter(function(e){
      return e && e.start_time && safeTimeMs(e.start_time,-1) >= Date.now();
    });
    return upcoming
      .filter(function(e){
        if (!e || !e.id || !e.start_time || !safeDateValue(e.start_time)) return false;
        var state = selectedAgendaState(e.id);
        return state.going || state.liked;
      })
      .sort(function(a,b){ return safeTimeMs(a.start_time,0) - safeTimeMs(b.start_time,0); });
  };

   
  calEventClass = function(event){ return statusClass(event && event.id); };

  calMonthEventPill = function(event){
    var cls = statusClass(event && event.id);
    var title = escapeHtml(lajtDisplayTitle(event.title || 'Event').slice(0,18));
    var id = escapeHtml(String(event.id || ''));
    return '<span class="cal-event-dot '+cls+'" onclick="event.stopPropagation();openEventModal(\''+id+'\')" title="'+escapeHtml(lajtDisplayTitle(event.title||''))+'">'+title+'</span>';
  };

  calDayEventCard = function(event){
    var info = attendeeInfo(event.id);
    var key = String(event.id || '');
    var state = selectedAgendaState(key);
    var time = (function(){
      var d = safeDateValue(event.start_time);
      return d ? d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}) : '';
    })();
    return '<div class="card" style="border-radius:18px" onclick="openEventModal(\''+escapeHtml(key)+'\')">'
      +'<div class="card-head" style="padding:12px 14px 8px">'
      +'<div class="avatar" style="border-radius:10px;width:36px;height:36px;font-size:11px">'+escapeHtml((event.category||'LA').slice(0,2).toUpperCase())+'</div>'
      +'<div class="meta-wrap"><div class="org" style="font-size:13px">'+escapeHtml(lajtDisplayTitle(event.title||'Event'))+'</div>'
      +'<div class="meta">'+escapeHtml(time)+' · '+escapeHtml(event.location||'Location TBA')+'</div></div></div>'
      +'<div class="agenda-day-card-status">'+statusBadges(key)+'</div>'
      +'<div style="padding:0 14px 10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
      +'<div class="facepile" style="flex-shrink:0">'+info.faces+'</div><div class="attend-text" style="flex:1">'+escapeHtml(info.text)+'</div>'
      +'<button class="rsvp going-btn'+(state.going?' active':'')+'" style="padding:8px 12px;font-size:12px" onclick="event.stopPropagation();return handleGoing(\''+escapeHtml(key)+'\',this)">'+(state.going?'Going ✓':'Going')+'</button>'
      +'<button class="like-btn'+(state.liked?' active':'')+'" style="padding:8px 12px;font-size:12px" onclick="event.stopPropagation();return handleLike(\''+escapeHtml(key)+'\',this)">'+(state.liked?'Liked':'Like')+'</button>'
      +'</div></div>';
  };

   
  var originalRenderCalMonth = renderCalMonth;
  renderCalMonth = function(){
    originalRenderCalMonth.apply(this, arguments);
    var body = document.getElementById('planBody');
    if (!body || getAllCalEvents().length) return;
    body.innerHTML = '<div class="agenda-personal-empty"><div class="agenda-personal-empty-icon">🗓️</div><div class="agenda-personal-empty-title">Your Agenda is open</div><div class="agenda-personal-empty-copy">Mark an event Going or tap Like from Home, and it will appear here automatically.</div></div>';
  };

   
  var originalOpenEventModal = openEventModal;
  openEventModal = function(eventId){
    var plan = document.getElementById('planView');
    var openedFromAgenda = !!(plan && !plan.classList.contains('hidden'));
    var result = originalOpenEventModal.apply(this, arguments);
    if (openedFromAgenda){
      var content = document.getElementById('eventModalContent');
      var copy = content && content.querySelector('.card-copy');
      var badges = statusBadges(eventId);
      if (copy && badges){
        var band = document.createElement('div');
        band.className = 'agenda-modal-status';
        band.innerHTML = badges;
        copy.insertAdjacentElement('afterend', band);
      }
    }
    return result;
  };

  function syncLabels(){
    var feed = document.querySelector('#tabFeed > span');
    var plan = document.querySelector('#tabPlan > span');
    if (feed) feed.textContent = 'My Network';
    if (plan) plan.textContent = 'Agenda';
    document.getElementById('tabFeed')?.setAttribute('aria-label','My Network');
    document.getElementById('tabPlan')?.setAttribute('aria-label','Agenda');
  }
  syncLabels();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncLabels);
})();
;
(function(){
  if (window.__LAJT_20260721_SOCIAL_HERO_CALENDAR_V3__) return;
  window.__LAJT_20260721_SOCIAL_HERO_CALENDAR_V3__ = true;

  function escapeForJs(v){
    try { return String(v ?? '').replace(/\\/g,'\\\\').replace(/'/g,"\\'"); } catch(_){ return ''; }
  }

  function getEventIdFromCard(card){
    if (!card) return '';
    var btn = card.querySelector('.lajt-plan-btn, .going-btn, .like-btn, .lajt-register-btn, .lajt-details-btn, .lajt-invite-btn');
    var attrs = [];
    if (btn) attrs.push(btn.getAttribute('onclick') || '');
    attrs.push(card.getAttribute('onclick') || '');
    for (var i=0;i<attrs.length;i++){
      var text = String(attrs[i] || '');
      var m = text.match(/(?:handleGoing|openEventModal|openSendToFriend)\('([^']+)'/);
      if (m && m[1]) return m[1];
    }
    return '';
  }

  function attendeeStripHtml(eventId){
    if (!eventId || typeof premiumAttendeeStrip !== 'function') return '';
    try { return premiumAttendeeStrip(eventId, { limit: 6 }); } catch(_) { return ''; }
  }

  function ensureWhosGoing(root){
    (root || document).querySelectorAll('#feed > .card, #monthCalendarEventDrop > .card, #planBody .card').forEach(function(card){
      if (card.querySelector('.premium-attendee-strip')) return;
      var eventId = getEventIdFromCard(card);
      if (!eventId) return;
      var html = attendeeStripHtml(eventId);
      if (!html) return;
      var note = card.querySelector('.lajt-registration-note');
      var facts = card.querySelector('.lajt-event-facts');
      var copy = card.querySelector('.card-copy');
      if (note) note.insertAdjacentHTML('beforebegin', html);
      else if (facts && facts.nextSibling) facts.insertAdjacentHTML('afterend', html);
      else if (copy && copy.nextSibling) copy.insertAdjacentHTML('afterend', html);
      else card.insertAdjacentHTML('beforeend', html);
    });
  }

  function rerenderMonthDrop(){
    try{
      var drop = document.getElementById('monthCalendarEventDrop');
      if (drop && !drop.classList.contains('hidden')) ensureWhosGoing(drop);
    }catch(_){ }
  }

  function boot(){
    ensureWhosGoing(document);
    rerenderMonthDrop();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('lajt:events-rendered', function(){ setTimeout(boot, 20); });
  window.addEventListener('lajt:events-loaded', function(){ setTimeout(boot, 20); });
  document.addEventListener('click', function(ev){
    var t = ev.target;
    if (t && (t.closest('.month-calendar-day') || t.closest('.month-event-picker-btn') || t.closest('.rsvp') || t.closest('.going-btn') || t.closest('.lajt-plan-btn'))){
      setTimeout(boot, 30);
    }
  }, true);

  var mo = new MutationObserver(function(muts){
    var should = muts.some(function(m){ return (m.addedNodes && m.addedNodes.length) || m.type === 'attributes'; });
    if (should) setTimeout(boot, 20);
  });
  mo.observe(document.body, { childList:true, subtree:true, attributes:false });
})();
;
(function(){
  if (window.__LAJT_20260721_AUTH_PROFILE_NETWORK_GOING_V7__) return;
  window.__LAJT_20260721_AUTH_PROFILE_NETWORK_GOING_V7__ = true;

  var authActive = false;
  var authCheckPromise = null;
  var observerTimer = null;

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(v){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(v ?? '')); } catch(_){ }
    return String(v ?? '').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function uuid(v){ return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || '')); }
  function profileName(p){ return safe(function(){ return profileDisplayName(p); }, p && (p.name || p.display_name || p.full_name) || ''); }
  function profilePhoto(p){ return safe(function(){ return profileAvatarUrl(p); }, p && (p.photo_url || p.avatar_url) || ''); }
  function initials(name){ return safe(function(){ return getInitials(name || 'LA'); }, String(name || 'LA').split(/\s+/).map(function(x){return x[0]||'';}).join('').slice(0,2).toUpperCase()); }
  function isMockProfile(p){
    if (!p) return false;
    try { if (typeof isLajtMockUser === 'function' && isLajtMockUser(p)) return true; } catch(_){ }
    var id = String(p.id || p.profile_id || '').toLowerCase();
    var name = String(p.name || p.display_name || p.full_name || '').toLowerCase();
    return /^(mock|demo|hub)[_-]/.test(id) || /\bmock user\b|\bmock preview\b/.test(name) || p.is_mock === true;
  }
  function realProfile(p){ return !!(p && !isMockProfile(p)); }

  function applyAuthClass(){ document.body.classList.toggle('lajt-real-auth', authActive); }
  function setAuthActive(next){
    var changed = authActive !== !!next;
    authActive = !!next;
    window.__lajtRealAuthActive = authActive;
    applyAuthClass();
    if (authActive) purgeMockDirectory();
    ensureProfileTopOrder();
    ensureGoogleDashboardButton();
    ensureNetworkWhatsappInvite();
    scrubAuthenticatedMockUi();
    ensureGoingFooters(document);
    if (changed) setTimeout(function(){
      try { if (typeof renderProfileDashboard === 'function' && currentProfile) renderProfileDashboard(); } catch(_){ }
      try { if (typeof renderNetworkActivitySection === 'function') renderNetworkActivitySection(); } catch(_){ }
      scrubAuthenticatedMockUi();
      ensureGoingFooters(document);
    },40);
  }
  function refreshAuthState(){
    if (authCheckPromise) return authCheckPromise;
    authCheckPromise = (async function(){
      var active = false;
      try{
        var client = await ensureSupabaseClient();
        if (client && client.auth && client.auth.getSession){
          var result = await client.auth.getSession();
          active = !!(result && result.data && result.data.session && result.data.session.user);
        }
      }catch(_){ }
      if (!active){
        try { active = !!(currentProfile && currentProfile.synced && uuid(currentProfile.id) && !isMockProfile(currentProfile)); } catch(_){ }
      }
      setAuthActive(active);
      authCheckPromise = null;
      return active;
    })();
    return authCheckPromise;
  }

  function purgeMockDirectory(){
    if (!authActive) return;
    try{
      Object.keys(profilesById || {}).forEach(function(key){ if (isMockProfile(profilesById[key])) delete profilesById[key]; });
    }catch(_){ }
    try { if (Array.isArray(window.lajtPeopleYouMayKnowCache)) window.lajtPeopleYouMayKnowCache = window.lajtPeopleYouMayKnowCache.filter(realProfile); } catch(_){ }
    try { if (Array.isArray(window.lajtMyFriendsCache)) window.lajtMyFriendsCache = window.lajtMyFriendsCache.filter(realProfile); } catch(_){ }
  }

  function ensureGoogleDashboardButton(){
    var dash = document.getElementById('profileDashboard');
    if (!dash) return;
    var card = document.getElementById('profileGoogleStatusCard');
    if (!card){
      card = document.createElement('div');
      card.id = 'profileGoogleStatusCard';
      card.className = 'profile-google-status-card';
      card.innerHTML = '<div class="profile-google-status-copy"><div class="profile-google-status-title">Google account</div><div class="profile-google-status-sub" id="profileGoogleStatusSub">Securely sync your profile and connections across devices.</div></div><div class="profile-google-status-actions"><button type="button" id="googleProfileDashboardBtn" onclick="return signInWithGoogleProfile()">Continue with Google</button><button type="button" id="googleProfileLogoutBtn" onclick="return signOutGoogleProfile()">Log out</button></div>';
    }
    if (!card.parentNode) dash.appendChild(card);
    var btn = document.getElementById('googleProfileDashboardBtn');
    var logoutBtn = document.getElementById('googleProfileLogoutBtn');
    var sub = document.getElementById('profileGoogleStatusSub');
    var connected = authActive || !!(currentProfile && currentProfile.synced && uuid(currentProfile.id));
    if (btn){
      btn.textContent = connected ? 'Google Connected ✓' : 'Continue with Google';
      btn.disabled = connected;
      btn.classList.toggle('connected', connected);
      btn.onclick = connected ? function(){ return false; } : function(){ return signInWithGoogleProfile(); };
    }
    if (logoutBtn){
      logoutBtn.classList.toggle('visible', connected);
      logoutBtn.disabled = false;
      logoutBtn.onclick = function(){ return signOutGoogleProfile(); };
    }
    if (sub) sub.textContent = connected ? 'Your LAJT profile is securely synced across devices.' : 'Securely sync your profile and connections across devices.';
  }

  function ensureProfileTopOrder(){
    var dash = document.getElementById('profileDashboard');
    if (!dash) return;
    ensureGoogleDashboardButton();
  }

  function ensureNetworkWhatsappInvite(){
    var searchShell = document.getElementById('homeNetworkFriendSearch');
    if (!searchShell) return;
    var card = document.getElementById('homeNetworkWhatsappInvite');
    if (!card){
      card = document.createElement('div');
      card.id = 'homeNetworkWhatsappInvite';
      card.className = 'home-network-whatsapp-invite';
      card.innerHTML = '<div class="home-network-whatsapp-icon" aria-hidden="true">↗</div><div class="home-network-whatsapp-copy"><strong>Invite friends to LAJT</strong><span>Send your personal connection link through WhatsApp.</span></div><button type="button" class="home-network-whatsapp-btn" onclick="return inviteViaWhatsAppFromFindFriends(event)">Invite</button>';
    }
    if (searchShell.nextElementSibling !== card) searchShell.insertAdjacentElement('afterend',card);
  }

  function closestMockUnit(node){
    return node && node.closest && node.closest('.profile-friend-mini-card,.network-row,.lajt-native-person-row,.pending-request-row,.profile-request-row,.lajt-attendee-pill,.premium-attendee-chip,.person-item,.status-card,.hubs-person,.friend-card');
  }
  function scrubAuthenticatedMockUi(){
    if (!authActive) return;
    purgeMockDirectory();
    document.querySelectorAll('[data-lajt-person-id],[data-profile-id],[data-user-id]').forEach(function(el){
      var id = String(el.getAttribute('data-lajt-person-id') || el.getAttribute('data-profile-id') || el.getAttribute('data-user-id') || '').toLowerCase();
      if (/^(mock|demo|hub)[_-]/.test(id)){ var unit=closestMockUnit(el); if(unit) unit.classList.add('lajt-auth-hidden-mock'); }
    });
    document.querySelectorAll('.profile-mock-label').forEach(function(el){ el.classList.add('lajt-auth-hidden-mock'); });
    document.querySelectorAll('body *').forEach(function(el){
      if (el.children.length > 0) return;
      var text = String(el.textContent || '').trim();
      if (!/\bMOCK USER\b|\bMock preview\b/i.test(text)) return;
      var unit = closestMockUnit(el);
      if (el.closest('[data-lajt-example="1"]')) return;
      if (unit) unit.classList.add('lajt-auth-hidden-mock'); else el.classList.add('lajt-auth-hidden-mock');
    });

    var profileMount = document.getElementById('profileFriendsCircleCard');
    if (profileMount){
      var visibleRealCards = Array.from(profileMount.querySelectorAll('.profile-friend-mini-card,.profile-request-row')).filter(function(el){ return !el.classList.contains('lajt-auth-hidden-mock') && !/\bMOCK USER\b|\bMock preview\b/i.test(el.textContent || ''); });
      var realFriendIds = safe(function(){ return getAcceptedFriendIdsForCurrentProfile().filter(function(id){ var p=(profilesById||{})[String(id)]; return p && realProfile(p); }); }, []);
      profileMount.style.display = "";
    }

    document.querySelectorAll('.network-card').forEach(function(card){
      var titleEl = card.querySelector('.network-title');
      var title = String(titleEl && titleEl.textContent || '').toLowerCase();
      if (!title.includes('friends active tonight') && !card.classList.contains('lajt-no-real-friends')) return;
      var list = card.querySelector('.network-list');
      if (!list) return;
      var rows = Array.from(list.querySelectorAll('.network-row'));
      rows.forEach(function(row){ if (/\bMOCK USER\b|\bMock preview\b/i.test(row.textContent || '')) row.classList.add('lajt-auth-hidden-mock'); });
      var realRows = rows.filter(function(row){ return !row.classList.contains('lajt-auth-hidden-mock'); });
      card.classList.toggle('lajt-no-real-friends', realRows.length === 0);
      if (realRows.length === 0 && titleEl && titleEl.textContent !== 'Your network tonight') titleEl.textContent = 'Your network tonight';
    });
  }

  var originalMockFriends = window.lajtMockFriendProfiles || (typeof lajtMockFriendProfiles === 'function' ? lajtMockFriendProfiles : null);
  if (typeof originalMockFriends === 'function'){
    window.lajtMockFriendProfiles = lajtMockFriendProfiles = function(){ return authActive ? [] : originalMockFriends.apply(this,arguments); };
  }
  var originalSuggested = window.getSuggestedFriendProfiles || (typeof getSuggestedFriendProfiles === 'function' ? getSuggestedFriendProfiles : null);
  if (typeof originalSuggested === 'function'){
    window.getSuggestedFriendProfiles = getSuggestedFriendProfiles = function(){
      var rows = originalSuggested.apply(this,arguments) || [];
      return authActive ? rows.filter(realProfile) : rows;
    };
  }

  function eventIdFromCard(card){
    if (!card) return '';
    var attrs = [];
    ['onclick','data-event-id','data-id'].forEach(function(a){ attrs.push(card.getAttribute(a) || ''); });
    card.querySelectorAll('[onclick],[data-event-id]').forEach(function(el){ attrs.push(el.getAttribute('onclick') || el.getAttribute('data-event-id') || ''); });
    for (var i=0;i<attrs.length;i++){
      var text = String(attrs[i] || '');
      var m = text.match(/(?:handleGoing|openEventModal|openSendToFriend|handleLike|handleSaveEvent)\('([^']+)'/);
      if (m && m[1]) return m[1];
      if (/^[0-9a-z_-]{6,}$/i.test(text) && !/^javascript/i.test(text)) return text;
    }
    return '';
  }
  function attendeeProfiles(eventId){
    var ids = safe(function(){ return Array.from(new Set((((countsByEvent || {})[String(eventId)] || {}).profileIds || []).map(String))); }, []);
    return ids.map(function(id){ return safe(function(){ return profilesById[String(id)]; }, null); }).filter(function(p){ return p && (!authActive || realProfile(p)); });
  }
  function goingFooterData(eventId){
    var profiles = attendeeProfiles(eventId);
    var total = safe(function(){ return Number(((countsByEvent || {})[String(eventId)] || {}).rsvps || profiles.length || 0); }, profiles.length);
    var visible = profiles.slice(0,4);
    var names = visible.map(profileName).filter(Boolean);
    var signature = [String(eventId),String(total),profiles.map(function(p){return String(p.id||profileName(p)||'');}).join(',')].join('|');
    var faces = visible.map(function(p){
      var name = profileName(p) || 'LAJT member';
      var photo = profilePhoto(p);
      return '<span class="lajt-going-footer-face">'+(photo ? '<img src="'+esc(photo)+'" alt="'+esc(name)+'">' : esc(initials(name)))+'</span>';
    }).join('');
    var text = names.length
      ? names.slice(0,2).join(', ')+(profiles.length>2 ? ' + '+(profiles.length-2)+' more' : '')
      : (total>0 ? total+' LAJT member'+(total===1?'':'s')+' marked Going' : 'No LAJT friends marked Going yet');
    var html = '<div class="lajt-going-footer" data-going-event-id="'+esc(eventId)+'" data-going-signature="'+esc(signature)+'" onclick="event.stopPropagation()"><div class="lajt-going-footer-head"><span class="lajt-going-footer-label">Who’s going</span><span class="lajt-going-footer-count">'+(total>0 ? total+' going' : 'Be the first')+'</span></div><div class="lajt-going-footer-body">'+(faces ? '<div class="lajt-going-footer-faces">'+faces+'</div>' : '')+'<div class="lajt-going-footer-text'+(faces?'':' lajt-going-footer-empty')+'">'+esc(text)+'</div></div></div>';
    return { html:html, signature:signature };
  }
  function standardEventCards(root){
    return Array.from((root || document).querySelectorAll('#feed > .card,#monthCalendarEventDrop > .card,#planBody .card,.tonight-list > .card,.featured-tonight-card'));
  }
  function ensureGoingFooters(root){
    standardEventCards(root).forEach(function(card){
      var id = eventIdFromCard(card);
      if (!id) return;
      var existing = card.querySelector(':scope > .lajt-going-footer');
      var data = goingFooterData(id);
      if (existing){
        if (existing.getAttribute('data-going-signature') === data.signature) return;
        existing.outerHTML = data.html;
        return;
      }
      card.insertAdjacentHTML('beforeend',data.html);
    });
  }

  function wrapRenderer(name, after){
    try{
      var original = window[name];
      if (typeof original !== 'function' || original.__lajtV7Wrapped) return;
      var wrapped = function(){
        var result = original.apply(this,arguments);
        Promise.resolve(result).finally(function(){ setTimeout(after,0); });
        return result;
      };
      wrapped.__lajtV7Wrapped = true;
      window[name] = wrapped;
      try { eval(name+' = window[name]'); } catch(_){ }
    }catch(_){ }
  }
  wrapRenderer('renderProfileDashboard',function(){ ensureProfileTopOrder(); ensureGoogleDashboardButton(); scrubAuthenticatedMockUi(); });
  wrapRenderer('renderProfileFriendsCircleCard',scrubAuthenticatedMockUi);
  wrapRenderer('renderNetworkActivitySection',function(){ scrubAuthenticatedMockUi(); ensureNetworkWhatsappInvite(); });
  wrapRenderer('renderNetworkTab',scrubAuthenticatedMockUi);
  wrapRenderer('renderFeed',function(){ scrubAuthenticatedMockUi(); ensureGoingFooters(document); });
  wrapRenderer('renderCalMonth',function(){ ensureGoingFooters(document); });

  var originalSetGoogle = window.setGoogleButtonState || (typeof setGoogleButtonState === 'function' ? setGoogleButtonState : null);
  if (typeof originalSetGoogle === 'function'){
    window.setGoogleButtonState = setGoogleButtonState = function(state){
      var result = originalSetGoogle.apply(this,arguments);
      if (state === 'connected') setAuthActive(true);
      ensureGoogleDashboardButton();
      return result;
    };
  }

  function settle(){
    ensureProfileTopOrder();
    ensureGoogleDashboardButton();
    ensureNetworkWhatsappInvite();
    scrubAuthenticatedMockUi();
    ensureGoingFooters(document);
    refreshAuthState();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',settle); else settle();
  ['lajt:events-rendered','lajt:events-loaded','lajt:profile-rendered'].forEach(function(name){ window.addEventListener(name,function(){ setTimeout(settle,25); }); });
  window.addEventListener('pageshow',function(){ setTimeout(settle,25); });
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) setTimeout(settle,25); });

  try{
    ensureSupabaseClient().then(function(client){
      if (client && client.auth && client.auth.onAuthStateChange){
        client.auth.onAuthStateChange(function(event,session){ setAuthActive(!!(session && session.user)); });
      }
    }).catch(function(){});
  }catch(_){ }

  var observer = new MutationObserver(function(mutations){
    if (!mutations.some(function(m){ return m.addedNodes && m.addedNodes.length; })) return;
    clearTimeout(observerTimer);
    observerTimer = setTimeout(function(){
      ensureProfileTopOrder();
      ensureGoogleDashboardButton();
      ensureNetworkWhatsappInvite();
      scrubAuthenticatedMockUi();
      ensureGoingFooters(document);
    },35);
  });
  observer.observe(document.body,{childList:true,subtree:true});
})();
;
(function(){
  if (window.__LAJT_20260721_AUTH_MOCK_PURGE_PEOPLE_BADGES_V8__) return;
  window.__LAJT_20260721_AUTH_MOCK_PURGE_PEOPLE_BADGES_V8__ = true;

  var MOCK_IDS = new Set([
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    '55555555-5555-4555-8555-555555555555'
  ]);
  var MOCK_NAMES = new Set([
    'sarah klein','david bar','maya tal','maya tel','rachel ben-ami','noah ezra',
    'eli rosen','daniel r.','daniel levy','jackie cohen','maya cohen','sarah b.'
  ]);
  var authWasActive = false;
  var authResetDone = false;
  var scrubTimer = null;

  function safe(fn, fallback){ try{return fn();}catch(_){return fallback;} }
  function normalizeName(v){
    return String(v || '').replace(/\s*[·|-]\s*mock user.*$/i,'').replace(/\s+/g,' ').trim().toLowerCase();
  }
  function profileName(p){
    return normalizeName(p && (p.display_name || p.full_name || p.name || p.actor_display_name || p.actor_full_name || p.actor_name));
  }
  function isMockId(v){
    var id=String(v||'').toLowerCase();
    return MOCK_IDS.has(id) || /^(mock|demo|hub)[_-]/.test(id);
  }
  function isKnownMock(p){
    if (!p) return false;
    var id=p.id || p.profile_id || p.actor_profile_id || p.user_id;
    var name=profileName(p);
    return isMockId(id) || MOCK_NAMES.has(name) || p.is_mock===true || p.mock===true || /\bmock user\b|\bmock preview\b/i.test(String(p.display_name||p.full_name||p.name||''));
  }
  function isAuthenticated(){
    return !!(window.__lajtRealAuthActive || document.body.classList.contains('lajt-real-auth') || safe(function(){return currentProfile && currentProfile.synced && /^[0-9a-f-]{36}$/i.test(currentProfile.id);},false));
  }

  function purgeMockRuntimeData(){
    if (!isAuthenticated()) return;
    safe(function(){
      Object.keys(profilesById || {}).forEach(function(id){ if(isKnownMock(profilesById[id]) || isMockId(id)) delete profilesById[id]; });
    });
    safe(function(){ window.lajtPeopleYouMayKnowCache=(window.lajtPeopleYouMayKnowCache||[]).filter(function(p){return !isKnownMock(p);}); });
    safe(function(){ window.lajtMyFriendsCache=(window.lajtMyFriendsCache||[]).filter(function(p){return !isKnownMock(p);}); });
    safe(function(){ friendRequestsCache=(friendRequestsCache||[]).filter(function(r){return !isMockId(r.from_profile_id)&&!isMockId(r.to_profile_id);}); });
    safe(function(){ acceptedFriendshipsCache=(acceptedFriendshipsCache||[]).filter(function(r){return !r.is_mock&&!isMockId(r.user_a)&&!isMockId(r.user_b);}); });
    safe(function(){
      conversationsCache=(conversationsCache||[]).filter(function(c){return !c.is_mock&&!isMockId(c.id)&&!isMockId(c.user_a)&&!isMockId(c.user_b);});
      Object.keys(messagesByConversation||{}).forEach(function(id){
        if(isMockId(id)||String(id).indexOf('mock_conv_')===0){ delete messagesByConversation[id]; return; }
        messagesByConversation[id]=(messagesByConversation[id]||[]).filter(function(m){return !m.is_mock&&!isMockId(m.sender_id);});
      });
    });
  }

  function cardContainsMock(card){
    if (!card) return false;
    var explicitIds=[];
    card.querySelectorAll('[data-profile-id],[data-user-id],[data-lajt-person-id]').forEach(function(el){
      explicitIds.push(el.getAttribute('data-profile-id')||el.getAttribute('data-user-id')||el.getAttribute('data-lajt-person-id')||'');
    });
    if(explicitIds.some(isMockId)) return true;
    var nameEl=card.querySelector('.premium-activity-name,.fb-post-name,.network-name,.profile-friend-name,.lajt-attendee-name,.premium-attendee-name,.pending-request-name');
    var name=normalizeName(nameEl ? nameEl.textContent : '');
    if(MOCK_NAMES.has(name)) return true;
    var text=String(card.textContent||'');
    if(/\bMOCK USER\b|\bMock preview\b/i.test(text)) return true;
    return false;
  }

  function scrubMockDom(){
    if (!isAuthenticated()) return;
    purgeMockRuntimeData();
    document.querySelectorAll('.premium-activity-card,.fb-activity-row,.network-row,.profile-friend-mini-card,.profile-request-row,.lajt-native-person-row,.premium-attendee-chip,.lajt-attendee-pill,.pending-request-row').forEach(function(card){
      if(card.dataset.lajtExample === "1") return;
      if(cardContainsMock(card)) card.classList.add('lajt-auth-hidden-mock');
    });

    document.querySelectorAll('.premium-activity-list,.fb-activity-list,.network-list').forEach(function(list){
      var visible=Array.from(list.children).filter(function(el){return !el.classList.contains('lajt-auth-hidden-mock');});
      if(!visible.length && !list.querySelector('.lajt-auth-real-empty')){
        var empty=document.createElement('div');
        empty.className='lajt-auth-real-empty fb-empty-social';
        empty.innerHTML='<strong>Real community activity will appear here.</strong><br>Add friends or mark an event Going to start your live network feed.';
        list.appendChild(empty);
      }
    });
  }

  function repairPeopleEmptyState(){
    document.querySelectorAll('#profileDashboard .lajt-native-discovery-card[data-lajt-native-card="people"]').forEach(function(card){
      card.classList.add('lajt-profile-people-v2');
      var list=card.querySelector('.lajt-native-people-list');
      if(!list) return;
      var rows=Array.from(list.querySelectorAll('.lajt-native-person-row'));
      rows.forEach(function(row){
        var main=row.querySelector('.lajt-native-person-main');
        var action=row.querySelector('.lajt-native-add-btn');
        var avatar=row.querySelector('.lajt-native-person-avatar');
        var txt=String(row.textContent||'').toLowerCase();
        var empty=!action&&!avatar && (/no real profiles|no matching real profiles|loading real lajt profiles|search will retry|no profiles to show/.test(txt));
        if(!empty){ row.classList.remove('lajt-auth-empty-person-row'); return; }
        row.classList.add('lajt-auth-empty-person-row');
        if(main){
          var searching=/matching/.test(txt);
          var loading=/loading/.test(txt);
          var title=loading?'Loading LAJT profiles…':(searching?'No matching people':'No profiles to show yet');
          var detail=loading?'This should only take a moment.':(searching?'Try another name or neighborhood.':'Search by name or neighborhood, or check back as more members join.');
          main.innerHTML='<span><span class="lajt-auth-empty-person-icon" aria-hidden="true">👥</span><strong>'+title+'</strong><em>'+detail+'</em></span>';
        }
      });
    });
  }

  function clearDemoNotificationAndMessageState(){
    if (!isAuthenticated()) return;
    safe(function(){ localNotifications=[]; saveLocalNotifications(); });
    safe(function(){ friendActivityLog=(friendActivityLog||[]).filter(function(item){return !item.is_mock&&!isMockId(item.profile_id)&&!isMockId(item.actor_profile_id);}); saveFriendActivityLog(); });
    safe(function(){
      conversationsCache=(conversationsCache||[]).filter(function(c){return !c.is_mock&&!String(c.id||'').startsWith('mock_conv_');});
      Object.keys(messagesByConversation||{}).forEach(function(id){
        if(String(id).startsWith('mock_conv_')) delete messagesByConversation[id];
        else messagesByConversation[id]=(messagesByConversation[id]||[]).filter(function(m){return !m.is_mock;});
      });
    });
    safe(function(){ localStorage.removeItem('livefeed_notifications_v1'); });
    syncHeaderBadges();
  }

  function setBadge(id,count){
    var el=document.getElementById(id);
    if(!el) return;
    var n=Math.max(0,Number(count||0));
    el.textContent=String(n);
    el.setAttribute('data-count',String(n));
    el.classList.toggle('visible',n>0);
    el.style.display=n>0?'':'none';
  }
  function realUnreadMessages(){
    return safe(function(){
      var me=String(currentProfile&&currentProfile.id||'');
      var count=0;
      Object.keys(messagesByConversation||{}).forEach(function(id){
        if(String(id).startsWith('mock_conv_')) return;
        (messagesByConversation[id]||[]).forEach(function(m){ if(!m.is_mock&&String(m.sender_id)!==me&&!m.read_at) count++; });
      });
      return count;
    },0);
  }
  function realUnreadNotifications(){
    return safe(function(){
      var durable=(durableNotifications||[]).filter(function(n){return !n.read_at&&!n.is_mock;}).length;
      var org=(orgEventNotifications||[]).filter(function(n){return !n.read_at&&!n.is_mock;}).length;
      return durable+org;
    },0);
  }
  function syncHeaderBadges(){
    if(!isAuthenticated()) return;
    setBadge('messagesHeaderDot',realUnreadMessages());
    setBadge('notifDot',realUnreadNotifications());
  }

  function afterAuthSettled(){
    if(!isAuthenticated()) return;
    purgeMockRuntimeData();
    if(!authResetDone){ clearDemoNotificationAndMessageState(); authResetDone=true; }
    scrubMockDom();
    repairPeopleEmptyState();
    syncHeaderBadges();
    setTimeout(function(){ scrubMockDom(); repairPeopleEmptyState(); syncHeaderBadges(); },80);
    setTimeout(function(){ scrubMockDom(); repairPeopleEmptyState(); syncHeaderBadges(); },500);
  }

   
  var originalMockSeed=window.ensureMockMessagingDemoData || safe(function(){return ensureMockMessagingDemoData;},null);
  if(typeof originalMockSeed==='function'){
    window.ensureMockMessagingDemoData=ensureMockMessagingDemoData=function(){
      if(isAuthenticated()) return false;
      return originalMockSeed.apply(this,arguments);
    };
  }

   
  var originalActivityBuilder=window.fbHomeBuildActivity || safe(function(){return fbHomeBuildActivity;},null);
  if(typeof originalActivityBuilder==='function'){
    window.fbHomeBuildActivity=fbHomeBuildActivity=function(){
      var rows=originalActivityBuilder.apply(this,arguments)||[];
      return isAuthenticated()?rows.filter(function(r){return !r.isMock&&!isKnownMock(r.profile||{})&&!isMockId(r.actor_profile_id);}):rows;
    };
  }

  function wrapRender(name){
    var original=window[name];
    if(typeof original!=='function'||original.__lajtV8Wrapped) return;
    var wrapped=function(){
      var result=original.apply(this,arguments);
      Promise.resolve(result).finally(function(){setTimeout(function(){scrubMockDom();repairPeopleEmptyState();syncHeaderBadges();},0);});
      return result;
    };
    wrapped.__lajtV8Wrapped=true;
    window[name]=wrapped;
    safe(function(){eval(name+' = window[name]');});
  }
  ['renderFacebookInspiredHome','renderProfileDashboard','renderProfileFriendsCircleCard','renderNetworkActivitySection','renderNetworkTab','renderNotificationPanel','renderConversationsList'].forEach(wrapRender);

  function checkAuthTransition(){
    var active=isAuthenticated();
    if(active&&!authWasActive) afterAuthSettled();
    authWasActive=active;
    if(active){scrubMockDom();repairPeopleEmptyState();syncHeaderBadges();}
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',checkAuthTransition); else checkAuthTransition();
  window.addEventListener('pageshow',function(){setTimeout(checkAuthTransition,25);});
  ['lajt:profile-rendered','lajt:events-rendered','lajt:events-loaded'].forEach(function(name){window.addEventListener(name,function(){setTimeout(checkAuthTransition,25);});});

  safe(function(){
    ensureSupabaseClient().then(function(client){
      if(client&&client.auth&&client.auth.onAuthStateChange){
        client.auth.onAuthStateChange(function(event,session){
          if(event==='SIGNED_OUT'){ authResetDone=false; authWasActive=false; }
          if(session&&session.user){
            document.body.classList.add('lajt-real-auth');
            window.__lajtRealAuthActive=true;
            afterAuthSettled();
          }
        });
      }
    });
  });

  var observer=new MutationObserver(function(mutations){
    if(!mutations.some(function(m){return m.addedNodes&&m.addedNodes.length;})) return;
    clearTimeout(scrubTimer);
    scrubTimer=setTimeout(function(){scrubMockDom();repairPeopleEmptyState();syncHeaderBadges();},30);
  });
  observer.observe(document.body,{childList:true,subtree:true});
})();
;
(function(){
  if (window.__LAJT_20260721_FRESH_CALENDAR_LOAD_V8__) return;
  window.__LAJT_20260721_FRESH_CALENDAR_LOAD_V8__ = true;

  var baseLoadEvents = (typeof loadEvents === 'function') ? loadEvents : window.loadEvents;
  if (typeof baseLoadEvents !== 'function') return;

  async function renderFreshCalendarSurfaces(){
    try{
      if (typeof window.renderCommunityFeedDayPills === 'function') {
        window.renderCommunityFeedDayPills();
      }
      var selected = String(window.__lajtMonthCalendarSelectedDay || '');
      if (selected && typeof window.lajtSelectMonthDay === 'function') {
        window.lajtSelectMonthDay(selected);
      }
      try{ window.dispatchEvent(new CustomEvent('lajt:calendar-fresh')); }catch(_){ }
    }catch(err){
      console.warn('Fresh calendar render skipped safely', err);
    }
  }

  async function freshLoadEvents(){
    var result = await baseLoadEvents.apply(this, arguments);
    await renderFreshCalendarSurfaces();
    return result;
  }
  freshLoadEvents.__lajtFreshCalendarV8 = true;

   
   
   
  try{ loadEvents = freshLoadEvents; }catch(_){ }
  window.loadEvents = freshLoadEvents;
  window._refreshLiveEvents = async function(){
    try{ clearLajtLiveFeedError(); }catch(_){ }
    try{ renderFeedSkeleton(); }catch(_){ }
    return freshLoadEvents();
  };

  async function refreshRestoredPage(){
     
     
    var attempts = 0;
    while (window.lajtLiveFeedInFlight && attempts < 120) {
      await new Promise(function(resolve){ setTimeout(resolve, 100); });
      attempts++;
    }
    return freshLoadEvents();
  }

  window.addEventListener('pageshow', function(event){
    if (event && event.persisted) refreshRestoredPage().catch(function(err){
      console.warn('Fresh Supabase refresh after page restore failed', err);
    });
  });
})();
;
(function(){
  if (window.__LAJT_20260721_AUTH_NETWORK_SEARCH_V9__) return;
  window.__LAJT_20260721_AUTH_NETWORK_SEARCH_V9__ = true;

  var confirmedUserId = '';
  var authReady = false;
  var searchTimer = null;
  var searchSeq = 0;
  var profileRealtimeChannel = null;
  var observerTimer = null;

  var MOCK_IDS = new Set([
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    '55555555-5555-4555-8555-555555555555'
  ]);
  var MOCK_NAMES = new Set([
    'maya tel','maya tal','noah ezra','david bar','jackie cohen',
    'rachel ben-ami','eli rosen','daniel r.','daniel levy','maya cohen','sarah b.',
    'sarah klein','sarah m.'
  ]);

  function safe(fn,fallback){try{return fn();}catch(_){return fallback;}}
  function esc(v){
    try{if(typeof escapeHtml==='function')return escapeHtml(String(v??''));}catch(_){}
    return String(v??'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }
  function uuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));}
  function normalizedName(v){return String(v||'').replace(/\s*[·|-]\s*mock user.*$/i,'').replace(/\s+/g,' ').trim().toLowerCase();}
  function profileName(p){return String((p&&(p.display_name||p.full_name||p.name))||'Community member');}
  function profilePhoto(p){return String((p&&(p.photo_url||p.avatar_url||p.picture))||'');}
  function profileHood(p){return String((p&&(p.neighborhood||p.region||p.city))||'Los Angeles');}
  function isMockId(v){var id=String(v||'').toLowerCase();return MOCK_IDS.has(id)||/^(mock|demo|hub)[_-]/.test(id);}
  function isMockProfile(p){
    if(!p)return false;
    var name=normalizedName(profileName(p));
    return isMockId(p.id||p.profile_id||p.actor_profile_id||p.user_id)||MOCK_NAMES.has(name)||p.is_mock===true||p.mock===true||p.demo===true||/\bmock user\b|\bmock preview\b/i.test(profileName(p));
  }
  function currentUuid(){
    var id=String(safe(function(){return currentProfile&&currentProfile.id;},'')||confirmedUserId||'');
    return uuid(id)&&!isMockId(id)?id:'';
  }
  function isAuthenticated(){return authReady||!!currentUuid()||document.body.classList.contains('lajt-real-auth');}

  async function confirmAuth(){
    var id='';
    try{
      var client=await ensureSupabaseClient();
      if(client&&client.auth){
        var sessionResult=await client.auth.getSession();
        id=String(sessionResult&&sessionResult.data&&sessionResult.data.session&&sessionResult.data.session.user&&sessionResult.data.session.user.id||'');
        if(!id&&client.auth.getUser){
          var userResult=await client.auth.getUser();
          id=String(userResult&&userResult.data&&userResult.data.user&&userResult.data.user.id||'');
        }
      }
    }catch(err){console.warn('LAJT auth verification retrying',err);}
    if(!id)id=currentUuid();
    authReady=!!(uuid(id)&&!isMockId(id));
    confirmedUserId=authReady?id:'';
    document.body.classList.toggle('lajt-auth-v9',authReady);
    if(authReady){
      document.body.classList.add('lajt-real-auth');
      window.__lajtRealAuthActive=true;
      purgeAuthenticatedMockData();
      hardenAuthenticatedScreens();
      syncUnreadBadges();
      bindLiveProfileSearch();
      subscribeProfileDirectory();
    }
    return authReady;
  }

  function acceptedRealFriendIds(){
    var me=currentUuid();
    var ids=[];
    safe(function(){
      if(typeof getAcceptedFriendIdsForCurrentProfile==='function')ids=ids.concat(getAcceptedFriendIdsForCurrentProfile()||[]);
    },null);
    safe(function(){
      (acceptedFriendshipsCache||[]).forEach(function(r){
        if(r.is_mock)return;
        var a=String(r.user_a||r.profile_id_a||r.profile_a_id||'');
        var b=String(r.user_b||r.profile_id_b||r.profile_b_id||'');
        if(a===me&&b)ids.push(b);else if(b===me&&a)ids.push(a);
      });
    },null);
    return Array.from(new Set(ids.map(String))).filter(function(id){
      if(!uuid(id)||isMockId(id))return false;
      var p=safe(function(){return profilesById&&profilesById[id];},null);
      return !p||!isMockProfile(p);
    });
  }

  function purgeAuthenticatedMockData(){
    if(!isAuthenticated())return;
    safe(function(){
      Object.keys(profilesById||{}).forEach(function(id){if(isMockId(id)||isMockProfile(profilesById[id]))delete profilesById[id];});
    });
    safe(function(){window.lajtPeopleYouMayKnowCache=(window.lajtPeopleYouMayKnowCache||[]).filter(function(p){return !isMockProfile(p);});});
    safe(function(){window.lajtMyFriendsCache=(window.lajtMyFriendsCache||[]).filter(function(p){return !isMockProfile(p);});});
    safe(function(){friendRequestsCache=(friendRequestsCache||[]).filter(function(r){return !r.is_mock&&!isMockId(r.from_profile_id)&&!isMockId(r.to_profile_id);});});
    safe(function(){acceptedFriendshipsCache=(acceptedFriendshipsCache||[]).filter(function(r){return !r.is_mock&&!isMockId(r.user_a)&&!isMockId(r.user_b);});});
    safe(function(){
      friendActivityLog=(friendActivityLog||[]).filter(function(x){
        var n=normalizedName(x&&x.body);
        return !x.is_mock&&!isMockId(x.profile_id)&&!isMockId(x.actor_profile_id)&&!Array.from(MOCK_NAMES).some(function(name){return n.indexOf(name)>=0;});
      });
      if(typeof saveFriendActivityLog==='function')saveFriendActivityLog();
    });
    safe(function(){
      conversationsCache=(conversationsCache||[]).filter(function(c){return !c.is_mock&&!String(c.id||'').startsWith('mock_conv_')&&!isMockId(c.user_a)&&!isMockId(c.user_b);});
      Object.keys(messagesByConversation||{}).forEach(function(id){
        if(String(id).startsWith('mock_conv_')||isMockId(id)){delete messagesByConversation[id];return;}
        messagesByConversation[id]=(messagesByConversation[id]||[]).filter(function(m){return !m.is_mock&&!isMockId(m.sender_id);});
      });
    });
    safe(function(){localStorage.removeItem('livefeed_friend_activity_v1');});
  }

  function allowedNetworkNames(){
    var ids=acceptedRealFriendIds();
    var names=new Set();
    var me=safe(function(){return currentProfile;},null);
    if(me&&!isMockProfile(me))names.add(normalizedName(profileName(me)));
    ids.forEach(function(id){
      var p=safe(function(){return profilesById&&profilesById[id];},null);
      if(p&&!isMockProfile(p))names.add(normalizedName(profileName(p)));
    });
    return names;
  }

  function emptyNetworkHtml(){
    return '<div class="lajt-v9-empty-network"><strong>Your network activity will appear here.</strong>Add friends and interact with events to start your private LAJT social feed.</div>';
  }

  function filterCommunityFeedToActualNetwork(){
    if(!isAuthenticated())return;
    var mount=document.getElementById('facebookInspiredHome');
    if(!mount)return;
    var allowed=allowedNetworkNames();
    var list=mount.querySelector('.premium-activity-list,.fb-activity-list');
    if(!list)return;
    Array.from(list.querySelectorAll('.premium-activity-card,.fb-activity-row')).forEach(function(card){
      var nameEl=card.querySelector('.premium-activity-name,.fb-post-name');
      var name=normalizedName(nameEl&&nameEl.textContent||'');
      var shouldKeep=name&&allowed.has(name)&&!MOCK_NAMES.has(name)&&!/\bmock user\b|\bmock preview\b/i.test(card.textContent||'');
      if(!shouldKeep)card.remove();
    });
    if(!list.querySelector('.premium-activity-card,.fb-activity-row')&&!list.querySelector('.lajt-v9-empty-network'))list.innerHTML=emptyNetworkHtml();
    var chip=mount.querySelector('.premium-feed-chip');
    if(chip)chip.textContent='● Your network';
  }

  function filterFriendsActiveTonight(){
    if(!isAuthenticated())return;
    var allowed=allowedNetworkNames();
    document.querySelectorAll('.network-card').forEach(function(card){
      var title=normalizedName(card.querySelector('.network-title')&&card.querySelector('.network-title').textContent||'');
      if(title.indexOf('friends active tonight')<0&&title.indexOf('your network tonight')<0)return;
      var list=card.querySelector('.network-list');
      if(!list)return;
      if(list.querySelector('.lajt-v9-real-empty'))return;
      Array.from(list.querySelectorAll('.network-row')).forEach(function(row){
        var name=normalizedName(row.querySelector('h4,.network-name,.pending-request-name')&&row.querySelector('h4,.network-name,.pending-request-name').textContent||'');
        if(!name||!allowed.has(name)||MOCK_NAMES.has(name))row.remove();
      });
      if(!list.querySelector('.network-row'))list.innerHTML='<div class="network-item lajt-v9-real-empty"><div class="network-copy"><h4>No friends active tonight yet</h4><p>Add real LAJT friends to see what they are going to.</p></div></div>';
    });
  }

  function removeMockDomEverywhere(){
    if(!isAuthenticated())return;
    var selectors='.premium-activity-card,.fb-activity-row,.network-row,.profile-friend-mini-card,.profile-request-row,.lajt-native-person-row,.premium-attendee-chip,.lajt-attendee-pill,.pending-request-row,.friend-card,.hubs-person';
    document.querySelectorAll(selectors).forEach(function(node){
      if(node.dataset.lajtExample === '1')return;
      var text=String(node.textContent||'');
      var nameEl=node.querySelector('.premium-activity-name,.fb-post-name,.network-name,.profile-friend-name,.pending-request-name,strong,h4');
      var name=normalizedName(nameEl&&nameEl.textContent||'');
      var ids=[];
      node.querySelectorAll('[data-profile-id],[data-user-id],[data-lajt-person-id]').forEach(function(el){ids.push(el.getAttribute('data-profile-id')||el.getAttribute('data-user-id')||el.getAttribute('data-lajt-person-id')||'');});
      if(/\bmock user\b|\bmock preview\b/i.test(text)||MOCK_NAMES.has(name)||ids.some(isMockId))node.remove();
    });
  }

  function realUnreadMessageCount(){
    var me=currentUuid();
    var count=0;
    safe(function(){
      Object.keys(messagesByConversation||{}).forEach(function(id){
        if(String(id).startsWith('mock_conv_'))return;
        (messagesByConversation[id]||[]).forEach(function(m){if(!m.is_mock&&String(m.sender_id||'')!==me&&!m.read_at)count++;});
      });
    });
    return count;
  }
  function setHeaderBadge(id,count){
    var el=document.getElementById(id);if(!el)return;
    var n=Math.max(0,Number(count||0));
    el.textContent=String(n);el.dataset.count=String(n);el.classList.toggle('visible',n>0);el.style.display=n>0?'':'none';
  }
  function syncUnreadBadges(){
    if(!isAuthenticated())return;
    var count=realUnreadMessageCount();
    setHeaderBadge('messagesHeaderDot',count);
    document.querySelectorAll('.network-card,.messages-card,.profile-card').forEach(function(card){
      var title=normalizedName(card.querySelector('.network-title,h2,h3')&&card.querySelector('.network-title,h2,h3').textContent||'');
      if(title.indexOf('messages')<0)return;
      Array.from(card.querySelectorAll('span')).forEach(function(span){
        if(/\bunread\b/i.test(span.textContent||'')){
          span.textContent=count+' unread';
          span.classList.toggle('lajt-v9-zero-unread',count===0);
          if(count===0)span.style.display='none';
        }
      });
    });
  }

  function hardenAuthenticatedScreens(){
    if(!isAuthenticated())return;
    purgeAuthenticatedMockData();
    removeMockDomEverywhere();
    filterCommunityFeedToActualNetwork();
    filterFriendsActiveTonight();
    syncUnreadBadges();
  }

  function initials(name){return String(name||'LA').trim().split(/\s+/).map(function(x){return x[0]||'';}).join('').slice(0,2).toUpperCase()||'LA';}
  function friendState(id){return safe(function(){return typeof getFriendStateForProfile==='function'?getFriendStateForProfile(id):'none';},'none');}
  function friendButton(p){
    var state=friendState(p.id);
    if(state==='friends')return '<button type="button" class="home-network-friend-action friends" disabled>Friends</button>';
    if(state==='outgoing_pending')return '<button type="button" class="home-network-friend-action requested" disabled>Request sent</button>';
    return '<button type="button" class="home-network-friend-action" onclick="return window.lajtNativeAddFriend ? window.lajtNativeAddFriend(event,\''+esc(p.id)+'\') : false">Add</button>';
  }
  function normalizeProfile(p){
    return Object.assign({},p,{
      id:String(p&&p.id||''),
      name:profileName(p),
      photo_url:profilePhoto(p),
      neighborhood:profileHood(p),
      bio:String(p&&p.bio||'LAJT community member')
    });
  }
  function uniqueProfiles(rows){
    var map=new Map();
    (rows||[]).forEach(function(raw){
      var p=normalizeProfile(raw);
      if(!p.id||p.id===currentUuid()||isMockProfile(p))return;
      map.set(p.id,Object.assign({},map.get(p.id)||{},p));
    });
    return Array.from(map.values()).slice(0,12);
  }
  function renderSearchResults(rows,message){
    var mount=document.getElementById('homeNetworkFriendSearchResults');
    if(!mount)return;
    if(!rows||!rows.length){mount.innerHTML='<div class="lajt-v9-search-status">'+esc(message||'No matching real LAJT users found.')+'</div>';return;}
    mount.innerHTML=rows.map(function(p){
      var photo=p.photo_url?'<div class="home-network-friend-avatar"><img src="'+esc(p.photo_url)+'" alt=""></div>':'<div class="home-network-friend-avatar">'+esc(initials(p.name))+'</div>';
      return '<div class="home-network-friend-result" data-profile-id="'+esc(p.id)+'"><button type="button" class="home-network-friend-main" onclick="return window.lajtOpenPersonCard ? window.lajtOpenPersonCard(event,\''+esc(p.id)+'\',\'Network search\') : false">'+photo+'<span class="home-network-friend-copy"><strong>'+esc(p.name)+'</strong><span>'+esc(p.neighborhood)+' · '+esc(p.bio)+'</span></span></button>'+friendButton(p)+'</div>';
    }).join('');
  }

  async function directProfileSearch(query){
    var q=String(query||'').trim();
    if(!q)return [];
    var client=await ensureSupabaseClient();
    if(!client||!client.from)throw new Error('Supabase unavailable');
    var rows=await lajtV72Directory(client,q,24);
    return uniqueProfiles(rows);
  }

  async function runLiveSearch(query){
    var q=String(query||'').trim();
    var seq=++searchSeq;
    if(!q){renderSearchResults([], 'Start typing to find real Google-authenticated LAJT users.');return;}
    renderSearchResults([], 'Searching live LAJT profiles…');
    try{
      var rows=await directProfileSearch(q);
      if(seq!==searchSeq)return;
      safe(function(){profilesById=profilesById||{};rows.forEach(function(p){profilesById[p.id]=Object.assign({},profilesById[p.id]||{},p);});});
      renderSearchResults(rows,'No matching real LAJT users found.');
    }catch(err){
      if(seq!==searchSeq)return;
      console.warn('Live LAJT profile search failed',err);
      renderSearchResults([],'Could not search LAJT profiles right now.');
    }
  }

  function bindLiveProfileSearch(){
    var input=document.getElementById('homeNetworkFriendSearchInput');
    if(!input||input.dataset.lajtV9LiveSearch==='1')return;
    var clone=input.cloneNode(true);
    clone.dataset.lajtReady='1';
    clone.dataset.lajtV9LiveSearch='1';
    input.replaceWith(clone);
    clone.addEventListener('input',function(){
      clearTimeout(searchTimer);
      searchTimer=setTimeout(function(){runLiveSearch(clone.value);},140);
    });
    clone.addEventListener('focus',function(){if(clone.value.trim())runLiveSearch(clone.value);});
  }

  async function subscribeProfileDirectory(){
    if(profileRealtimeChannel||!isAuthenticated())return;
    try{
      var client=await ensureSupabaseClient();
      if(!client||!client.channel)return;
      profileRealtimeChannel=client.channel('lajt-profile-directory-v9')
        .on('postgres_changes',{event:'*',schema:'public',table:'profiles'},function(){
          var input=document.getElementById('homeNetworkFriendSearchInput');
          if(input&&input.value.trim())runLiveSearch(input.value);
        }).subscribe();
    }catch(err){console.warn('Profile directory realtime unavailable',err);}
  }

  function wrapAfter(name,after){
    var original=window[name]||safe(function(){return eval(name);},null);
    if(typeof original!=='function'||original.__lajtV9Wrapped)return;
    var wrapped=function(){
      var result=original.apply(this,arguments);
      Promise.resolve(result).finally(function(){setTimeout(after,0);});
      return result;
    };
    wrapped.__lajtV9Wrapped=true;
    window[name]=wrapped;
    safe(function(){eval(name+' = window[name]');});
  }
  ['renderFacebookInspiredHome','renderNetworkActivitySection','renderNetworkTab','renderProfileDashboard','renderConversationsList','loadFriendBackendData'].forEach(function(name){wrapAfter(name,hardenAuthenticatedScreens);});

  function settle(){confirmAuth().then(function(){if(authReady)hardenAuthenticatedScreens();});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',settle);else settle();
  window.addEventListener('pageshow',function(){setTimeout(settle,20);});
  ['lajt:events-rendered','lajt:events-loaded','lajt:profile-rendered'].forEach(function(name){window.addEventListener(name,function(){setTimeout(settle,20);});});

  try{
    ensureSupabaseClient().then(function(client){
      if(client&&client.auth&&client.auth.onAuthStateChange){
        client.auth.onAuthStateChange(function(event,session){
          if(event==='SIGNED_OUT'){
            authReady=false;confirmedUserId='';document.body.classList.remove('lajt-auth-v9');
            return;
          }
          if(session&&session.user){authReady=true;confirmedUserId=String(session.user.id||'');document.body.classList.add('lajt-auth-v9','lajt-real-auth');setTimeout(function(){hardenAuthenticatedScreens();bindLiveProfileSearch();subscribeProfileDirectory();},0);}
        });
      }
    });
  }catch(_){}

  var observer=new MutationObserver(function(mutations){
    if(!authReady||!mutations.some(function(m){return m.addedNodes&&m.addedNodes.length;}))return;
    clearTimeout(observerTimer);
    observerTimer=setTimeout(function(){hardenAuthenticatedScreens();bindLiveProfileSearch();},25);
  });
  observer.observe(document.body,{childList:true,subtree:true});

  [250,700,1500,3000,6000].forEach(function(ms){setTimeout(settle,ms);});
})();
;
(function(){
  if(window.__LAJT_20260721_PERFORMANCE_V10__)return;
  window.__LAJT_20260721_PERFORMANCE_V10__=true;

  function safe(fn,fallback){try{return fn();}catch(_){return fallback;}}
  function now(){return Date.now();}
  function realEventRows(rows){
    return (Array.isArray(rows)?rows:[]).filter(function(e){
      var text=[e&&e.id,e&&e.title,e&&e.organization,e&&e.description].map(function(v){return String(v||'').toLowerCase();}).join(' ');
      return e&&!e.is_rescue_event&&!/lajt_rescue_|demo-ready|mock event|sample event|test event|rescue/.test(text);
    });
  }

  

  var baseFetchJson=safe(function(){return fetchJson;},null);
  var requestMemo=new Map();
  if(typeof baseFetchJson==='function'&&!baseFetchJson.__lajtFastV10){
    var fastFetchJson=function(path){
      var key=String(path||'');
      var existing=requestMemo.get(key);
      if(existing&&now()-existing.started<1800)return existing.promise;
      var promise=Promise.resolve().then(function(){return baseFetchJson(key);});
      requestMemo.set(key,{started:now(),promise:promise});
      const expireMemo=()=>setTimeout(()=>{if(requestMemo.get(key)?.promise===promise)requestMemo.delete(key)},1800);promise.then(expireMemo,expireMemo);
      return promise;
    };
    fastFetchJson.__lajtFastV10=true;
    try{fetchJson=fastFetchJson;}catch(_){}
    window.fetchJson=fastFetchJson;
  }

  function profileStateKey(){
    var id=safe(function(){return currentProfile&&currentProfile.id;},'')||'';
    return String(id);
  }
  function actionStateKey(id){
    var state=safe(function(){return localActions&&localActions[String(id)];},null)||{};
    return (state.going?'g':'')+(state.liked?'l':'')+(state.saved?'s':'');
  }
  function eventListKey(events){
    var rows=Array.isArray(events)?events:[];
    var filter=[
      safe(function(){return activeQuickFilter;},''),
      safe(function(){return activeOrgFilter;},''),
      safe(function(){return activeHoodFilter;},''),
      safe(function(){return document.getElementById('searchInput').value;},''),
      profileStateKey()
    ].join('|');
    return filter+'::'+rows.slice(0,30).map(function(e){
      var id=String(e&&e.id||'');
      return [id,e&&e.title||'',e&&e.start_time||'',e&&e.location||'',actionStateKey(id)].join('~');
    }).join('||');
  }
  function cardEventId(card){
    if(!card)return'';
    var data=card.getAttribute('data-event-id');
    if(data)return String(data);
    var nodes=[card].concat(Array.from(card.querySelectorAll('[onclick]')));
    for(var i=0;i<nodes.length;i++){
      var text=String(nodes[i].getAttribute&&nodes[i].getAttribute('onclick')||'');
      var match=text.match(/(?:openEventModal|handleGoing|openSendToFriend)\('([^']+)'/);
      if(match&&match[1])return String(match[1]);
    }
    return'';
  }
  function stampCardIds(root){
    (root||document).querySelectorAll('#feed > .card,#monthCalendarEventDrop > .card,#planBody .card').forEach(function(card){
      var id=cardEventId(card);
      if(id)card.setAttribute('data-event-id',id);
    });
  }
  function replaceSocialFooter(card,eventId){
    if(!card||!eventId||typeof premiumAttendeeStrip!=='function')return;
    var html='';
    try{html=premiumAttendeeStrip(eventId,{limit:5});}catch(_){return;}
    if(!html)return;
    var current=card.querySelector('.premium-attendee-strip');
    if(current){
      window.lajtReplaceAttendanceIfChanged(current,html);
      return;
    }
    var note=card.querySelector('.lajt-registration-note');
    var actions=card.querySelector('.lajt-primary-actions');
    if(note)note.insertAdjacentHTML('beforebegin',html);
    else if(actions)actions.insertAdjacentHTML('beforebegin',html);
    else card.insertAdjacentHTML('beforeend',html);
  }
  function refreshVisibleCardSocial(root){
    stampCardIds(root||document);
    (root||document).querySelectorAll('#feed > .card,#monthCalendarEventDrop > .card,#planBody .card').forEach(function(card){
      var id=card.getAttribute('data-event-id')||cardEventId(card);
      if(id)replaceSocialFooter(card,id);
    });
  }

  

  var baseRenderFeed=safe(function(){return renderFeed;},null);
  var lastFeedKey='';
  if(typeof baseRenderFeed==='function'&&!baseRenderFeed.__lajtStableV10){
    var stableRenderFeed=function(events){
      var feed=document.getElementById('feed');
      var key=eventListKey(events);
      if(feed&&feed.querySelector(':scope > .card')&&key===lastFeedKey){
        refreshVisibleCardSocial(feed);
        return;
      }
      var anchor=null;
      if(feed&&window.scrollY>180){
        var cards=Array.from(feed.querySelectorAll(':scope > .card'));
        var visible=cards.find(function(card){return card.getBoundingClientRect().bottom>190;});
        if(visible)anchor={id:cardEventId(visible),top:visible.getBoundingClientRect().top};
      }
      var result=baseRenderFeed.apply(this,arguments);
      lastFeedKey=key;
      stampCardIds(feed||document);
      if(anchor&&anchor.id){
        requestAnimationFrame(function(){
          var target=Array.from((feed||document).querySelectorAll('.card')).find(function(card){return cardEventId(card)===anchor.id;});
          if(!target)return;
          var delta=target.getBoundingClientRect().top-anchor.top;
          if(Math.abs(delta)>1)window.scrollBy(0,delta);
        });
      }
      return result;
    };
    stableRenderFeed.__lajtStableV10=true;
    try{renderFeed=stableRenderFeed;}catch(_){}
    window.renderFeed=stableRenderFeed;
  }

   
  var baseMonthRender=window.renderCommunityFeedDayPills;
  var lastMonthKey='';
  function monthKey(){
    var cursor=safe(function(){return calendarCursor();},new Date());
    var selected=String(window.__lajtMonthCalendarSelectedDay||'');
    var rows=safe(function(){return monthEventRows();},[])||[];
    return [cursor.getFullYear(),cursor.getMonth(),selected,rows.map(function(e){return String(e&&e.id||'')+'@'+String(e&&e.start_time||'');}).join('|')].join('::');
  }
  if(typeof baseMonthRender==='function'&&!baseMonthRender.__lajtStableV10){
    var stableMonthRender=function(){
      var grid=document.getElementById('communityDayBrowser');
      var key=monthKey();
      if(grid&&grid.children.length&&key===lastMonthKey)return;
      var result=baseMonthRender.apply(this,arguments);
      lastMonthKey=key;
      return result;
    };
    stableMonthRender.__lajtStableV10=true;
    window.renderCommunityFeedDayPills=stableMonthRender;
    try{renderCommunityFeedDayPills=stableMonthRender;}catch(_){}
  }

  

  var baseImageTag=safe(function(){return renderEventImageTag;},null);
  if(typeof baseImageTag==='function'&&!baseImageTag.__lajtTargetedV10){
    var targetedImageTag=function(event){
      var html=baseImageTag.apply(this,arguments);
      var id=String(event&&event.id||'');
      if(id&&html.indexOf('data-event-id=')<0){
        html=html.replace('<img ','<img data-event-id="'+String(id).replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" ');
      }
      return html;
    };
    targetedImageTag.__lajtTargetedV10=true;
    try{renderEventImageTag=targetedImageTag;}catch(_){}
    window.renderEventImageTag=targetedImageTag;
  }

  function updateOnlyEventImages(eventId,src){
    if(!eventId||!src)return;
    var images=Array.from(document.querySelectorAll('img[data-event-id]')).filter(function(img){return String(img.getAttribute('data-event-id')||'')===String(eventId);});
    if(!images.length){
      document.querySelectorAll('.card').forEach(function(card){
        if(cardEventId(card)!==String(eventId))return;
        var img=card.querySelector('img.image');
        if(img)images.push(img);
      });
    }
    images.forEach(function(img){
      if(img.src===src)return;
      img.src=src;
      img.setAttribute('data-image-source','real');
    });
  }
  async function decodeThenSwap(eventId,src){
    try{
      var probe=new Image();
      probe.decoding='async';
      probe.referrerPolicy='no-referrer';
      probe.src=src;
      if(probe.decode)await probe.decode();
      else await new Promise(function(resolve,reject){probe.onload=resolve;probe.onerror=reject;});
      updateOnlyEventImages(eventId,src);
    }catch(_){ }
  }

  var imageRefreshRunning=false;
  var imageAttempted=new Set();
  var fastImageRefresh=async function(){
    if(imageRefreshRunning||!Array.isArray(allEvents)||!allEvents.length)return false;
    var queue=allEvents.filter(function(e){
      var id=String(e&&e.id||'');
      return id&&!imageAttempted.has(id)&&!(typeof hasRealEventImage==='function'&&hasRealEventImage(e));
    }).slice(0,18);
    if(!queue.length)return false;
    imageRefreshRunning=true;
    queue.forEach(function(e){imageAttempted.add(String(e.id||''));});
    var index=0;
    async function worker(){
      while(index<queue.length){
        var event=queue[index++];
        var image='';
        try{
          if(typeof resolveEventImageFromLink==='function')image=await resolveEventImageFromLink(event);
          if(image){
            event.image_url=image;
            await decodeThenSwap(String(event.id||''),image);
          }
        }catch(_){ }
      }
    }
    try{await Promise.all([worker(),worker(),worker()]);}finally{imageRefreshRunning=false;}
    return true;
  };
  fastImageRefresh.__lajtTargetedV10=true;
  try{refreshEventImagesFromLinks=fastImageRefresh;}catch(_){}
  window.refreshEventImagesFromLinks=fastImageRefresh;

  function applyQuickUniverse(rows,label){
    var upcoming=safe(function(){return upcomingOnly(realEventRows(rows));},realEventRows(rows))||[];
    if(!upcoming.length)return false;
    try{
      allEvents=dedupeEvents(upcoming);
      feedEvents=dedupeEvents(upcoming).slice(0,220);
      tonightEventsCache=upcoming.filter(function(e){var d=safeDateValue(e&&e.start_time);return d&&d.toDateString()===new Date().toDateString();}).concat(upcoming).filter(function(e,i,a){return a.findIndex(function(x){return String(x.id)===String(e.id);})===i;}).slice(0,120);
      thisWeekEventsCache=upcoming.slice(0,220);
      syncEventGlobals();
      renderFeed(feedEvents);
      if(typeof renderHero==='function')renderHero(upcoming[0]);
      if(typeof window.renderCommunityFeedDayPills==='function')window.renderCommunityFeedDayPills();
      var status=document.getElementById('statusText');
      if(status&&label)status.textContent=upcoming.length+' events · '+label;
      return true;
    }catch(_){return false;}
  }

  

  function instantCachedPaint(){
    var feed=document.getElementById('feed');
    if(feed&&feed.querySelector(':scope > .card'))return;
    var cached=safe(function(){return readEventsSnapshot();},[])||[];
    applyQuickUniverse(cached,'refreshing live');
  }
  instantCachedPaint();

  

  function warmSupabase(){
    var fetcher=safe(function(){return fetchJson;},null);
    if(typeof fetcher!=='function')return;
    var paths=[
      'current_events_feed?select=*&limit=1000',
      'this_week_events_feed?select=*&limit=1000',
      'events?select=*&limit=1000',
      'rsvps?select=event_id,profile_id,status&status=eq.going&limit=500',
      'likes?select=event_id,profile_id&limit=180',
      'profiles?select=id,name,photo_url,neighborhood,bio&limit=120'
    ];
    paths.forEach(function(path){fetcher(path).catch(function(){});});

    

    if(!(document.getElementById('feed')&&document.getElementById('feed').querySelector(':scope > .card'))){
      Promise.race([
        fetcher(paths[0]),
        fetcher(paths[2])
      ]).then(function(rows){
        if(document.getElementById('feed')&&document.getElementById('feed').querySelector(':scope > .card'))return;
        var normalized=safe(function(){return normalizeSupabaseEventRows(rows);},rows)||[];
        applyQuickUniverse(normalized,'loading full calendar');
      }).catch(function(){});
    }
  }
  warmSupabase();

  function afterRender(){
    refreshVisibleCardSocial(document);
    stampCardIds(document);
  }
  window.addEventListener('lajt:events-rendered',function(){requestAnimationFrame(afterRender);});
  window.addEventListener('lajt:events-loaded',function(){requestAnimationFrame(afterRender);});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',afterRender);else afterRender();
})();
;
(function(){
  if(window.__LAJT_SOCIAL_STRATEGY_V11__)return;
  window.__LAJT_SOCIAL_STRATEGY_V11__=true;

  var LAST_SEEN_KEY='lajt_last_meaningful_visit_v11';
  var sessionOpenedAt=new Date().toISOString();
  var renderTimer=null;
  var rendering=false;

  function safe(fn,fallback){try{return fn();}catch(_){return fallback;}}
  function esc(v){try{return typeof escapeHtml==='function'?escapeHtml(String(v??'')):String(v??'').replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);});}catch(_){return String(v??'');}}
  function uuid(v){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));}
  function meId(){return String(safe(function(){return currentProfile&&currentProfile.id;},'')||'');}
  function isAuthed(){return uuid(meId())&&document.body.classList.contains('lajt-real-auth');}
  function nameOf(p){return String(safe(function(){return profileDisplayName(p);},'')||p&&p.display_name||p&&p.full_name||p&&p.name||'LAJT member').replace(/\s*[·|-]\s*MOCK USER.*$/i,'').trim();}
  function hoodOf(p){return String(safe(function(){return profileNeighborhood(p);},'')||p&&p.neighborhood||p&&p.region||p&&p.city||'Los Angeles');}
  function photoOf(p){return String(safe(function(){return profileAvatarUrl(p);},'')||p&&p.photo_url||p&&p.avatar_url||p&&p.picture||'');}
  function initials(n){return String(n||'LA').trim().split(/\s+/).map(function(x){return x[0]||'';}).join('').slice(0,2).toUpperCase()||'LA';}
  function isMock(p){var text=[p&&p.id,p&&p.name,p&&p.display_name,p&&p.full_name].filter(Boolean).join(' ').toLowerCase();return !p||/mock|demo_|seed_|mock_/.test(text);}
  function demoProfiles(){
    return [
      {id:'demo_maya_cohen',name:'Maya Cohen',neighborhood:'Westwood',photo_url:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=220&h=220&fit=crop&crop=face',is_mock:true},
      {id:'demo_noah_ezra',name:'Noah Ezra',neighborhood:'Pico-Robertson',photo_url:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=220&h=220&fit=crop&crop=face',is_mock:true},
      {id:'demo_david_bar',name:'David Bar',neighborhood:'Santa Monica',photo_url:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=220&h=220&fit=crop&crop=face',is_mock:true},
      {id:'demo_jackie_cohen',name:'Jackie Cohen',neighborhood:'Culver City',photo_url:'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=220&h=220&fit=crop&crop=face',is_mock:true},
      {id:'demo_rachel_levy',name:'Rachel Levy',neighborhood:'West Hollywood',photo_url:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=220&h=220&fit=crop&crop=face',is_mock:true}
    ];
  }
  function demoPersonAvatar(p){var n=nameOf(p),url=photoOf(p);return '<span class="lajt-social-face lajt-social-face-mock-v15" title="'+esc(n)+' · MOCK PROFILE">'+(url?'<img src="'+esc(url)+'" alt="">':esc(initials(n)))+'</span>';}
  function demoActivityRows(){return [];}
  function profile(id){var p=safe(function(){return profilesById&&profilesById[String(id)];},null);return p&&!p.is_mock&&!isMock(p)?p:(String(currentProfile?.id||'')===String(id)&&!currentProfile?.is_mock?currentProfile:null);}
  function events(){return (safe(function(){return allEvents;},[])||[]).filter(Boolean);}
  function eventById(id){return events().find(function(e){return String(e.id||'')===String(id||'');})||null;}
  function friendIds(){return (safe(function(){return getAcceptedFriendIdsForCurrentProfile();},[])||[]).map(String).filter(uuid);}
  function attendeeIds(eventId){return Array.from(new Set((safe(function(){return countsByEvent[String(eventId)].profileIds;},[])||[]).map(String))).filter(function(id){return uuid(id)&&!!profile(id);});}
  function totalGoing(eventId){var c=Number(safe(function(){return countsByEvent[String(eventId)].rsvps;},0)||0);return Math.max(c,attendeeIds(eventId).length);}
  function userGoing(eventId){return safe(function(){return userRsvpEventIds.has(String(eventId));},false)||!!safe(function(){return localActions[String(eventId)].going;},false);}
  function sharedEventCount(personId,excludeId){
    var person=String(personId||'');if(!person)return 0;
    return events().reduce(function(n,e){
      var eid=String(e.id||'');if(!eid||eid===String(excludeId||''))return n;
      var ids=attendeeIds(eid);
      return n+((userGoing(eid)&&ids.includes(person))?1:0);
    },0);
  }
  function upcomingFor(personId){var id=String(personId||'');var now=Date.now();return events().filter(function(e){return safe(function(){return new Date(e.start_time).getTime();},0)>=now&&attendeeIds(e.id).includes(id);}).sort(function(a,b){return new Date(a.start_time)-new Date(b.start_time);});}
  function mutualFriendCount(personId){
    var mine=new Set(friendIds());var person=String(personId||'');if(!person)return 0;
    var theirs=new Set();
    (safe(function(){return acceptedFriendshipsCache;},[])||[]).forEach(function(row){
      var a=String(row.user_a||row.profile_a_id||'');var b=String(row.user_b||row.profile_b_id||'');
      if(a===person)theirs.add(b);if(b===person)theirs.add(a);
    });
    var n=0;theirs.forEach(function(id){if(mine.has(id))n++;});return n;
  }
  function currentHood(){return hoodOf(safe(function(){return currentProfile;},{}));}
  function sameLocalArea(p){var a=currentHood().toLowerCase(),b=hoodOf(p).toLowerCase();return a&&b&&(a===b||a.includes(b)||b.includes(a));}
  function localMembers(){return Object.values(safe(function(){return profilesById;},{})||{}).filter(function(p){return !isMock(p)&&String(p.id||'')!==meId()&&sameLocalArea(p);});}
  function localEvents(){var h=currentHood().toLowerCase(),now=Date.now();return events().filter(function(e){var d=safe(function(){return new Date(e.start_time).getTime();},0);var text=[e.neighborhood,e.region,e.location].filter(Boolean).join(' ').toLowerCase();return d>=now&&h&&text.includes(h);});}
  function personAvatar(p,cls){var n=nameOf(p),url=photoOf(p);return '<span class="'+(cls||'lajt-social-face')+'" data-lajt-person-id="'+esc(p.id||'')+'" onclick="event.stopPropagation();return window.lajtOpenPersonCard?window.lajtOpenPersonCard(event,\''+esc(p.id||'')+'\',\'Event attendance\'):false">'+(url?'<img src="'+esc(url)+'" alt="">':esc(initials(n)))+'</span>';}

   
  function socialFooter(eventId,opts){
    var event=eventById(eventId)||{};
    var ids=attendeeIds(eventId);var friends=new Set(friendIds());
    var people=ids.map(profile).filter(Boolean).sort(function(a,b){return Number(friends.has(String(b.id)))-Number(friends.has(String(a.id)))||sharedEventCount(b.id,eventId)-sharedEventCount(a.id,eventId)||String(a.id).localeCompare(String(b.id));});
    var total=totalGoing(eventId);var usingMock=false;
    
    var friendCount=usingMock?2:people.filter(function(p){return friends.has(String(p.id));}).length;
    var crossed=usingMock?1:people.filter(function(p){return sharedEventCount(p.id,eventId)>0;}).length;
    if(!people.length&&!total){
      return '<div class="premium-attendee-strip lajt-social-going-footer" data-event-id="'+esc(eventId)+'"><div class="lajt-social-going-head"><div class="lajt-social-going-title">Who\'s going</div><div class="lajt-social-going-total">No one yet</div></div><div class="lajt-social-going-empty"><span>Be the first person in your circle to make this plan visible.</span><button class="lajt-social-invite-mini" onclick="event.stopPropagation();return openSendToFriend(\''+esc(eventId)+'\')">Invite</button></div></div>';
    }
    var visible=people.slice(0,(opts&&opts.limit)||5);
    var names=visible.slice(0,2).map(nameOf).join(' and ');
    var remaining=Math.max(0,people.length-Math.min(2,visible.length)); var summary='<strong>'+esc(names+(remaining?' + '+remaining+' other'+(remaining===1?'':'s'):'') || (total+' going'))+'</strong>';
    var context=friendCount?(friendCount+' friend'+(friendCount===1?' is':'s are')+' going'):(crossed?crossed+' '+(crossed===1?'person has':'people have')+' attended another event with you':'LAJT members going');
    var faces=usingMock?visible.map(demoPersonAvatar).join(''):visible.map(function(p){return personAvatar(p);}).join('');
    var totalLabel=usingMock?'MOCK DATA':esc(total||people.length)+' going';
    return '<div class="premium-attendee-strip lajt-social-going-footer" data-event-id="'+esc(eventId)+'"><div class="lajt-social-going-head"><div class="lajt-social-going-title">Who\'s going</div><div class="lajt-social-going-total">'+totalLabel+'</div></div><div class="lajt-social-going-row"><div class="lajt-social-facepile">'+faces+'</div><div class="lajt-social-going-copy">'+summary+'<div class="lajt-social-context-line">'+esc(context)+'</div></div></div></div>';
  }
  try{premiumAttendeeStrip=socialFooter;}catch(_){}
  window.premiumAttendeeStrip=socialFooter;

  function cardEventId(card){
    var id=card&&card.getAttribute('data-event-id');if(id)return id;
    var text=String(card&&card.getAttribute('onclick')||'')+' '+Array.from(card?card.querySelectorAll('[onclick]'):[]).map(function(x){return x.getAttribute('onclick')||'';}).join(' ');
    var m=text.match(/(?:openEventModal|handleGoing|openSendToFriend)\(['"]([^'"]+)/);return m?m[1]:'';
  }
  function refreshFooters(root){
    (root||document).querySelectorAll('#feed>.card,#monthCalendarEventDrop>.card,#planBody .card,#eventModalContent .card').forEach(function(card){
      var id=cardEventId(card);if(!id)return;
      var html=socialFooter(id,{limit:5});var current=card.querySelector('.premium-attendee-strip,.lajt-social-going-footer,.lajt-attendees-strip');
      if(current)window.lajtReplaceAttendanceIfChanged(current,html);else{var actions=card.querySelector('.lajt-registration-note,.lajt-primary-actions,.event-modal-action-card');if(actions)actions.insertAdjacentHTML('beforebegin',html);else card.insertAdjacentHTML('beforeend',html);}
    });
  }

   
  function highValueType(type){var t=String(type||'').toLowerCase();return /(invite|friend_request|friend_connected|accepted|connection|message|event_change|event_update|event_reminder|starts|going)/.test(t)&&!/org_new_event|joined_network|new_member/.test(t);}
  function activityRows(){
    var rows=[],seen=new Set(),friends=new Set(friendIds()),now=Date.now();
    (safe(function(){return durableNotifications;},[])||[]).filter(function(n){return highValueType(n.type);}).forEach(function(n){
      var eventId=String(n.entity_type==='event'?n.entity_id:(n.metadata&&n.metadata.event_id)||n.event_id||'');var actor=profile(n.actor_profile_id);var key='n|'+String(n.id||n.type+'|'+n.created_at);if(seen.has(key))return;seen.add(key);
      rows.push({score:110,time:new Date(n.created_at||0).getTime(),kind:'notice',profile:actor,event:eventById(eventId),line:n.body||n.title||'New activity',meta:n.title||'Direct update'});
    });
    events().filter(function(e){var t=new Date(e.start_time||0).getTime();return t>=now;}).forEach(function(e){
      attendeeIds(e.id).forEach(function(id){
        if(id===meId())return;var p=profile(id);if(!p)return;var shared=sharedEventCount(id,e.id),isFriend=friends.has(id);if(!isFriend&&!shared)return;
        var key='r|'+e.id+'|'+id;if(seen.has(key))return;seen.add(key);
        rows.push({score:isFriend?90:65,time:new Date(e.start_time||0).getTime(),kind:isFriend?'friend_rsvp':'shared_rsvp',profile:p,event:e,line:(isFriend?'is going to ':'is also going to ')+(e.title||'an event'),meta:isFriend?'Friend plan':shared+' shared event'+(shared===1?'':'s'),context:shared?('You have crossed paths at '+shared+' other event'+(shared===1?'':'s')):''});
      });
    });
    events().filter(function(e){var t=new Date(e.start_time||0).getTime();return t>=now&&totalGoing(e.id)>=2;}).filter(function(e){var h=currentHood().toLowerCase();return h&&[e.neighborhood,e.region,e.location].filter(Boolean).join(' ').toLowerCase().includes(h);}).slice(0,3).forEach(function(e){var key='t|'+e.id;if(seen.has(key))return;seen.add(key);rows.push({score:42,time:new Date(e.start_time||0).getTime(),kind:'local',profile:null,event:e,line:(e.title||'An event')+' is building momentum nearby',meta:currentHood()+' · '+totalGoing(e.id)+' going',context:'Popular in your local Jewish LA cluster'});});
    var realRows=rows.sort(function(a,b){return b.score-a.score||b.time-a.time;}).slice(0,4);
    return realRows;
  }
  function updateAvatar(row){var p=row.profile;if(!p)return '<div class="lajt-network-update-avatar">LA</div>';var url=photoOf(p);return '<div class="lajt-network-update-avatar" data-lajt-person-id="'+esc(p.id||'')+'">'+(url?'<img src="'+esc(url)+'" alt="">':esc(initials(nameOf(p))))+'</div>';}
  function renderActivityRow(row){
    var p=row.profile,e=row.event,eventId=String(e&&e.id||'');
    var mockBadge=row.isMock?'<span class="lajt-network-mock-label-v15">MOCK PROFILE</span> ':'';
    var person=p?('<strong>'+esc(nameOf(p))+'</strong> '+mockBadge):mockBadge;
    var line=row.kind==='notice'?esc(row.line):(person+esc(row.line));
    var meta=(row.isMock?'MOCK DATA · ':'')+String(row.meta||'LAJT activity');
    return '<article class="lajt-network-update'+(row.isMock?' lajt-network-update-mock-v15':'')+'" '+(eventId?'onclick="openEventModal(\''+esc(eventId)+'\')"':'')+'>'+updateAvatar(row)+'<div class="lajt-network-update-copy"><div class="lajt-network-update-line">'+line+'</div><div class="lajt-network-update-meta">'+esc(meta)+'</div>'+(row.context?'<div class="lajt-network-update-context">'+esc(row.context)+'</div>':'')+'</div>'+(eventId?'<button type="button" class="lajt-network-update-btn" onclick="event.stopPropagation();openEventModal(\''+esc(eventId)+'\');return false">View event</button>':'')+'</article>';
  }
  function networkRender(){
    var mount=document.getElementById('facebookInspiredHome');if(!mount)return;
    var rows=activityRows();
    var body=rows.length?rows.map(renderActivityRow).join(''):'<div class="lajt-network-empty"><strong>Your network activity</strong><span>Add people you know or invite someone. Shared plans and invitations will appear here as your circle grows.</span><div class="lajt-network-empty-actions"><button class="lajt-local-circle-btn primary" onclick="document.getElementById(\'homeNetworkFriendSearchInput\')?.focus()">Find people</button></div></div>';
    mount.innerHTML='<div class="lajt-network-live-feed"><div class="lajt-network-feed-head"><h2>Community activity</h2><span>LIVE</span></div><div class="lajt-network-feed-sub">See shared plans and activity from your community.</div>'+body+'<div class="lajt64-wa"><div class="lajt64-wa-copy"><strong>Connect with friends on WhatsApp</strong><span>Share instantly in WhatsApp. Sign in with Google to include a verified personal connection link.</span></div><button type="button" class="lajt64-wa-btn" onclick="return addFriendViaWhatsapp(event)"> <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 21l1.6-4.9a8.5 8.5 0 1 1 15.9-4.3Z"/><path d="M8 7.5c-.8.3-1 1.6-.4 2.9 1 2.2 2.8 4 5 5 .9.4 2.3.4 2.8-.4l.5-1.2-2.5-1.2-.9 1c-1.5-.7-2.5-1.7-3.2-3.2l.8-.9L9 7.4Z"/></svg> Invite Friends via WhatsApp</button></div></div>';
  }
  try{renderFacebookInspiredHome=networkRender;}catch(_){}
  window.renderFacebookInspiredHome=networkRender;

   
  const showLocalCircleV43 = false;
  function ensureLocalCircle(){
    if (!showLocalCircleV43) { document.getElementById('lajtLocalCircleV11')?.remove(); return; }
    var search=document.getElementById('homeNetworkFriendSearch');if(!search)return;
    var existing=document.getElementById('lajtLocalCircleV11');if(!existing){existing=document.createElement('section');existing.id='lajtLocalCircleV11';existing.className='lajt-local-circle-card';var invite=document.querySelector('.home-network-whatsapp-invite');(document.querySelector('#agendaSection .agenda-shell')||invite||search).insertAdjacentElement('afterend',existing);}
    var hood=currentHood(),members=localMembers().length,evs=localEvents().length;
    existing.innerHTML='<div class="lajt-local-circle-top"><div><div class="lajt-local-circle-kicker">Your local Jewish LA</div><div class="lajt-local-circle-title">'+esc(hood||'Los Angeles')+' circle</div></div><div class="lajt-local-circle-count">'+members+' member'+(members===1?'':'s')+'</div></div><div class="lajt-local-circle-copy">'+evs+' upcoming event'+(evs===1?'':'s')+' nearby. Meet people and make plans close to home.</div><div class="lajt-local-circle-actions"><button class="lajt-local-circle-btn primary" onclick="return window.lajtBrowseLocalV11()">Browse nearby events</button><button class="lajt-local-circle-btn" onclick="document.getElementById(\'homeNetworkFriendSearchInput\')?.focus()">Find local people</button></div>';
  }
  window.lajtBrowseLocalV11=function(){var h=currentHood();try{setFeedSubTab('feed');}catch(_){}var input=document.getElementById('searchInput');if(input){input.value=h;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();}window.scrollTo({top:0,behavior:'smooth'});return false;};

   
  var originalShowInvite=safe(function(){return showInviteModal;},null);
  function socialInviteModal(event){
    if(typeof originalShowInvite==='function')originalShowInvite(event);
    var sheet=document.getElementById('inviteSheet');if(!sheet)return;
    var h=sheet.querySelector('h3'),sub=sheet.querySelector('.inv-sub'),cta=sheet.querySelector('.ic-cta');
    if(h)h.textContent='You’re going ✓';
    if(sub)sub.textContent='Register with the organizer, then invite someone. Friends who join through your link can connect with you inside LAJT.';
    if(cta)cta.textContent='Your plan is now visible in Who’s Going';
    sheet.querySelectorAll('.lajt-post-going-invite,.lajt-post-going-view').forEach(function(x){x.remove();});
    var done=sheet.querySelector('.invite-skip-btn');
    if(done){done.insertAdjacentHTML('beforebegin','<button type="button" class="lajt-post-going-invite" onclick="closeInviteModal();return openSendToFriend(\''+esc(event&&event.id||'')+'\')">Invite Friends</button><button type="button" class="lajt-post-going-view" onclick="closeInviteModal();openEventModal(\''+esc(event&&event.id||'')+'\');return false">See who’s going</button>');}
  }
  try{showInviteModal=socialInviteModal;}catch(_){}
  window.showInviteModal=socialInviteModal;

   
  function profileContextMarkup(personId){
    var shared=sharedEventCount(personId,''),mutual=mutualFriendCount(personId),upcoming=upcomingFor(personId).length;
    return '<section class="lajt-profile-social-context" data-person="'+esc(personId)+'"><div class="lajt-profile-social-context-title">Your social context</div><div class="lajt-profile-social-context-grid"><div class="lajt-profile-social-stat"><strong>'+mutual+'</strong><span>Mutual friends</span></div><div class="lajt-profile-social-stat"><strong>'+shared+'</strong><span>Shared events</span></div><div class="lajt-profile-social-stat"><strong>'+upcoming+'</strong><span>Upcoming plans</span></div></div><div class="lajt-profile-social-note">'+(shared?'You have already crossed paths in Jewish LA.':'Connect to make future shared plans visible.')+'</div></section>';
  }
  var originalPersonCard=window.lajtOpenPersonCard;
  if(typeof originalPersonCard==='function'){
    window.lajtOpenPersonCard=function(ev,id,context){var result=originalPersonCard.apply(this,arguments);setTimeout(function(){var body=document.getElementById('lajtPersonSheetBody');if(body&&!body.querySelector('.lajt-profile-social-context')){var hero=body.querySelector('.lajt-profile-hero');if(hero)hero.insertAdjacentHTML('afterend',profileContextMarkup(String(id||'')));}},0);return result;};
  }
  function ensureOwnProfileContext(){
    if(!isAuthed())return;var dash=document.getElementById('profileDashboard');if(!dash)return;
    var existing=dash.querySelector('.lajt-profile-social-context[data-own="1"]');if(existing)existing.remove();
    var friends=friendIds().length,going=safe(function(){return userRsvpEventIds.size;},0),shared=0;friendIds().forEach(function(id){shared+=sharedEventCount(id,'');});
    var html='<section class="lajt-profile-social-context" data-own="1"><div class="lajt-profile-social-context-title">Your Jewish LA graph</div><div class="lajt-profile-social-context-grid"><div class="lajt-profile-social-stat"><strong>'+friends+'</strong><span>Friends</span></div><div class="lajt-profile-social-stat"><strong>'+going+'</strong><span>Upcoming plans</span></div><div class="lajt-profile-social-stat"><strong>'+shared+'</strong><span>Shared-event links</span></div></div><div class="lajt-profile-social-note">Your profile becomes more useful as real event attendance creates context.</div></section>';
    var details=Array.from(dash.querySelectorAll('h2,h3')).find(function(x){return /profile details/i.test(x.textContent||'');});var card=details&&details.closest('section,.profile-card,.card,div');
    if(card)card.insertAdjacentHTML('afterend',html);else dash.insertAdjacentHTML('afterbegin',html);
  }

   
  function ensureFirstValue(){
    var hero=document.getElementById('homeHero');if(!hero)return;var card=document.getElementById('lajtFirstValueV11');if(!card){card=document.createElement('section');card.id='lajtFirstValueV11';card.className='lajt-first-value-card';hero.insertAdjacentElement('afterend',card);}
    var friends=friendIds().length,going=safe(function(){return userRsvpEventIds.size;},0);var show=isAuthed()&&!friends&&!going;card.classList.toggle('visible',show);
    var hood=currentHood(),evs=localEvents().length;
    card.innerHTML='<div class="lajt-first-value-title">Make '+esc(hood||'Jewish LA')+' feel smaller</div><div class="lajt-first-value-copy">Start with '+evs+' nearby event'+(evs===1?'':'s')+', find one real person, or invite someone you already know. No fake activity is used to fill the screen.</div><div class="lajt-first-value-actions"><button class="primary" onclick="return window.lajtBrowseLocalV11()">Browse nearby</button><button onclick="setFeedSubTab(\'agenda\');setTimeout(function(){document.getElementById(\'homeNetworkFriendSearchInput\')?.focus();},80)">Find people</button><button onclick="return inviteViaWhatsAppFromFindFriends(event)">Invite</button></div>';
  }

   
  function updateSinceLastVisit(){
    var last=Number(localStorage.getItem(LAST_SEEN_KEY)||0);var now=Date.now();var changed=0;
    if(last){events().forEach(function(e){var t=new Date(e.updated_at||e.created_at||0).getTime();if(t>last)changed++;});}
    var eyebrow=document.querySelector('#homeHero .hero-eyebrow');if(eyebrow)eyebrow.textContent=changed?(changed+' new event update'+(changed===1?'':'s')+' since your last visit'):'Community feed · Live in Jewish LA';
    if(!window.__LAJT_LAST_SEEN_V11_BOUND__){window.__LAJT_LAST_SEEN_V11_BOUND__=true;window.addEventListener('pagehide',function(){localStorage.setItem(LAST_SEEN_KEY,String(Date.now()));});}
  }

   
  function isHighValueNotification(item){if(!item)return false;var t=String(item.type||'').toLowerCase(),text=[item.title,item.body,item.message].filter(Boolean).join(' ').toLowerCase();return highValueType(t)||/(invited you|accepted|friend request|starts in|time changed|location changed|sent you|going to)/.test(text);}
  var originalUnread=safe(function(){return getUnreadNotificationCount;},null);
  function trustedUnread(profileId){
    var id=String(profileId||meId());var d=(safe(function(){return durableNotifications;},[])||[]).filter(function(n){return String(n.profile_id||id)===id&&!n.read_at&&isHighValueNotification(n);}).length;
    var l=(safe(function(){return localNotifications;},[])||[]).filter(function(n){return !n.dismissed&&n.read!==true&&isHighValueNotification(n);}).length;
    return d+l;
  }
  try{getUnreadNotificationCount=trustedUnread;}catch(_){}
  window.getUnreadNotificationCount=trustedUnread;
  var originalBell=safe(function(){return handleNotificationBellClick;},null);
  if(typeof originalBell==='function'){
    var trustedBell=function(ev){
      var d=safe(function(){return durableNotifications;},[]),l=safe(function(){return localNotifications;},[]),o=safe(function(){return orgEventNotifications;},[]);
      try{durableNotifications=(d||[]).filter(isHighValueNotification);localNotifications=(l||[]).filter(isHighValueNotification);orgEventNotifications=[];return originalBell.call(this,ev);}finally{durableNotifications=d;localNotifications=l;orgEventNotifications=o;}
    };
    try{handleNotificationBellClick=trustedBell;}catch(_){}
    window.handleNotificationBellClick=trustedBell;
  }

   
  function enrichSearch(){
    var list=document.getElementById('homeNetworkFriendSearchResults');if(!list)return;
    var rows=Array.from(list.querySelectorAll('.home-network-friend-result[data-profile-id]'));
    rows.forEach(function(row){var id=String(row.getAttribute('data-profile-id')||''),p=profile(id);if(!p)return;var shared=sharedEventCount(id,''),mutual=mutualFriendCount(id),local=sameLocalArea(p);var parts=[];if(local)parts.push('Nearby');if(mutual)parts.push(mutual+' mutual');if(shared)parts.push(shared+' shared event'+(shared===1?'':'s'));if(!parts.length)parts.push('Real LAJT profile');var copy=row.querySelector('.home-network-friend-copy');if(copy&&!copy.querySelector('.home-network-friend-context-v11'))copy.insertAdjacentHTML('beforeend','<span class="home-network-friend-context-v11">'+esc(parts.join(' · '))+'</span>');row.dataset.score=String((local?30:0)+(mutual*10)+(shared*8));});
    rows.sort(function(a,b){return Number(b.dataset.score||0)-Number(a.dataset.score||0);}).forEach(function(row){list.appendChild(row);});
  }

  function renderAll(){
    if(rendering)return;
    clearTimeout(renderTimer);renderTimer=setTimeout(function(){
      if(rendering)return;
      rendering=true;
      refreshFooters(document);networkRender();ensureLocalCircle();ensureOwnProfileContext();ensureFirstValue();updateSinceLastVisit();enrichSearch();safe(function(){refreshNotifDot();});
      setTimeout(function(){rendering=false;},60);
    },20);
  }

  var observer=new MutationObserver(function(mutations){if(rendering)return;if(mutations.some(function(m){return m.addedNodes&&m.addedNodes.length;}))renderAll();});
  observer.observe(document.body,{childList:true,subtree:true});
  ['lajt:events-rendered','lajt:events-loaded','lajt:profile-rendered'].forEach(function(n){window.addEventListener(n,renderAll);});
  window.addEventListener('pageshow',renderAll);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',renderAll);else renderAll();
})();
;
(function(){
  if (window.__LAJT_20260722_DIRECTORY_DEEP_FIX_V13__) return;
  window.__LAJT_20260722_DIRECTORY_DEEP_FIX_V13__ = true;

  var inputTimer = null;
  var requestSequence = 0;
  var directoryChannel = null;
  var rebindTimer = null;
  var MAX_DIRECTORY_ROWS = 1000;
  var MOCK_IDS = new Set([
    '11111111-1111-4111-8111-111111111111',
    '22222222-2222-4222-8222-222222222222',
    '33333333-3333-4333-8333-333333333333',
    '44444444-4444-4444-8444-444444444444',
    '55555555-5555-4555-8555-555555555555'
  ]);
  var MOCK_NAMES = new Set([
    'maya tel','maya tal','noah ezra','david bar','jackie cohen',
    'rachel ben-ami','eli rosen','daniel r.','daniel levy','maya cohen','sarah b.',
    'sarah klein','sarah m.'
  ]);

  window.__lajtDirectoryAuditV13 = {
    version: '13',
    inputHandler: 'pending',
    auth: 'pending',
    currentProfileSync: 'pending',
    lastSearchSource: '',
    lastSearchCount: 0,
    lastError: null
  };

  function safe(fn, fallback){ try { return fn(); } catch(_) { return fallback; } }
  function esc(value){
    try { if (typeof escapeHtml === 'function') return escapeHtml(String(value == null ? '' : value)); } catch(_) {}
    return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
    });
  }
  function isUuid(value){
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
  }
  function cleanName(value){
    return String(value || '').replace(/\s*[·|-]\s*mock user.*$/i,'').replace(/\s+/g,' ').trim();
  }
  function lowerName(value){ return cleanName(value).toLowerCase(); }
  function profileName(row){
    return cleanName(row && (row.display_name || row.full_name || row.name || row.username || row.user_name)) || 'Community member';
  }
  function profilePhoto(row){ return String(row && (row.photo_url || row.avatar_url || row.picture) || ''); }
  function profileNeighborhood(row){ return String(row && (row.neighborhood || row.hood || row.region || row.city) || 'Los Angeles'); }
  function profileBio(row){ return String(row && (row.bio || row.tagline || row.about) || 'LAJT community member'); }
  function initials(name){
    return String(name || 'LA').trim().split(/\s+/).map(function(part){ return part[0] || ''; }).join('').slice(0,2).toUpperCase() || 'LA';
  }
  function isMockRow(row){
    if (!row) return false;
    var id = String(row.id || row.profile_id || row.user_id || '').toLowerCase();
    var name = lowerName(profileName(row));
    return MOCK_IDS.has(id) || /^(mock|demo|hub)[_-]/.test(id) || MOCK_NAMES.has(name) || row.is_mock === true || row.mock === true || row.demo === true || /\bmock user\b|\bmock preview\b/i.test(profileName(row));
  }
  function normalizeRow(row){
    return Object.assign({}, row || {}, {
      id: String(row && (row.id || row.profile_id || row.user_id) || ''),
      name: profileName(row),
      photo_url: profilePhoto(row),
      neighborhood: profileNeighborhood(row),
      bio: profileBio(row)
    });
  }
  function mergeUnique(rows, currentUserId){
    var byId = new Map();
    (Array.isArray(rows) ? rows : []).forEach(function(raw){
      var row = normalizeRow(raw);
      if (!row.id || !isUuid(row.id) || row.id === String(currentUserId || '') || isMockRow(row)) return;
      byId.set(row.id, Object.assign({}, byId.get(row.id) || {}, row));
    });
    return Array.from(byId.values()).slice(0, 24);
  }
  function haystack(row){
    return [row.name,row.display_name,row.full_name,row.username,row.user_name,row.neighborhood,row.hood,row.region,row.city,row.bio,row.tagline,row.about]
      .filter(Boolean).join(' ').toLowerCase();
  }
  function errorMessage(error){
    if (!error) return '';
    return String(error.message || error.details || error.hint || error.error_description || error);
  }
  function auditError(error){
    window.__lajtDirectoryAuditV13.lastError = {
      message: errorMessage(error),
      code: String(error && error.code || ''),
      details: String(error && error.details || ''),
      hint: String(error && error.hint || '')
    };
  }

  async function authContext(){
    var client = await ensureSupabaseClient();
    if (!client || !client.auth) throw new Error('Supabase authentication is unavailable');
    var sessionResult = await client.auth.getSession();
    var session = sessionResult && sessionResult.data && sessionResult.data.session || null;
    if (!session && client.auth.refreshSession){
      var refreshResult = await client.auth.refreshSession();
      session = refreshResult && refreshResult.data && refreshResult.data.session || null;
    }
    var user = session && session.user || null;
    if (!user && client.auth.getUser){
      var userResult = await client.auth.getUser();
      user = userResult && userResult.data && userResult.data.user || null;
    }
    if (!user || !isUuid(user.id)) throw new Error('AUTH_REQUIRED');
    window.__lajtDirectoryAuditV13.auth = 'authenticated';
    return { client: client, session: session, user: user };
  }

  async function syncCurrentAuthenticatedProfile(context){
    try{
      var ctx = context || await authContext();
      var metadata = ctx.user.user_metadata || {};
      var local = safe(function(){ return currentProfile || {}; }, {}) || {};
      var payload = {
        id: String(ctx.user.id),
        name: metadata.full_name || metadata.name || metadata.user_name || local.name || (ctx.user.email ? String(ctx.user.email).split('@')[0] : 'LAJT member'),
        neighborhood: local.neighborhood || null,
        photo_url: metadata.avatar_url || metadata.picture || local.photo_url || null,
        bio: local.bio || null
      };
      var result = await ctx.client.from('profiles').upsert(payload, { onConflict: 'id' }).select('*').limit(1);
      if (result.error) throw result.error;
      var saved = Array.isArray(result.data) ? result.data[0] : result.data;
      var merged = Object.assign({}, local, payload, saved || {}, { synced: true });
      safe(function(){
        currentProfile = merged;
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));
        profilesById = profilesById || {};
        profilesById[String(merged.id)] = Object.assign({}, profilesById[String(merged.id)] || {}, merged);
      });
      window.__lajtDirectoryAuditV13.currentProfileSync = 'synced';
      return merged;
    }catch(error){
      window.__lajtDirectoryAuditV13.currentProfileSync = 'failed';
      auditError(error);
      console.warn('LAJT authenticated profile directory sync failed', error);
      return null;
    }
  }

  function friendState(id){
    return safe(function(){ return typeof getFriendStateForProfile === 'function' ? getFriendStateForProfile(id) : 'none'; }, 'none');
  }
  function friendButton(row){
    var state = friendState(row.id);
    if (state === 'friends') return '<button type="button" class="home-network-friend-action friends" disabled>Friends</button>';
    if (state === 'outgoing_pending') return '<button type="button" class="home-network-friend-action requested" disabled>Request sent</button>';
    return '<button type="button" class="home-network-friend-action" onclick="return window.lajtNativeAddFriend ? window.lajtNativeAddFriend(event,\''+esc(row.id)+'\') : false">Add</button>';
  }
  function render(rows, message){
    var mount = document.getElementById('homeNetworkFriendSearchResults');
    if (!mount) return;
    if (!Array.isArray(rows) || !rows.length){
      mount.innerHTML = '<div class="lajt-v9-search-status">'+esc(message || 'No matching real LAJT users found.')+'</div>';
      return;
    }
    mount.innerHTML = rows.map(function(row){
      var avatar = row.photo_url
        ? '<div class="home-network-friend-avatar"><img src="'+esc(row.photo_url)+'" alt=""></div>'
        : '<div class="home-network-friend-avatar">'+esc(initials(row.name))+'</div>';
      return '<div class="home-network-friend-result" data-profile-id="'+esc(row.id)+'"><button type="button" class="home-network-friend-main" onclick="return window.lajtOpenPersonCard ? window.lajtOpenPersonCard(event,\''+esc(row.id)+'\',\'Network search\') : false">'+avatar+'<span class="home-network-friend-copy"><strong>'+esc(row.name)+lajtGoogleBadge(row)+'</strong><span>'+esc(row.neighborhood)+' · '+esc(row.bio)+'</span></span></button>'+friendButton(row)+'</div>';
    }).join('');
    safe(function(){
      profilesById = profilesById || {};
      rows.forEach(function(row){ profilesById[row.id] = Object.assign({}, profilesById[row.id] || {}, row); });
    });
  }

  async function fetchProfilesWithJwt(ctx){
    var accessToken = ctx.session && ctx.session.access_token || '';
    if (!accessToken) throw new Error('Authenticated session token unavailable');
    var controller = new AbortController();
    var timeout = setTimeout(function(){ controller.abort(); }, 8000);
    try{
      var response = await fetch(String(SUPABASE_URL) + '/rest/v1/profiles?select=*&limit=' + MAX_DIRECTORY_ROWS, {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: 'Bearer ' + accessToken,
          Accept: 'application/json'
        },
        cache: 'no-store',
        signal: controller.signal
      });
      if (!response.ok){
        var detail = await response.text().catch(function(){ return ''; });
        var error = new Error('Profiles REST search failed (' + response.status + ')' + (detail ? ': ' + detail : ''));
        error.status = response.status;
        throw error;
      }
      return await response.json().catch(function(){ return []; });
    } finally {
      clearTimeout(timeout);
    }
  }

  async function fetchDirectory(query){
    var q = String(query || '').trim();
    var ctx = await authContext();
    var collected=await lajtV72Directory(ctx.client,q,24);
    window.__lajtDirectoryAuditV13.lastSearchSource='search_profiles RPC';
    var needle = q.toLowerCase();
    var filtered = mergeUnique(collected, ctx.user.id).filter(function(row){
      return !needle || haystack(row).indexOf(needle) >= 0;
    }).sort(function(a,b){ return String(a.name || '').localeCompare(String(b.name || '')); }).slice(0,12);

    window.__lajtDirectoryAuditV13.lastSearchCount = filtered.length;
    window.__lajtDirectoryAuditV13.lastError = null;
    return filtered;
  }

  async function runSearch(value){
    var query = String(value || '').trim();
    var sequence = ++requestSequence;
    if (!query){ render([], 'Start typing to find real Google-authenticated LAJT users.'); return; }
    render([], 'Searching live LAJT profiles…');
    try{
      var rows = await fetchDirectory(query);
      if (sequence !== requestSequence) return;
      render(rows, 'No matching real LAJT users found.');
    }catch(error){
      if (sequence !== requestSequence) return;
      auditError(error);
      console.warn('LAJT live directory V13 search failed', error);
      var message = errorMessage(error);
      if (/AUTH_REQUIRED/i.test(message)) render([], 'Sign in with Google to search the live LAJT directory.');
      else if (/row-level security|permission denied|42501|401|403|profiles.*failed/i.test(message)) render([], 'The live directory is blocked by Supabase profile permissions. Run the included directory SQL once.');
      else render([], 'Could not search live LAJT profiles right now.');
    }
  }
  window.lajtSearchProfilesLive = runSearch;

  function bindFinalInput(){
    var oldInput = document.getElementById('homeNetworkFriendSearchInput');
    if (!oldInput) return false;
    if (oldInput.dataset.lajtDirectoryV13 === '1') return true;

     
     
    var input = oldInput.cloneNode(true);
    input.value = oldInput.value || '';
    input.dataset.lajtReady = '1';
    input.dataset.lajtV9LiveSearch = '1';
    input.dataset.lajtDirectoryV13 = '1';
    oldInput.replaceWith(input);

    function queue(){
      clearTimeout(inputTimer);
      inputTimer = setTimeout(function(){ runSearch(input.value); }, 120);
    }
    input.addEventListener('input', queue);
    input.addEventListener('search', queue);
    input.addEventListener('focus', function(){ if (input.value.trim()) runSearch(input.value); });
    input.addEventListener('keydown', function(event){
      if (event.key === 'Enter'){
        event.preventDefault(); event.stopPropagation();
        clearTimeout(inputTimer);
        runSearch(input.value);
      }
    });
    window.__lajtDirectoryAuditV13.inputHandler = 'bound';
    return true;
  }

  async function subscribe(){
    if (directoryChannel) return;
    try{
      var ctx = await authContext();
      if (!ctx.client.channel) return;
      directoryChannel = ctx.client.channel('lajt-profile-directory-v13')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, function(){
          var input = document.getElementById('homeNetworkFriendSearchInput');
          if (input && input.value.trim()) runSearch(input.value);
        }).subscribe();
    }catch(error){ console.warn('LAJT profile directory realtime subscription unavailable', error); }
  }

  async function settle(){
    bindFinalInput();
    try{
      var ctx = await authContext();
      await syncCurrentAuthenticatedProfile(ctx);
      subscribe();
      var input = document.getElementById('homeNetworkFriendSearchInput');
      if (input && input.value.trim()) runSearch(input.value);
    }catch(error){
      if (!/AUTH_REQUIRED/.test(errorMessage(error))) console.warn('LAJT directory settle skipped', error);
    }
  }

  var observer = new MutationObserver(function(mutations){
    if (!mutations.some(function(mutation){ return mutation.addedNodes && mutation.addedNodes.length; })) return;
    clearTimeout(rebindTimer);
    rebindTimer = setTimeout(bindFinalInput, 30);
  });
  observer.observe(document.body, { childList: true, subtree: true });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', settle);
  else settle();
  window.addEventListener('pageshow', function(){ setTimeout(settle, 20); });

  try{
    ensureSupabaseClient().then(function(client){
      if (!client || !client.auth || !client.auth.onAuthStateChange) return;
      client.auth.onAuthStateChange(function(event, session){
        if (event === 'SIGNED_OUT'){
          requestSequence++;
          return;
        }
        if (session && session.user) setTimeout(settle, 0);
      });
    });
  }catch(_){}

  [200,700,1600,3200].forEach(function(delay){ setTimeout(settle, delay); });
})();
;
(function(){
  if(window.__LAJT_SOCIAL_CONTEXT_ARCHITECTURE_V14__)return;
  window.__LAJT_SOCIAL_CONTEXT_ARCHITECTURE_V14__=true;

  var LAST_SEEN_KEY='lajt_last_meaningful_visit_v11';
  var syncQueued=false;
  var slowQueued=false;
  var observerTimer=null;

  function safe(fn,fallback){try{return fn();}catch(_){return fallback;}}
  function esc(value){try{return typeof escapeHtml==='function'?escapeHtml(String(value==null?'':value)):String(value==null?'':value).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);});}catch(_){return String(value==null?'':value);}}
  function uuid(value){return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value||''));}
  function meId(){return String(safe(function(){return currentProfile&&currentProfile.id;},'')||'');}
  function isAuthed(){return uuid(meId())&&document.body.classList.contains('lajt-real-auth');}
  function events(){return (safe(function(){return allEvents;},[])||[]).filter(Boolean);}
  function eventById(id){return events().find(function(item){return String(item&&item.id||'')===String(id||'');})||null;}
  function profileById(id){var p=safe(function(){return profilesById&&profilesById[String(id)];},null);return p&&!p.is_mock&&!isMockProfile(p)?p:(String(currentProfile?.id||'')===String(id)&&!currentProfile?.is_mock?currentProfile:null);}
  function isMockProfile(p){var text=[p&&p.id,p&&p.name,p&&p.display_name,p&&p.full_name].filter(Boolean).join(' ').toLowerCase();return !p||/mock|demo_|seed_|mock_/.test(text);}
  function profileName(p){return String(safe(function(){return profileDisplayName(p);},'')||p&&p.display_name||p&&p.full_name||p&&p.name||'LAJT member').replace(/\s*[·|-]\s*MOCK USER.*$/i,'').trim();}
  function profilePhoto(p){return String(safe(function(){return profileAvatarUrl(p);},'')||p&&p.photo_url||p&&p.avatar_url||p&&p.picture||'');}
  function profileHood(p){return String(safe(function(){return profileNeighborhood(p);},'')||p&&p.neighborhood||p&&p.region||p&&p.city||'Los Angeles');}
  function initials(name){return String(name||'LA').trim().split(/\s+/).map(function(part){return part.charAt(0)||'';}).join('').slice(0,2).toUpperCase()||'LA';}
  function friendIds(){return (safe(function(){return getAcceptedFriendIdsForCurrentProfile();},[])||[]).map(String).filter(uuid);}
  function attendeeIds(eventId){return Array.from(new Set((safe(function(){return countsByEvent[String(eventId)].profileIds;},[])||[]).map(String))).filter(function(id){return uuid(id)&&!!profileById(id);});}
  function userGoing(eventId){return safe(function(){return userRsvpEventIds.has(String(eventId));},false)||!!safe(function(){return localActions[String(eventId)].going;},false);}
  function currentHood(){return profileHood(safe(function(){return currentProfile;},{})).toLowerCase();}
  function sameArea(p){var mine=currentHood(),other=profileHood(p).toLowerCase();return !!(mine&&other&&(mine===other||mine.indexOf(other)>=0||other.indexOf(mine)>=0));}
  function mutualCount(personId){
    var mine=new Set(friendIds()),person=String(personId||''),theirs=new Set();
    (safe(function(){return acceptedFriendshipsCache;},[])||[]).forEach(function(row){var a=String(row.user_a||row.profile_a_id||''),b=String(row.user_b||row.profile_b_id||'');if(a===person)theirs.add(b);if(b===person)theirs.add(a);});
    var count=0;theirs.forEach(function(id){if(mine.has(id))count++;});return count;
  }
  function sharedEvents(personId,limit,excludeEventId){
    var person=String(personId||''),exclude=String(excludeEventId||''),now=Date.now();
    return events().filter(function(event){var eid=String(event.id||'');return eid&&eid!==exclude&&userGoing(eid)&&attendeeIds(eid).indexOf(person)>=0&&new Date(event.start_time||0).getTime()>=now-120*86400000;}).sort(function(a,b){return new Date(b.start_time||0)-new Date(a.start_time||0);}).slice(0,limit||3);
  }
  function upcomingForMe(limit){var now=Date.now();return events().filter(function(event){return userGoing(event.id)&&new Date(event.start_time||0).getTime()>=now;}).sort(function(a,b){return new Date(a.start_time||0)-new Date(b.start_time||0);}).slice(0,limit||3);}
  function cardEventId(card){
    var id=card&&card.getAttribute('data-event-id');if(id)return id;
    var text=String(card&&card.getAttribute('onclick')||'')+' '+Array.from(card?card.querySelectorAll('[onclick]'):[]).map(function(node){return node.getAttribute('onclick')||'';}).join(' ');
    var match=text.match(/(?:openEventModal|handleGoing|openSendToFriend)\(['"]([^'"]+)/);return match?match[1]:'';
  }
  function relativeTime(value){
    var time=new Date(value||0).getTime();if(!time)return '';
    var delta=Date.now()-time,abs=Math.abs(delta),future=delta<0;
    if(abs<60000)return 'now';
    if(abs<3600000)return Math.max(1,Math.round(abs/60000))+'m';
    if(abs<86400000)return Math.max(1,Math.round(abs/3600000))+'h';
    if(abs<604800000)return Math.max(1,Math.round(abs/86400000))+'d';
    return new Date(time).toLocaleDateString(undefined,{month:'short',day:'numeric'});
  }
  function highValueNotification(item){
    if(!item)return false;
    var type=String(item.type||item.entity_type||'').toLowerCase();
    var text=[item.title,item.body,item.message].filter(Boolean).join(' ').toLowerCase();
    return /(invite|friend_request|friend_connected|accepted|connection|message|event_change|event_update|event_reminder|starts|going)/.test(type+' '+text)&&!/org_new_event|joined_network|new_member/.test(type);
  }
  function previewRows(){
     
    var last=Number(localStorage.getItem(LAST_SEEN_KEY)||0),rows=[],seen=new Set();
    function add(row,key){if(!key||seen.has(key))return;seen.add(key);rows.push(row);}
    (safe(function(){return durableNotifications;},[])||[]).filter(highValueNotification).forEach(function(item){
      var created=new Date(item.created_at||0).getTime();if(item.read_at&&last&&created<=last)return;
      var payload=safe(function(){return typeof notificationPayload==='function'?notificationPayload(item):{};},{}),eventId=String(item.event_id||(item.entity_type==='event'&&item.entity_id)||payload.event_id||''),personId=String(item.actor_profile_id||payload.actor_profile_id||'');
      add({kind:'durable',notificationId:String(item.id||''),title:item.title||item.body||'New network activity',sub:item.body&&item.title?item.body:(eventById(eventId)&&eventById(eventId).title)||'Open the update',eventId:eventId,personId:personId,time:item.created_at||0},'d|'+String(item.id||item.type+'|'+item.created_at));
    });
    (safe(function(){return localNotifications;},[])||[]).filter(function(item){return !item.dismissed&&highValueNotification(item);}).forEach(function(item){
      var created=new Date(item.created_at||item.createdAt||0).getTime();if(item.read===true&&last&&created<=last)return;
      var eventId=String(item.event_id||item.eventId||''),personId=String(item.actor_profile_id||item.profile_id||'');
      add({kind:'local',notificationId:String(item.id||''),title:item.title||item.body||item.message||'New network activity',sub:item.body||item.message||'Open the update',eventId:eventId,personId:personId,time:item.created_at||item.createdAt||0},'l|'+String(item.id||item.type+'|'+created));
    });
    if(last){
      events().forEach(function(event){
        var eventId=String(event.id||''),updated=new Date(event.updated_at||event.created_at||0).getTime();
        if(!eventId||updated<=last)return;
        if(userGoing(eventId))add({kind:'event',title:event.title||'An event in your Agenda was updated',sub:'Updated event in your Agenda',eventId:eventId,time:updated},'e|'+eventId+'|'+updated);
        var friends=new Set(friendIds()),friendPeople=attendeeIds(eventId).filter(function(id){return friends.has(id);}).map(profileById).filter(Boolean);
        if(friendPeople.length){var names=friendPeople.slice(0,2).map(profileName).join(' and ');add({kind:'event',title:names+' '+(friendPeople.length===1?'is':'are')+' going',sub:event.title||'Upcoming event',eventId:eventId,personId:String(friendPeople[0].id||''),time:updated},'f|'+eventId+'|'+friendPeople.map(function(p){return p.id;}).join(','));}
      });
    }
    var real=rows.sort(function(a,b){return new Date(b.time||0)-new Date(a.time||0);}).slice(0,1);
    var now=Date.now(),eventPool=events().filter(function(event){return new Date(event.start_time||0).getTime()>=now;}).sort(function(a,b){return new Date(a.start_time||0)-new Date(b.start_time||0);});
    var demo=[
      {kind:'demo',title:'Maya Cohen · MOCK PROFILE is going',sub:(eventPool[0]&&eventPool[0].title)||'Sample event activity',eventId:String(eventPool[0]&&eventPool[0].id||''),time:now-3*60000,isMock:true,mockPhoto:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face'},
      {kind:'demo',title:'Noah Ezra · MOCK PROFILE liked an event',sub:(eventPool[1]&&eventPool[1].title)||'Sample interest activity',eventId:String(eventPool[1]&&eventPool[1].id||''),time:now-11*60000,isMock:true,mockPhoto:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&crop=face'},
    ];
    return real;
  }
  function previewAvatar(row){
    if(row&&row.isMock)return '<span class="lajt-home-social-preview-avatar lajt-home-social-preview-avatar-mock-v15"><img src="'+esc(row.mockPhoto||'')+'" alt=""></span>';
    var p=profileById(row.personId),photo=p&&profilePhoto(p),name=p&&profileName(p);
    if(p)return '<span class="lajt-home-social-preview-avatar">'+(photo?'<img src="'+esc(photo)+'" alt="">':esc(initials(name)))+'</span>';
    return '<span class="lajt-home-social-preview-avatar event" aria-hidden="true">✦</span>';
  }
  function ensureHomePreview(){
    var hero=document.getElementById('homeHero');if(!hero)return;
    var card=document.getElementById('lajtHomeSocialPreviewV14');
    if(!card){card=document.createElement('section');card.id='lajtHomeSocialPreviewV14';card.className='lajt-home-social-preview-v14';card.setAttribute('aria-live','polite');}
    var anchor=document.getElementById('lajtFirstValueV11')||hero;
    if(card.previousElementSibling!==anchor)anchor.insertAdjacentElement('afterend',card);
    var rows=previewRows();
    card.classList.toggle('visible',rows.length>0);card.hidden=!rows.length;
    if(!rows.length){card.innerHTML='';return;}
    var hasMock=rows.some(function(row){return !!row.isMock;});
    var kicker=hasMock?'Facebook-style activity demo':'Since your last visit';
    var heading=hasMock?'See how your LAJT activity will look':'Your Jewish LA updates';
    card.innerHTML='<div class="lajt-home-social-preview-head"><div><div class="lajt-home-social-preview-kicker">'+esc(kicker)+'</div><h2>'+esc(heading)+'</h2></div><button type="button" class="lajt-home-social-preview-all" onclick="return window.lajtOpenNetworkV14()">View all</button></div><div class="lajt-home-social-preview-list">'+rows.map(function(row){return '<button type="button" class="lajt-home-social-preview-row" data-kind="'+esc(row.kind)+'" data-notification-id="'+esc(row.notificationId||'')+'" data-event-id="'+esc(row.eventId||'')+'" data-profile-id="'+esc(row.personId||'')+'">'+previewAvatar(row)+'<span class="lajt-home-social-preview-copy"><strong>'+esc(row.title)+'</strong><span>'+esc(row.sub||'Open update')+'</span></span><span class="lajt-home-social-preview-time">'+esc(relativeTime(row.time))+'</span></button>';}).join('')+'</div>';
  }
  window.lajtOpenNetworkV14=function(){try{setFeedSubTab('agenda');}catch(_){}setTimeout(function(){var section=document.getElementById('agendaSection');if(section)window.scrollTo({top:Math.max(0,section.offsetTop-84),behavior:'smooth'});},30);return false;};

  function enhanceEventCards(){
    var friendSet=new Set(friendIds());
    document.querySelectorAll('#feed>.card,#monthCalendarEventDrop>.card,#planBody .card,#eventModalContent .card').forEach(function(card,index){
      var eventId=cardEventId(card);if(!eventId)return;
      var ids=attendeeIds(eventId),people=ids.map(profileById).filter(Boolean).sort(function(a,b){return Number(friendSet.has(String(b.id)))-Number(friendSet.has(String(a.id)))||profileName(a).localeCompare(profileName(b));});
      var footer=card.querySelector('.lajt-social-going-footer,.premium-attendee-strip');
      if(footer){
        footer.setAttribute('data-event-id',eventId);
        footer.querySelectorAll('.lajt-social-face').forEach(function(face){var personId=String(face.getAttribute('data-lajt-person-id')||'');var p=profileById(personId);face.setAttribute('role','button');face.setAttribute('tabindex','0');face.setAttribute('aria-label',p?('View '+profileName(p)+' profile'):'View attendee profile');});
        var total=footer.querySelector('.lajt-social-going-total');if(total){total.setAttribute('role','button');total.setAttribute('tabindex','0');total.dataset.eventId=eventId;total.setAttribute('aria-label','See everyone going to '+String(eventById(eventId)&&eventById(eventId).title||'this event'));}
        var copy=footer.querySelector('.lajt-social-going-copy');
         
      }
      card.querySelectorAll('.lajt-plan-btn,.going-btn,.like-btn,.saved-btn').forEach(function(button){button.setAttribute('aria-pressed',button.classList.contains('active')?'true':'false');});
      card.style.contentVisibility=index<2&&card.parentElement&&card.parentElement.id==='feed'?'visible':card.style.contentVisibility;
    });
  }
  function agendaContext(){
    var last=Number(localStorage.getItem(LAST_SEEN_KEY)||0),friends=new Set(friendIds());
    document.querySelectorAll('#planBody .card').forEach(function(card){
      var eventId=cardEventId(card),event=eventById(eventId);if(!eventId||!event)return;
      var parts=[],friendCount=attendeeIds(eventId).filter(function(id){return friends.has(id);}).length,updated=new Date(event.updated_at||event.created_at||0).getTime(),start=new Date(event.start_time||0).getTime(),hours=(start-Date.now())/3600000;
      if(friendCount)parts.push(friendCount+' friend'+(friendCount===1?' is':'s are')+' going');
      if(last&&updated>last)parts.push('Event details updated');
      if(hours>=0&&hours<24)parts.push(hours<1?'Starts within the hour':'Starts in '+Math.max(1,Math.round(hours))+'h');
      var note=card.querySelector('.lajt-agenda-context-v14');
      if(!parts.length){if(note)note.remove();return;}
      if(!note){note=document.createElement('div');note.className='lajt-agenda-context-v14';var footer=card.querySelector('.lajt-social-going-footer,.premium-attendee-strip');if(footer)footer.insertAdjacentElement('beforebegin',note);else card.appendChild(note);}
      note.textContent=parts.join(' · ');
    });
  }
  function enrichDirectory(){
    document.querySelectorAll('#homeNetworkFriendSearchResults .home-network-friend-result[data-profile-id]').forEach(function(row){
      var id=String(row.getAttribute('data-profile-id')||''),p=profileById(id),copy=row.querySelector('.home-network-friend-copy');if(!p||!copy)return;
      var existing=copy.querySelector('.lajt-directory-context-v14');if(existing)existing.remove();
      var shared=sharedEvents(id,3),mutual=mutualCount(id),parts=[];if(sameArea(p))parts.push('Nearby');if(mutual)parts.push(mutual+' mutual friend'+(mutual===1?'':'s'));if(shared.length)parts.push(shared.length+' shared event'+(shared.length===1?'':'s'));if(!parts.length)parts.push('Real LAJT profile');
      copy.insertAdjacentHTML('beforeend','<span class="lajt-directory-context-v14">'+esc(parts.join(' · '))+'</span>');
    });
  }
  function enrichProfileContext(){
    document.querySelectorAll('.lajt-profile-social-context[data-person],.lajt-profile-social-context[data-own="1"]').forEach(function(section){
      var existing=section.querySelector('.lajt-profile-shared-events-v14');if(existing)existing.remove();
      var own=section.getAttribute('data-own')==='1';
      if(own)return;
      var personId=String(section.getAttribute('data-person')||''),list=sharedEvents(personId,2);if(!list.length)return;
      var title='Events you share';
      var html='<div class="lajt-profile-shared-events-v14" aria-label="'+esc(title)+'">'+list.map(function(event){return '<span>'+esc(lajtDisplayTitle(event.title||'Jewish LA event'))+'</span>';}).join('')+'</div>';
      var note=section.querySelector('.lajt-profile-social-note');if(note)note.insertAdjacentHTML('beforebegin',html);else section.insertAdjacentHTML('beforeend',html);
    });
  }
  function syncNavigationAndBadges(){
    document.querySelectorAll('.bottom .tab').forEach(function(tab){if(tab.classList.contains('active'))tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');});
    var count=safe(function(){return typeof getUnreadNotificationCount==='function'?Number(getUnreadNotificationCount())||0:0;},0),bell=document.querySelector('[onclick*="handleNotificationBellClick"]');if(bell)bell.setAttribute('aria-label',count?(count+' unread notifications'):'Notifications');
    document.querySelectorAll('#notificationPopover .notification-popover-item').forEach(function(item){var title=item.querySelector('strong');item.setAttribute('aria-label',String(title&&title.textContent||'Open notification'));});
  }
  function optimizeMedia(){
    document.querySelectorAll('#feed>.card').forEach(function(card,index){card.style.contentVisibility=index<2?'visible':'auto';card.style.containIntrinsicSize=index<2?'':'720px';});
    document.querySelectorAll('#feed>.card img,#monthCalendarEventDrop img,#planBody .card img,#facebookInspiredHome img').forEach(function(img,index){img.decoding='async';if(index<2&&img.closest('#feed')){img.loading='eager';try{img.fetchPriority='high';}catch(_){}}else img.loading='lazy';if(img.classList.contains('image')&&!img.getAttribute('width')){img.setAttribute('width','800');img.setAttribute('height','450');}});
  }
  function fastSync(){syncQueued=false;ensureHomePreview();enhanceEventCards();agendaContext();syncNavigationAndBadges();optimizeMedia();}
  function slowSync(){slowQueued=false;enrichDirectory();enrichProfileContext();}
  function schedule(){if(!syncQueued){syncQueued=true;requestAnimationFrame(fastSync);}if(!slowQueued){slowQueued=true;(window.requestIdleCallback||function(fn){return setTimeout(fn,80);})(slowSync,{timeout:300});}}

  document.addEventListener('click',function(event){
    var preview=event.target&&event.target.closest&&event.target.closest('.lajt-home-social-preview-row');
    if(preview){var kind=String(preview.dataset.kind||''),notificationId=String(preview.dataset.notificationId||''),eventId=String(preview.dataset.eventId||''),profileId=String(preview.dataset.profileId||'');if(notificationId&&typeof handleNotificationClick==='function')return void handleNotificationClick(kind,notificationId);if(eventId&&typeof openEventModal==='function')return void openEventModal(eventId);if(profileId&&typeof window.lajtOpenPersonCard==='function')return void window.lajtOpenPersonCard(event,profileId,'Home update');return void window.lajtOpenNetworkV14();}
    var total=event.target&&event.target.closest&&event.target.closest('.lajt-social-going-total[data-event-id]');if(total&&typeof openEventModal==='function'){event.stopPropagation();openEventModal(total.dataset.eventId);return;}
    var action=event.target&&event.target.closest&&event.target.closest('.lajt-plan-btn,.going-btn,.like-btn,.saved-btn,.lajt-invite-btn,.home-network-friend-action');if(action){setTimeout(function(){action.classList.add('lajt-action-confirmed-v14');schedule();setTimeout(function(){action.classList.remove('lajt-action-confirmed-v14');},380);},20);}
  },true);
  document.addEventListener('keydown',function(event){var target=event.target;if((event.key==='Enter'||event.key===' ')&&target&&target.classList&&target.classList.contains('lajt-social-going-total')){event.preventDefault();if(target.dataset.eventId&&typeof openEventModal==='function')openEventModal(target.dataset.eventId);}});

  var observer=new MutationObserver(function(mutations){if(!mutations.some(function(mutation){return mutation.addedNodes&&mutation.addedNodes.length;}))return;clearTimeout(observerTimer);observerTimer=setTimeout(schedule,24);});
  observer.observe(document.body,{childList:true,subtree:true});
  ['lajt:events-rendered','lajt:events-loaded','lajt:profile-rendered'].forEach(function(name){window.addEventListener(name,schedule);});
  window.addEventListener('pageshow',schedule);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',schedule);else schedule();

  (window.requestIdleCallback||function(fn){return setTimeout(fn,350);})(function(){if(isAuthed())safe(function(){if(typeof loadFriendBackendData==='function')Promise.resolve(loadFriendBackendData()).finally(schedule);});},{timeout:1200});
})();
;
(function(){
  if(window.__LAJT_MOCK_ACTIVITY_CALENDAR_ONBOARDING_V15__)return;
  window.__LAJT_MOCK_ACTIVITY_CALENDAR_ONBOARDING_V15__=true;

  function disableInitialOnboarding(){
    var overlay=document.getElementById('onboardingOverlay');
    if(overlay){overlay.hidden=true;overlay.setAttribute('aria-hidden','true');overlay.classList.remove('visible','open','active');overlay.style.setProperty('display','none','important');}
    document.body.classList.remove('modal-open');
  }
  try{maybeShowOnboardingModal=function(){return false;};window.maybeShowOnboardingModal=maybeShowOnboardingModal;}catch(_){window.maybeShowOnboardingModal=function(){return false;};}

  function ensureMiniCalendarToggle(){
    var calendar=document.getElementById('eventCalendarModule');
    if(!calendar)return;
    var button=document.getElementById('lajtMiniCalendarToggleV15');
    if(!button){
      button=document.createElement('button');
      button.type='button';
      button.id='lajtMiniCalendarToggleV15';
      button.className='lajt-mini-calendar-toggle-row-v15';
      button.setAttribute('aria-controls','eventCalendarModule monthCalendarEventDrop');
      button.innerHTML='<span class="lajt-mini-calendar-toggle-copy-v15"><strong>Browse by date</strong><span>Find events on a specific day</span></span><span class="lajt-mini-calendar-toggle-state-v15">Show calendar</span>';
      calendar.insertBefore(button,calendar.firstChild);
    }
    if(calendar.dataset.lajtMiniCalendarInitializedV15!=='1'){
      calendar.dataset.lajtMiniCalendarInitializedV15='1';
      calendar.classList.add('lajt-mini-calendar-collapsed-v15');
      button.setAttribute('aria-expanded','false');
      var drop=document.getElementById('monthCalendarEventDrop');
      if(drop)drop.classList.add('lajt-mini-calendar-drop-collapsed-v15');
    }
  }

  window.lajtToggleMiniCalendarV15=function(){
    var calendar=document.getElementById('eventCalendarModule');
    var button=document.getElementById('lajtMiniCalendarToggleV15');
    if(!calendar||!button)return false;
    var collapsed=calendar.classList.toggle('lajt-mini-calendar-collapsed-v15');
    button.setAttribute('aria-expanded',collapsed?'false':'true');
    var state=button.querySelector('.lajt-mini-calendar-toggle-state-v15');
    if(state)state.textContent=collapsed?'Show calendar':'Hide calendar';
    var drop=document.getElementById('monthCalendarEventDrop');
    if(drop)drop.classList.toggle('lajt-mini-calendar-drop-collapsed-v15',collapsed);
    return false;
  };

  document.addEventListener('click',function(event){
    var button=event.target&&event.target.closest&&event.target.closest('#lajtMiniCalendarToggleV15');
    if(button){event.preventDefault();window.lajtToggleMiniCalendarV15();}
  },true);

  function settle(){disableInitialOnboarding();ensureMiniCalendarToggle();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',settle);else settle();
  window.addEventListener('pageshow',settle);
  ['lajt:events-rendered','lajt:events-loaded','lajt:calendar-fresh'].forEach(function(name){window.addEventListener(name,function(){setTimeout(settle,20);});});
  [100,450,1200,2600].forEach(function(delay){setTimeout(settle,delay);});
})();
;
(function(){
  if(window.__LAJT_SOCIAL_HERO_ACTIONS_GOOGLE_V16__)return;
  window.__LAJT_SOCIAL_HERO_ACTIONS_GOOGLE_V16__=true;

  var activeMode='tonight';
  var observerTimer=null;

  function safe(fn,fallback){try{return fn();}catch(_){return fallback;}}
  function esc(value){try{return typeof escapeHtml==='function'?escapeHtml(String(value==null?'':value)):String(value==null?'':value).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]);});}catch(_){return String(value==null?'':value);}}
  function events(){return (safe(function(){return Array.isArray(allEvents)?allEvents:[];},[])||[]).filter(Boolean);}
  function startMs(event){var value=event&&(event.start_time||event.starts_at||event.start);var ms=value?new Date(value).getTime():NaN;return Number.isFinite(ms)?ms:0;}
  function endMs(event){var value=event&&(event.end_time||event.ends_at||event.end);var ms=value?new Date(value).getTime():NaN;return Number.isFinite(ms)?ms:startMs(event)+4*3600000;}
  function laDateKey(value){var date=value instanceof Date?value:new Date(value);if(!Number.isFinite(date.getTime()))return'';try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}catch(_){return date.toISOString().slice(0,10);}}
  function eventText(event){return [event&&event.title,event&&event.category,event&&event.description,event&&event.organization,event&&event.org].filter(Boolean).join(' ').toLowerCase();}
  function shabbatLike(event){return /shabbat|havdalah|friday night|kabbalat|oneg|erev shabbat/.test(eventText(event));}
  function upcoming(){var now=Date.now();return events().filter(function(event){return endMs(event)>=now-5*60000;}).sort(function(a,b){return startMs(a)-startMs(b);});}
  function tonightEvents(){var today=laDateKey(new Date());return upcoming().filter(function(event){return laDateKey(startMs(event))===today;}).slice(0,5);}
  function shabbatEvents(){return upcoming().filter(shabbatLike).slice(0,5);}
  function nextFive(){return upcoming().slice(0,5);}
  function selectedEvents(mode){return mode==='shabbat'?shabbatEvents():(mode==='upcoming'?nextFive():tonightEvents());}
  function profile(id){return safe(function(){return profilesById&&profilesById[String(id)];},null);}
  function profileName(person){return String(safe(function(){return profileDisplayName(person);},'')||person&&person.display_name||person&&person.full_name||person&&person.name||'LAJT member').replace(/\s*[·|-]\s*MOCK (?:USER|PROFILE).*$/i,'').trim();}
  function profilePhoto(person){return String(safe(function(){return profileAvatarUrl(person);},'')||person&&person.photo_url||person&&person.avatar_url||person&&person.picture||'');}
  function initials(name){return String(name||'LA').trim().split(/\s+/).map(function(part){return part.charAt(0);}).join('').slice(0,2).toUpperCase();}
  function countInfo(eventId){return safe(function(){return (countsByEvent&&countsByEvent[String(eventId)])||{};},{});}
  function attendeeIds(eventId){return Array.from(new Set((countInfo(eventId).profileIds||[]).map(String))).filter(Boolean);}
  function friendIds(){return safe(function(){return typeof getAcceptedFriendIdsForCurrentProfile==='function'?getAcceptedFriendIdsForCurrentProfile().map(String):[];},[]);}
  function timeLabel(event,mode){
    var date=new Date(startMs(event));if(!Number.isFinite(date.getTime()))return mode==='tonight'?'TONIGHT':'UPCOMING';
    var time=safe(function(){return new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'}).format(date);},'');
    if(mode==='tonight')return 'TONIGHT · '+time;
    var day=safe(function(){return new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',month:'short',day:'numeric'}).format(date);},'UPCOMING');
    return day.toUpperCase()+(time?' · '+time:'');
  }
  function eventImage(event){return (typeof lajtArchiveFlyer==='function' && lajtArchiveFlyer(event)) || String(event&&(event.image_url||event.image||event.flyer_url||event.photo_url||event.thumbnail_url)||'');}
  function compactFaces(eventId){
    var ids=attendeeIds(eventId),people=ids.map(profile).filter(Boolean).slice(0,2),total=Math.max(Number(countInfo(eventId).rsvps||0),ids.length),html='';
    if(people.length){html='<span class="lajt-hero-event-faces-v16">'+people.map(function(person){var photo=profilePhoto(person),name=profileName(person);return '<span class="lajt-hero-event-face-v16">'+(photo?'<img src="'+esc(photo)+'" alt="">':esc(initials(name)))+'</span>';}).join('')+'</span>';}
    var more=Math.max(0,total-people.length);if(total>0)html+='<span class="lajt-hero-event-more-v16">+'+more+'</span>';
    return html;
  }
  function compactRow(event,mode){
    var id=String(event&&event.id||''),fallbackImg=safe(function(){return typeof eventPlaceholderImage==='function'?eventPlaceholderImage(event):'';},''),img=eventImage(event)||fallbackImg,org=String(event&&(event.organization||event.org||event.organizer)||'Jewish LA'),area=String(event&&(event.neighborhood||event.region||event.location)||'Los Angeles');
    return '<button type="button" class="lajt-hero-event-row-v16" data-event-id="'+esc(id)+'" aria-label="Open '+esc(event&&event.title||'event')+'">'
      +'<span class="lajt-hero-event-media-v16">'+(img?'<img src="'+esc(img)+'" data-placeholder-src="'+esc(fallbackImg)+'" alt="" loading="lazy" decoding="async" onerror="if(this.dataset.placeholderSrc&&this.src!==this.dataset.placeholderSrc){this.src=this.dataset.placeholderSrc}else{this.style.display=\'none\'}">':'✦')+'</span>'
      +'<span class="lajt-hero-event-copy-v16"><span class="lajt-hero-event-time-v16">'+esc(timeLabel(event,mode))+'</span><span class="lajt-hero-event-title-v16">'+esc(lajtDisplayTitle(event&&event.title||'Jewish LA event'))+'</span><span class="lajt-hero-event-org-v16">'+esc(org)+'</span><span class="lajt-hero-event-location-v16">⌖ '+esc(area)+'</span></span>'
      +'<span class="lajt-hero-event-side-v16">'+compactFaces(id)+'<span class="lajt-hero-event-arrow-v16" aria-hidden="true">›</span></span></button>';
  }
  function updateModeButtons(){document.querySelectorAll('[data-lajt-hero-mode-v16]').forEach(function(button){var active=button.getAttribute('data-lajt-hero-mode-v16')===activeMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',active?'true':'false');});}
  function renderPanel(force){
    var panel=document.getElementById('lajtHeroEventPanelV16');if(!panel)return;
    var list=selectedEvents(activeMode),signature=activeMode+'|'+list.map(function(event){return String(event&&event.id||'');}).join('|')+'|'+list.map(function(event){return Number(countInfo(event&&event.id).rsvps||0);}).join('|');
    if(!force&&panel.dataset.signature===signature)return;panel.dataset.signature=signature;
    panel.innerHTML='<h2 class="home-discovery-heading">'+(activeMode==='shabbat'?'Shabbat plans':activeMode==='upcoming'?'Coming up':'Happening tonight')+'</h2>'+(list.length?list.map(function(event){return compactRow(event,activeMode);}).join(''):'<div class="lajt-hero-event-empty-v16">No matching events are available right now.'+(activeMode!=='upcoming'?' <button type="button" class="feed-state-btn" onclick="return window.lajtShowHeroEventsV16(\'upcoming\',false)">Browse upcoming</button>':'')+'</div>');
    updateModeButtons();
  }
  function updateStats(){
    var wrap=document.getElementById('heroStats');if(!wrap)return;
    var friends=new Set(friendIds()),tonight=tonightEvents(),up=upcoming(),friendPeople=new Set(),friendPlans=new Set(),liked=0;
    tonight.forEach(function(event){attendeeIds(event.id).forEach(function(id){if(friends.has(String(id)))friendPeople.add(String(id));});});
    up.forEach(function(event){var ids=attendeeIds(event.id);if(ids.some(function(id){return friends.has(String(id));}))friendPlans.add(String(event.id));liked+=Number(countInfo(event.id).likes||0);});
    var pending=safe(function(){return typeof getPendingIncomingFriendRequests==='function'?getPendingIncomingFriendRequests().length:0;},0);
    var invites=safe(function(){return Array.isArray(eventInvitesCache)?eventInvitesCache.filter(function(item){return String(item&&item.status||'sent')==='sent';}).length:0;},0);
    var values={friendsTonight:friendPeople.size,friendPlans:friendPlans.size,friendLikes:liked,invites:pending+invites};
    Object.keys(values).forEach(function(key){var node=wrap.querySelector('[data-stat="'+key+'"] .hero-stat-num');var value=String(values[key]);if(node&&node.textContent!==value)node.textContent=value;});
  }
  function buildHero(){
    var hero=document.getElementById('homeHero');if(!hero||hero.dataset.lajtV16==='1')return;
    var eyebrow=String((hero.querySelector('.hero-eyebrow')&&hero.querySelector('.hero-eyebrow').textContent)||'Community feed · Live in Jewish LA');
    hero.dataset.lajtV16='1';
    hero.innerHTML='<div class="hero-card-glow" aria-hidden="true"></div><div class="hero-eyebrow">'+esc(eyebrow)+'</div><h1 class="hero-title">Your Jewish LA.<br><em>Find your people.</em></h1><p class="hero-subtitle">Make plans, meet friends and discover what’s happening near you.</p><div class="hero-stats" id="heroStats" role="group" aria-label="Live network counts"><div class="hero-stat" data-stat="friendsTonight"><span class="hero-stat-num">0</span><span class="hero-stat-label">Friends going tonight</span></div><div class="hero-stat" data-stat="friendPlans"><span class="hero-stat-num">0</span><span class="hero-stat-label">Plans friends RSVP’d to</span></div><div class="hero-stat" data-stat="friendLikes"><span class="hero-stat-num">0</span><span class="hero-stat-label">Event likes</span></div><div class="hero-stat" data-stat="invites"><span class="hero-stat-num">0</span><span class="hero-stat-label">Invites + requests</span></div></div><div class="lajt-hero-primary-actions-v16"><button type="button" class="lajt-hero-primary-btn-v16 primary" data-lajt-hero-mode-v16="tonight">Explore tonight <span aria-hidden="true">→</span></button><button type="button" class="lajt-hero-primary-btn-v16 secondary" id="lajtFindFriendsV16">Find friends <span aria-hidden="true">＋</span></button></div><div class="lajt-hero-filter-actions-v16"><button type="button" class="lajt-hero-filter-btn-v16" data-lajt-hero-mode-v16="shabbat"><span aria-hidden="true">♨</span>Shabbat</button><button type="button" class="lajt-hero-filter-btn-v16" data-lajt-hero-mode-v16="upcoming"><span aria-hidden="true">▣</span>Upcoming</button></div>';
  }
  function removeOldQuickButtons(){
    document.querySelectorAll('#feedSection .home-quick-filters,#feedSection #homeQuickFilters,#feedSection .hero-quick-filters,#feedSection .home-hero-quick-actions').forEach(function(node){node.remove();});
    var hero=document.getElementById('homeHero');if(!hero)return;
    hero.querySelectorAll('button').forEach(function(button){var label=String(button.textContent||'').trim();if(/^(Area|Date|Vibe|Search|Map View)$/i.test(label))button.remove();});
  }
  function ensureStructure(){
    var hero=document.getElementById('homeHero'),calendar=document.getElementById('eventCalendarModule');if(!hero||!calendar)return;
    var section=hero.closest('#feedSection');if(!section)return;var feed=section.querySelector('#feed');if(!feed)return;var parent=feed.parentElement;if(!parent)return;
    var cluster=document.getElementById('lajtHeroClusterV16');if(!cluster){cluster=document.createElement('section');cluster.id='lajtHeroClusterV16';cluster.setAttribute('aria-label','Jewish LA social and event shortcuts');parent.insertBefore(cluster,parent.querySelector('#feed'));}
    if(hero.parentElement!==cluster)cluster.insertBefore(hero,cluster.firstChild);
    var panel=document.getElementById('lajtHeroEventPanelV16');if(!panel){panel=document.createElement('div');panel.id='lajtHeroEventPanelV16';panel.setAttribute('aria-live','polite');}
    if(hero.nextElementSibling!==panel)hero.insertAdjacentElement('afterend',panel);
    var firstValue=document.getElementById('lajtFirstValueV11');if(!firstValue){firstValue=document.createElement('section');firstValue.id='lajtFirstValueV11';firstValue.className='lajt-first-value-card';}
    if(panel.nextElementSibling!==firstValue)panel.insertAdjacentElement('afterend',firstValue);
    var preview=document.getElementById('lajtHomeSocialPreviewV14');if(preview&&firstValue.nextElementSibling!==preview)firstValue.insertAdjacentElement('afterend',preview);
        var upper=document.getElementById('lajtHomeHighlightsV22');if(!upper){upper=document.createElement('div');upper.id='lajtHomeHighlightsV22';['theMoveWrap','hoodHeatRow','fomoStripWrap','happeningSoonWrap','featuredTonightWrap'].forEach(function(id){var node=document.getElementById(id);if(node)upper.appendChild(node);});}
    if(upper.parentElement!==parent || upper.previousElementSibling!==cluster)cluster.insertAdjacentElement('afterend',upper);

    var drop=document.getElementById('monthCalendarEventDrop');if(drop&&calendar.nextElementSibling!==drop)calendar.insertAdjacentElement('afterend',drop);
  }
  function polishNetworkPreview(){
    var preview=document.getElementById('lajtHomeSocialPreviewV14');if(!preview)return;
    preview.classList.add('lajt-network-preview-v16');
    var kicker=preview.querySelector('.lajt-home-social-preview-kicker');if(kicker&&kicker.textContent!=='Network Activity')kicker.textContent='Network Activity';
  }
  function openNetwork(){
    safe(function(){setFeedSubTab('agenda');});
    setTimeout(function(){var input=document.getElementById('homeNetworkFriendSearchInput');if(input)input.focus({preventScroll:true});var section=document.getElementById('agendaSection');if(section)window.scrollTo({top:Math.max(0,section.offsetTop-76),behavior:'smooth'});},40);
    return false;
  }
  window.lajtShowHeroEventsV16=function(mode,shouldScroll){activeMode=mode||'tonight';renderPanel(true);if(shouldScroll!==false)setTimeout(function(){var panel=document.getElementById('lajtHeroEventPanelV16');if(panel)panel.scrollIntoView({behavior:'smooth',block:'nearest'});},20);return false;};
  function bind(){
    var hero=document.getElementById('homeHero');if(hero&&hero.dataset.lajtV16Bound!=='1'){hero.dataset.lajtV16Bound='1';hero.addEventListener('click',function(event){var modeButton=event.target&&event.target.closest&&event.target.closest('[data-lajt-hero-mode-v16]');if(modeButton){event.preventDefault();window.lajtShowHeroEventsV16(modeButton.getAttribute('data-lajt-hero-mode-v16'),true);return;}var find=event.target&&event.target.closest&&event.target.closest('#lajtFindFriendsV16');if(find){event.preventDefault();openNetwork();}});}
    var panel=document.getElementById('lajtHeroEventPanelV16');if(panel&&panel.dataset.bound!=='1'){panel.dataset.bound='1';panel.addEventListener('click',function(event){var row=event.target&&event.target.closest&&event.target.closest('.lajt-hero-event-row-v16[data-event-id]');if(!row)return;event.preventDefault();var id=row.getAttribute('data-event-id');safe(function(){openEventModal(id);});});}
  }
  function settle(){
    buildHero();removeOldQuickButtons();ensureStructure();polishNetworkPreview();bind();updateStats();renderPanel(false);
  }
  function schedule(){clearTimeout(observerTimer);observerTimer=setTimeout(settle,28);}
  var observer=new MutationObserver(function(mutations){if(mutations.some(function(mutation){return mutation.addedNodes&&mutation.addedNodes.length;}))schedule();});
  observer.observe(document.body,{childList:true,subtree:true});
  ['lajt:events-rendered','lajt:events-loaded','lajt:calendar-fresh','lajt:profile-rendered'].forEach(function(name){window.addEventListener(name,schedule);});
  window.addEventListener('pageshow',schedule);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',settle);else settle();
  [80,280,800,1800,3600].forEach(function(delay){setTimeout(settle,delay);});
})();
;
(function(){
  function apply(){
    var kicker=document.querySelector('#lajtHeroClusterV16 #lajtHomeSocialPreviewV14 .lajt-home-social-preview-kicker');
    if(kicker && kicker.textContent!=='Network Activity') kicker.textContent='Network Activity';
  }
  var timer=0;
  function schedule(){clearTimeout(timer);timer=setTimeout(apply,20);}
  var observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,characterData:true});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply);else apply();
  [60,240,700,1600].forEach(function(delay){setTimeout(apply,delay);});
})();
;
(function(){
  'use strict';

  var EDGE = {
    start: 'eventbrite-user-oauth-start',
    sync: 'eventbrite-user-sync',
    disconnect: 'eventbrite-user-disconnect'
  };
  var state = {
    profileId: '',
    loaded: false,
    loading: false,
    busy: false,
    connection: null,
    orders: [],
    error: ''
  };

  function safe(fn, fallback){ try{return fn();}catch(_){return fallback;} }
  function currentProfileValue(){ return safe(function(){return currentProfile;}, null); }
  function profileIsReady(){ var profile=currentProfileValue(); return !!(profile && isSupabaseUuid(profile.id)); }
  function activeProfileId(){ return String(safe(function(){return currentProfile.id;}, '') || ''); }
  function eventSource(){ return safe(function(){return getProfileEventSource();}, []) || []; }
  function eventForOrder(order){
    var localId=String(order&&order.lajt_event_id||'');
    var sourceId=String(order&&order.eventbrite_event_id||'');
    return eventSource().find(function(item){
      return String(item&&item.id||'')===localId ||
        (String(item&&item.source_provider||'').toLowerCase()==='eventbrite' && String(item&&item.source_event_id||'')===sourceId) ||
        String(item&&item.id||'')==='eventbrite_'+sourceId;
    }) || null;
  }
  function html(value){ return typeof escapeHtml==='function' ? escapeHtml(value) : String(value||''); }
  function connectionStatus(){ return String(state.connection&&state.connection.status||'').toLowerCase(); }
  function isConnected(){ return connectionStatus()==='active'; }
  function busyLabel(){ return state.busy ? 'Working…' : ''; }
  function lastSyncLabel(){
    var value=state.connection&&state.connection.last_synced_at;
    if(!value)return 'Not synced yet';
    var date=new Date(value);if(Number.isNaN(date.getTime()))return 'Sync time unavailable';
    return 'Last synced '+date.toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  }
  function eventUrl(event){ return String(event&&(event.public_event_url||event.source_url||event.rsvp_link||event.checkout_url||event.url)||''); }
  function orderTitle(order,event){ return String(event&&event.title||'Eventbrite ticket'); }
  function orderMeta(order,event){
    var parts=[];
    if(event&&event.start_time)parts.push(formatDate(event.start_time));
    if(event&&(event.location||event.region))parts.push(event.location||event.region);
    if(!parts.length&&order&&order.eventbrite_event_id)parts.push('Eventbrite event #'+order.eventbrite_event_id);
    return parts.join(' · ');
  }
  function orderVisibility(order){ return String(order&&order.attendance_visibility||'private')==='public' ? 'public' : 'private'; }
  function orderRow(order){
    var event=eventForOrder(order),url=eventUrl(event),localId=String(order&&order.lajt_event_id||event&&event.id||'');
    var visibility=orderVisibility(order);
    return '<div class="lajt-eb-ticket">'+
      '<div><div class="lajt-eb-ticket-title">'+html(orderTitle(order,event))+'</div>'+
      '<div class="lajt-eb-ticket-meta">'+html(orderMeta(order,event))+'</div></div>'+
      '<div class="lajt-eb-ticket-actions">'+
        (url?'<a class="lajt-eb-mini-link" href="'+html(url)+'" target="_blank" rel="noopener">Open ticket</a>':'')+
        '<select class="lajt-eb-visibility" aria-label="Attendance visibility" onchange="return window.lajtSetEventbriteTicketVisibility(\''+html(String(order.id||''))+'\',\''+html(localId)+'\',this.value)">'+
          '<option value="private"'+(visibility==='private'?' selected':'')+'>Only me</option>'+
          '<option value="public"'+(visibility==='public'?' selected':'')+'>Show as Going</option>'+
        '</select>'+
      '</div></div>';
  }

  function render(){
    var mount=document.getElementById('profileEventbriteCard');
    if(!mount)return;
    if(!currentProfileValue()){mount.innerHTML='';return;}

    if(!profileIsReady()){
      mount.innerHTML='<section class="lajt-eb-card"><div class="lajt-eb-head"><div class="lajt-eb-brand"><div class="lajt-eb-mark">E</div><div><h3 class="lajt-eb-title">Connect Eventbrite tickets <span style="display:inline-block;font-size:11px;font-weight:700;color:#795b24;background:#f4ead4;border-radius:12px;padding:3px 8px;vertical-align:middle;white-space:nowrap">Coming soon</span></h3><p class="lajt-eb-sub">Sign in with Google first, then privately sync Eventbrite registrations into your LAJT profile.</p></div></div><span class="lajt-eb-status">Sign-in required</span></div></section>';
      return;
    }

    var statusClass=isConnected()?' active':(state.error||connectionStatus()==='error'||connectionStatus()==='reauthorization_required'?' error':'');
    var statusText=isConnected()?'Connected':(connectionStatus()==='reauthorization_required'?'Reconnect':(state.error?'Unavailable':'Not connected'));
    var body='';
    if(state.loading&&!state.loaded){
      body='<div class="lajt-eb-loading" aria-label="Loading Eventbrite connection"></div>';
    }else if(isConnected()){
      body='<div class="lajt-eb-actions">'+
        '<button type="button" class="lajt-eb-btn primary" onclick="return window.lajtRefreshEventbriteTickets()" '+(state.busy?'disabled':'')+'>'+(state.busy?busyLabel():'Refresh tickets')+'</button>'+
        '<button type="button" class="lajt-eb-btn ghost" onclick="return window.lajtDisconnectEventbrite()" '+(state.busy?'disabled':'')+'>Disconnect</button>'+
      '</div>'+
      '<div class="lajt-eb-note">Your Eventbrite registrations import privately. Choose <strong>Show as Going</strong> for an event only when you want it visible in LAJT.</div>'+
      (state.orders.length?'<div class="lajt-eb-ticket-list">'+state.orders.map(orderRow).join('')+'</div>':'<div class="lajt-eb-empty">No upcoming Eventbrite tickets were found yet. Refresh after registering for an event.</div>');
    }else{
      body='<div class="lajt-eb-actions"><button type="button" class="lajt-eb-btn primary" onclick="return window.lajtConnectEventbriteTickets()" '+(state.busy?'disabled':'')+'>'+(state.busy?busyLabel():(connectionStatus()==='reauthorization_required'?'Reconnect Eventbrite':'Connect Eventbrite'))+'</button></div>'+
        '<div class="lajt-eb-note">LAJT will request access only to the Eventbrite account you authorize. Ticket imports stay private until you opt in to showing attendance.</div>';
    }

    mount.innerHTML='<section class="lajt-eb-card">'+
      '<div class="lajt-eb-head"><div class="lajt-eb-brand"><div class="lajt-eb-mark">E</div><div><h3 class="lajt-eb-title">Your Eventbrite tickets <span style="display:inline-block;font-size:11px;font-weight:700;color:#795b24;background:#f4ead4;border-radius:12px;padding:3px 8px;vertical-align:middle;white-space:nowrap">Coming soon</span></h3><p class="lajt-eb-sub">Automatically bring upcoming Eventbrite registrations into your LAJT plans. '+html(isConnected()?lastSyncLabel():'')+'</p></div></div><span class="lajt-eb-status'+statusClass+'">'+html(statusText)+'</span></div>'+body+'</section>';
  }

  async function authContext(){
    var client=await ensureSupabaseClient();
    if(!client||!client.auth)throw new Error('Sign in with Google before connecting Eventbrite.');
    var result=await client.auth.getSession();
    var session=result&&result.data&&result.data.session;
    if(!session||!session.access_token)throw new Error('Your LAJT sign-in has expired. Sign in again to continue.');
    return {client:client,token:session.access_token};
  }
  function eventbriteEdgeError(err,functionName){
    var message=String(err&&err.message||err||'Eventbrite request failed');
    if(/failed to fetch|failed to send|networkerror|load failed/i.test(message)){
      return new Error('Eventbrite connector is not reachable. The '+functionName+' Supabase Edge Function must be deployed with CORS enabled.');
    }
    return new Error(message);
  }
  async function callEdge(functionName,payload){
    var auth=await authContext();
    if(auth.client.functions&&typeof auth.client.functions.invoke==='function'){
      var invoked=await auth.client.functions.invoke(functionName,{
        body:payload||{},
        headers:{Authorization:'Bearer '+auth.token}
      });
      if(invoked.error){
        var detail='';
        try{
          var context=invoked.error.context;
          if(context&&typeof context.json==='function'){
            var parsed=await context.json();
            detail=parsed&&(parsed.error||parsed.message)||'';
          }
        }catch(_){ }
        throw eventbriteEdgeError(detail||invoked.error,functionName);
      }
      return invoked.data||{};
    }
    try{
      var response=await fetch(SUPABASE_URL+'/functions/v1/'+functionName,{
        method:'POST',
        headers:{apikey:SUPABASE_KEY,Authorization:'Bearer '+auth.token,'Content-Type':'application/json'},
        body:JSON.stringify(payload||{})
      });
      var data=await response.json().catch(function(){return {};});
      if(!response.ok)throw new Error(data.error||data.message||('Eventbrite request failed ('+response.status+')'));
      return data;
    }catch(err){throw eventbriteEdgeError(err,functionName);}
  }
  function cleanReturnUrl(){
    var url=new URL(window.location.href);
    ['eventbrite','eventbrite_status','eventbrite_message','eventbrite_error'].forEach(function(key){url.searchParams.delete(key);});
    url.hash='';
    return url.toString();
  }
  async function load(force){
    var profileId=activeProfileId();
    if(!profileId||!isSupabaseUuid(profileId)){state.profileId=profileId;state.loaded=true;state.connection=null;state.orders=[];render();return;}
    if(state.loading)return;
    if(!force&&state.loaded&&state.profileId===profileId){render();return;}
    state.profileId=profileId;state.loading=true;state.error='';render();
    try{
      var auth=await authContext();
      var connectionResult=await auth.client.from('eventbrite_user_connections').select('*').eq('profile_id',profileId).maybeSingle();
      if(connectionResult.error&&connectionResult.error.code!=='PGRST116')throw connectionResult.error;
      state.connection=connectionResult.data||null;
      state.orders=[];
      if(state.connection){
        var ordersResult=await auth.client.from('eventbrite_user_orders').select('*').eq('profile_id',profileId).order('last_synced_at',{ascending:false}).limit(100);
        if(ordersResult.error)throw ordersResult.error;
        state.orders=Array.isArray(ordersResult.data)?ordersResult.data:[];
      }
      state.loaded=true;
    }catch(err){
      state.error=String(err&&err.message||err||'Eventbrite connection unavailable');
      console.warn('Eventbrite ticket data unavailable',err);
      state.loaded=true;
    }finally{state.loading=false;render();}
  }

  window.renderEventbriteTicketCard=render;
  window.ensureEventbriteTicketDataLoaded=function(){
    var profileId=activeProfileId();
    if(state.profileId!==profileId){state.loaded=false;state.connection=null;state.orders=[];state.error='';}
    if(!state.loaded&&!state.loading)setTimeout(function(){load(false);},0);
    else render();
  };
  window.lajtConnectEventbriteTickets=async function(){
    if(state.busy)return false;
    state.busy=true;render();
    try{
      var data=await callEdge(EDGE.start,{profile_id:activeProfileId(),return_to:cleanReturnUrl(),connection_type:'attendee'});
      var destination=data.authorization_url||data.url||data.redirect_url;
      if(!destination)throw new Error('Eventbrite authorization link was not returned.');
      window.location.assign(destination);
    }catch(err){state.error=String(err&&err.message||err);showToast(state.error);console.warn(err);}
    finally{state.busy=false;render();}
    return false;
  };
  window.lajtRefreshEventbriteTickets=async function(){
    if(state.busy)return false;
    state.busy=true;render();
    try{
      await callEdge(EDGE.sync,{profile_id:activeProfileId()});
      if(typeof loadEvents==='function')await loadEvents().catch(function(){});
      await load(true);
      showToast('Eventbrite tickets refreshed ✓');
    }catch(err){state.error=String(err&&err.message||err);showToast(state.error);console.warn(err);}
    finally{state.busy=false;render();}
    return false;
  };
  window.lajtDisconnectEventbrite=async function(){
    if(state.busy)return false;
    if(!window.confirm('Disconnect Eventbrite? Existing imported events will remain in LAJT, but future ticket syncing will stop.'))return false;
    state.busy=true;render();
    try{
      await callEdge(EDGE.disconnect,{profile_id:activeProfileId()});
      state.connection=null;state.orders=[];state.loaded=true;state.error='';
      showToast('Eventbrite disconnected');
    }catch(err){state.error=String(err&&err.message||err);showToast(state.error);console.warn(err);}
    finally{state.busy=false;render();}
    return false;
  };
  window.lajtSetEventbriteTicketVisibility=async function(orderId,lajtEventId,value){
    value=value==='public'?'public':'private';
    try{
      var auth=await authContext();
      var result=await auth.client.from('eventbrite_user_orders').update({attendance_visibility:value,last_synced_at:new Date().toISOString()}).eq('id',orderId).eq('profile_id',activeProfileId()).select('*').maybeSingle();
      if(result.error)throw result.error;
      var index=state.orders.findIndex(function(item){return String(item.id)===String(orderId);});
      if(index>=0)state.orders[index]=Object.assign({},state.orders[index],result.data||{attendance_visibility:value});
      if(lajtEventId){
        var action=eventActionState(String(lajtEventId));
        if(value==='public'){
          userRsvpEventIds.add(String(lajtEventId));
          action.going=true;localActions[String(lajtEventId)]=action;saveLocalActions();
          await persistRsvpToSupabase(String(lajtEventId));
        }else{
          userRsvpEventIds.delete(String(lajtEventId));
          action.going=false;localActions[String(lajtEventId)]=action;saveLocalActions();
          await removeRsvpFromSupabase(String(lajtEventId));
        }
        if(typeof refreshRsvpCountsFromSupabase==='function')refreshRsvpCountsFromSupabase();
      }
      render();
      if(typeof renderProfileDashboard==='function')renderProfileDashboard();
      showToast(value==='public'?'Showing as Going ✓':'Ticket is private');
    }catch(err){showToast(String(err&&err.message||err));console.warn('Eventbrite visibility update failed',err);await load(true);}
    return false;
  };

  function handleReturn(){
    var url=new URL(window.location.href);
    var result=url.searchParams.get('eventbrite')||url.searchParams.get('eventbrite_status');
    if(!result)return;
    var message=url.searchParams.get('eventbrite_message')||url.searchParams.get('eventbrite_error')||'';
    ['eventbrite','eventbrite_status','eventbrite_message','eventbrite_error'].forEach(function(key){url.searchParams.delete(key);});
    window.history.replaceState({},'',url.pathname+(url.searchParams.toString()?'?'+url.searchParams.toString():'')+url.hash);
    [350,900,1800].forEach(function(delay){setTimeout(function(){
      if(currentProfileValue()){
        if(typeof showProfileView==='function')showProfileView();
        state.loaded=false;load(true);
        showToast(result==='connected'?'Eventbrite connected ✓':(message||'Eventbrite connection was not completed'));
      }
    },delay);});
  }

  var previousProfileId='';
  function watchProfile(){
    var now=activeProfileId();
    if(now!==previousProfileId){previousProfileId=now;state.loaded=false;state.profileId=now;state.connection=null;state.orders=[];state.error='';render();if(now)load(false);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){render();handleReturn();watchProfile();});
  else{render();handleReturn();watchProfile();}
  window.addEventListener('pageshow',watchProfile);
  setInterval(watchProfile,1800);
})();
;
(function(){
  'use strict';
  if (window.__LAJT_PROFILE_FIRST_LANDING_V20__) return;
  window.__LAJT_PROFILE_FIRST_LANDING_V20__ = true;

  var TAB_KEY = 'lajt_active_tab_session_v1';
  var ONBOARDING_KEY = 'lajt_profile_onboarding_session_v1';
  var decisionApplied = false;
  var landingInFlight = false;
  var manualNavigation = false;
  function chooseHome(sub){
    suppressTabMemory=true;
    try{activateTab('feed');setFeedSubTab(sub);}finally{suppressTabMemory=false;}
  }
  var userSelectedTab = false;
  var suppressTabMemory = false;

  var tabFunctions = {
    feed: 'showFeedView',
    tonight: 'showTonightView',
    plan: 'showPlanView',
    network: 'showNetworkView',
    profile: 'showProfileView',
    organizations: 'showOrganizationsView',
    hubs: 'showHubsView',
    map: 'showMapView'
  };

  var tabElementMap = {
    tabFeed: 'feed',
    tabTonight: 'tonight',
    tabPlan: 'plan',
    tabNetwork: 'network',
    tabProfile: 'profile',
    tabOrganizations: 'organizations',
    tabHubs: 'hubs',
    tabMap: 'map'
  };

  function safeSessionGet(key){
    try{ return sessionStorage.getItem(key) || ''; }catch(_){ return ''; }
  }
  function safeSessionSet(key,value){
    try{ sessionStorage.setItem(key,value); }catch(_){ }
  }
  function safeSessionRemove(key){
    try{ sessionStorage.removeItem(key); }catch(_){ }
  }

  function profileValue(){
    try{
      if (window.currentProfile && typeof window.currentProfile === 'object') return window.currentProfile;
    }catch(_){ }
    try{
      if (typeof currentProfile !== 'undefined' && currentProfile && typeof currentProfile === 'object') return currentProfile;
    }catch(_){ }
    try{
      var raw = localStorage.getItem('livefeed_profile_v1');
      return raw ? JSON.parse(raw) : null;
    }catch(_){ return null; }
  }

  function profileIsComplete(profile){
    if (!profile || typeof profile !== 'object') return false;
    var name = String(profile.name || profile.display_name || profile.full_name || '').trim();
    var place = String(
      profile.neighborhood ||
      profile.zip_code ||
      profile.zip ||
      profile.city ||
      ''
    ).trim();
    return !!(name && place);
  }

  function rememberTab(tab){
    if (suppressTabMemory || !tabFunctions[tab]) return;
    userSelectedTab = true;
    safeSessionSet(TAB_KEY, tab);
    if (tab !== 'profile') safeSessionRemove(ONBOARDING_KEY);
  }

  function primeProfileFirstPaint(){
    try{
      var viewIds = [
        'feedView','tonightView','profileView','networkView','organizationsView',
        'newsView','mapView','plannerView','planView','hubsView'
      ];
      viewIds.forEach(function(id){
        var node = document.getElementById(id);
        if (!node) return;
        node.classList.toggle('hidden', id !== 'feedView');
      });
      document.querySelectorAll('.bottom .tab, .tab[role="tab"]').forEach(function(tab){
        var active = tab.id === 'tabNetwork';
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }catch(_){ }
  }

  function activateTab(tab){
    var functionName = tabFunctions[tab] || tabFunctions.feed;
    var fn = window[functionName];
    suppressTabMemory = true;
    try{
      if (typeof fn === 'function'){
        fn();
      }else{
        primeProfileFirstPaint();
      }
    }finally{
      suppressTabMemory = false;
    }
  }

  function authReturnIsPending(){
    try{
      var url = new URL(window.location.href);
      if (url.searchParams.get('code')) return true;
      if (window.location.hash && /access_token|refresh_token|error=/.test(window.location.hash)) return true;
      if (localStorage.getItem('lajt_google_auth_pending') === '1') return true;
    }catch(_){ }
    return false;
  }

  async function sessionContext(){
    try{
      if (typeof ensureSupabaseClient !== 'function') return { client:null, user:null };
      var client = await ensureSupabaseClient();
      if (!client || !client.auth) return { client:client || null, user:null };
      var result = await client.auth.getSession();
      var session = result && result.data ? result.data.session : null;
      return { client:client, user:session && session.user ? session.user : null };
    }catch(err){
      console.warn('Profile-first landing session check failed safely', err);
      return { client:null, user:null };
    }
  }

  async function applyLandingDecision(){
    if(decisionApplied||landingInFlight||manualNavigation)return;
    landingInFlight=true;
    try{
      var context=await sessionContext();
      if(manualNavigation||decisionApplied)return;
      var profile=profileValue();
      var onboarding=authReturnIsPending()||window.__lajtGoogleAuthJustCompleted===true;
      var sub='feed';
      if(manualNavigation||decisionApplied)return;
       
      var url=new URL(location.href);
      if(onboarding||url.searchParams.has('invite')||url.searchParams.has('add_friend')||url.searchParams.has('event')||url.searchParams.has('event_id')){decisionApplied=true;return;}
      chooseHome(sub);decisionApplied=true;
      window.dispatchEvent(new CustomEvent('lajt:initial-tab-settled',{detail:{tab:sub,authenticated:!!context.user,profileComplete:profileIsComplete(profile),onboarding:false}}));
    }finally{landingInFlight=false;}
  }

  function wrapNavigationFunction(functionName, tab){
    var original = window[functionName];
    if (typeof original !== 'function' || original.__lajtProfileFirstV20) return;

    var wrapped = function(){
      var result = original.apply(this, arguments);
      rememberTab(tab);
      return result;
    };
    wrapped.__lajtProfileFirstV20 = true;
    wrapped.__lajtOriginal = original;
    window[functionName] = wrapped;
  }

  Object.keys(tabFunctions).forEach(function(tab){
    wrapNavigationFunction(tabFunctions[tab], tab);
  });

  

  document.addEventListener('click', function(event){
    var target = event.target && event.target.closest ? event.target.closest('#googleProfileBtn') : null;
    if (!target) return;
    safeSessionSet(ONBOARDING_KEY, '1');
    safeSessionSet(TAB_KEY, 'profile');
  }, true);

   
  document.addEventListener('click', function(event){
    var tab = event.target && event.target.closest ? event.target.closest('.tab[id]') : null;
    if (!tab) return;
    var name = tabElementMap[tab.id];
    if (name) rememberTab(name);
  }, true);

  var originalInitGoogle = window.initGoogleAuthProfile;
  if (typeof originalInitGoogle === 'function' && !originalInitGoogle.__lajtProfileFirstV20){
    var wrappedInitGoogle = async function(){
      if (authReturnIsPending()) safeSessionSet(ONBOARDING_KEY, '1');
      try{
        return await originalInitGoogle.apply(this, arguments);
      }finally{
        await applyLandingDecision();
      }
    };
    wrappedInitGoogle.__lajtProfileFirstV20 = true;
    window.initGoogleAuthProfile = wrappedInitGoogle;
  }

  

  primeProfileFirstPaint();
  document.addEventListener('click',function(e){if(e.target.closest?.('#feedPageTabs button,.bottom .tab,#googleProfileBtn'))manualNavigation=true;},true);

  function bindAuthState(){
    if (typeof ensureSupabaseClient !== 'function') return;
    ensureSupabaseClient().then(function(client){
      if (!client || !client.auth || !client.auth.onAuthStateChange) return;
      client.auth.onAuthStateChange(function(event, session){
        if (event === 'SIGNED_OUT'){
          safeSessionRemove(TAB_KEY);
          safeSessionRemove(ONBOARDING_KEY);
          decisionApplied = true;
          userSelectedTab = false;
          chooseHome('feed');
        }
      });
    }).catch(function(){});
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){
      bindAuthState();
      

      setTimeout(function(){
        if (!decisionApplied && !manualNavigation) applyLandingDecision();
      }, 2600);
    }, { once:true });
  }else{
    bindAuthState();
    setTimeout(function(){
      if (!decisionApplied && !manualNavigation) applyLandingDecision();
    }, 2600);
  }
})();