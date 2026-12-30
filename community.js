(function(){
'use strict';
var state={organizations:[],categories:[],aliases:[],subscriptions:new Set(),events:[],loaded:false,loading:false,error:'',filter:'all',search:'',busy:new Set(),profileId:'',lastLoad:0,mode:'add'};
var FILTERS=[['all','All'],['following','Following'],['chabad','Chabad'],['synagogues-shuls','Synagogues & Shuls'],['young-professionals','Young Professionals'],['campus-alumni','Campus & Alumni'],['community','Community'],['learning','Learning'],['israel-advocacy','Israel & Advocacy'],['arts-entertainment','Arts & Entertainment'],['volunteer','Volunteer'],['family','Family'],['other','Other']];
var ORG_NOTIFICATION_PREFS_STORAGE_KEY='lajt_org_notification_preferences_v1';
function organizationPreferenceStorageKey(){return ORG_NOTIFICATION_PREFS_STORAGE_KEY+':'+(profileId()||'guest')}
function getOrganizationNotificationPreferences(){
  var defaults={newEvents:true,eventReminders:false};
  try{
    var saved=JSON.parse(localStorage.getItem(organizationPreferenceStorageKey())||'null');
    if(saved&&typeof saved==='object')return {newEvents:saved.newEvents!==false,eventReminders:saved.eventReminders===true}
  }catch(_){}
  var profilePrefs=(typeof currentProfile!=='undefined'&&currentProfile&&currentProfile.organization_notification_preferences)||null;
  if(profilePrefs&&typeof profilePrefs==='object')return {newEvents:profilePrefs.newEvents!==false,eventReminders:profilePrefs.eventReminders===true};
  return defaults
}
function saveOrganizationNotificationPreferences(preferences){
  var clean={newEvents:preferences.newEvents!==false,eventReminders:preferences.eventReminders===true};
  try{localStorage.setItem(organizationPreferenceStorageKey(),JSON.stringify(clean))}catch(_){}
  if(typeof currentProfile!=='undefined'&&currentProfile){
    currentProfile.organization_notification_preferences=clean;
    if(typeof saveLocalProfile==='function')saveLocalProfile(currentProfile)
  }
  return clean
}
function setOrganizationNotificationPreference(key,enabled){
  var preferences=getOrganizationNotificationPreferences();
  if(key!=='newEvents'&&key!=='eventReminders')return false;
  preferences[key]=!!enabled;
  saveOrganizationNotificationPreferences(preferences);
  renderOrganizationManager();
  if(key==='newEvents'&&enabled&&typeof scheduleOrgNewEventDetection==='function')scheduleOrgNewEventDetection();
  if(key==='eventReminders'&&enabled)scheduleFollowedOrganizationReminders();
  if(typeof showToast==='function')showToast(enabled?'Organization updates enabled':'Organization updates paused');
  return false
}
function promiseWithTimeout(promise,ms,label){
  var timeoutId;
  var timeout=new Promise(function(_,reject){timeoutId=setTimeout(function(){reject(new Error(label||'Request timed out'))},ms)});
  return Promise.race([Promise.resolve(promise).finally(function(){clearTimeout(timeoutId)}),timeout])
}
function scheduleFollowedOrganizationReminders(){
  var preferences=getOrganizationNotificationPreferences();
  if(!preferences.eventReminders||typeof maybeCreateNotification!=='function'||!profileId())return;
  var now=Date.now();
  (state.events||[]).forEach(function(event){
    var start=new Date(event&&event.start_time).getTime();
    var remaining=start-now;
    if(!Number.isFinite(start)||remaining<=0||remaining>24*60*60*1000)return;
    maybeCreateNotification({
      type:'org_event_reminder',
      title:'Organization event reminder',
      message:'Reminder: '+(event.title||'an event from an organization you follow')+' is coming up.',
      eventId:event.id,
      eventTitle:event.title||'',
      dedupeKey:'org_event_reminder:'+profileId()+':'+String(event.id||'')+':24h',
      bypassCap:true,
      priority:5
    })
  });
  if(typeof refreshNotifDot==='function')refreshNotifDot()
}
function esc(v){return typeof escapeHtml==='function'?escapeHtml(String(v==null?'':v)):String(v==null?'':v).replace(/[&<>"']/g,function(c){return({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]})}
function profileId(){return String((typeof currentProfile!=='undefined'&&currentProfile&&currentProfile.id)||'')}
function initials(name){var a=String(name||'Organization').trim().split(/\s+/).filter(Boolean);return ((a[0]||'O')[0]+(a.length>1?a[a.length-1][0]:'')).toUpperCase()}
function category(org){return state.categories.find(function(c){return String(c.id)===String(org.category_id)})||null}
function categoryName(org){var c=category(org);return c&&(c.name||c.label)||org.category_name||'Community'}
function slug(v){return String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function filterKey(org){var x=slug((category(org)||{}).slug||categoryName(org));if(x.includes('synagogue')||x.includes('shul'))return'synagogues-shuls';if(x.includes('young'))return'young-professionals';if(x.includes('campus')||x.includes('alumni'))return'campus-alumni';if(x.includes('israel')||x.includes('advocacy'))return'israel-advocacy';if(x.includes('art')||x.includes('entertain'))return'arts-entertainment';for(var i=2;i<FILTERS.length-1;i++)if(x.includes(FILTERS[i][0]))return FILTERS[i][0];return'other'}

function splitOrganizationName(name){
  var clean=String(name||'').replace(/\s+/g,' ').trim();
  if(!clean)return[];
  return clean.split(/\s*\/\s*|\s+[x×]\s+/i).map(function(part){return part.trim()}).filter(Boolean)
}
function organizationNameKey(name){
  return slug(String(name||'').replace(/\blos angeles\b/ig,'LA').replace(/\bL\.?\s*A\.?\b/ig,'LA'))
}
function buildDisplayOrganizations(){
  var groups=new Map();
  (state.organizations||[]).forEach(function(org){
    if(!org||!org.id||!org.name)return;
    var parts=splitOrganizationName(org.name);
    if(!parts.length)parts=[String(org.name)];
    var combined=parts.length>1;
    parts.forEach(function(part){
      var key=organizationNameKey(part);
      if(!key)return;
      if(!groups.has(key))groups.set(key,{key:key,rows:[]});
      groups.get(key).rows.push({org:org,name:part,combined:combined})
    })
  });
  return Array.from(groups.values()).map(function(group){
    var allRows=group.rows;
    var standalone=allRows.filter(function(row){return!row.combined});
    var subscriptionRows=standalone.length?standalone:allRows;
    var sourceIds=Array.from(new Set(allRows.map(function(row){return String(row.org.id)})));
    var subscriptionIds=Array.from(new Set(subscriptionRows.map(function(row){return String(row.org.id)})));
    var variants=Array.from(new Set(allRows.map(function(row){return row.name}).filter(Boolean)));
    variants.sort(function(a,b){
      var aLong=/\blos angeles\b/i.test(a)?1:0,bLong=/\blos angeles\b/i.test(b)?1:0;
      return aLong-bLong||a.length-b.length||a.localeCompare(b)
    });
    var displayName=variants[0]||allRows[0].org.name;
    var ranked=allRows.slice().sort(function(a,b){
      var ac=filterKey(a.org)==='other'?1:0,bc=filterKey(b.org)==='other'?1:0;
      return ac-bc||(a.combined?1:0)-(b.combined?1:0)||Number(b.org.event_count||0)-Number(a.org.event_count||0)||a.name.length-b.name.length
    });
    var representative=ranked[0].org;
    var counts=new Map();
    allRows.forEach(function(row){
      var id=String(row.org.id),count=Number(row.org.event_count||0);
      counts.set(id,Math.max(counts.get(id)||0,count))
    });
    var total=Array.from(counts.values()).reduce(function(sum,count){return sum+count},0);
    return Object.assign({},representative,{
      id:'display:'+group.key,
      name:displayName,
      event_count:total,
      active:allRows.some(function(row){return row.org.active!==false}),
      _displayKey:group.key,
      _sourceIds:sourceIds,
      _subscriptionIds:subscriptionIds
    })
  })
}
function organizationSubscriptionIds(org){
  var ids=org&&Array.isArray(org._subscriptionIds)?org._subscriptionIds:[org&&org.id];
  return Array.from(new Set(ids.map(String).filter(Boolean)))
}
function isDisplayOrganizationFollowed(org){
  return organizationSubscriptionIds(org).some(function(id){return state.subscriptions.has(String(id))})
}
function isDisplayOrganizationBusy(org){
  var key=String(org&&org._displayKey||org&&org.id||'');
  return state.busy.has(key)||organizationSubscriptionIds(org).some(function(id){return state.busy.has(String(id))})
}
function logo(org,cls){
  return '<span class="'+cls+' org27-logo"><span class="org27-initials">'+esc(initials(org.name))+'</span>'+orgImageMarkup(org)+'</span>';
}
async function client(){return await ensureSupabaseClient()}
async function tableRows(name,select){var c=await client();var q=c.from(name).select(select||'*');var r=await q;if(r.error)throw r.error;return Array.isArray(r.data)?r.data:[]}
async function loadOrganizations(force){
  if(state.loading)return;

  if(
    state.loaded &&
    !force &&
    Date.now()-state.lastLoad<300000 &&
    state.profileId===profileId()
  ){
    renderAll();
    return
  }

  state.loading=true;
  state.error='';
  renderCard();

  var pid=profileId();
  var c=null;
  var authenticatedProfileId='';

  try{
    c=await client();

    var authState =
      await getAuthenticatedOrganizationSession(c);

    authenticatedProfileId =
      String(authState.user&&authState.user.id||'');

    var core=await c.from('organizations').select('*');
    if(core.error)throw core.error;

    state.organizations=(core.data||[]).filter(
      function(o){return o&&o.id&&o.name}
    );
    state.loaded=true
  }catch(e){
    var fallback=(
      typeof buildOrganizationsFromEvents==='function'
        ? buildOrganizationsFromEvents(
            typeof allEvents!=='undefined'
              ? allEvents
              : []
          )
        : []
    );

    if(fallback.length||state.organizations.length){
      if(fallback.length)state.organizations=fallback;
      state.loaded=true
    }else{
      state.loaded=false;
      state.error=String(e&&e.message||e);
      console.warn(
        'Organization table core-load failure',
        e
      )
    }
  }

  if(state.loaded&&c){
    try{
      var categories=await c
        .from('organization_categories')
        .select('*');

      state.categories=
        categories.error?[]:(categories.data||[])
    }catch(_){
      state.categories=[]
    }

    try{
      var aliases=await c
        .from('organization_aliases')
        .select('*');

      state.aliases=
        aliases.error?[]:(aliases.data||[])
    }catch(_){
      state.aliases=[]
    }

    if(
      authenticatedProfileId &&
      (
        typeof isSupabaseUuid!=='function' ||
        isSupabaseUuid(authenticatedProfileId)
      )
    ){
      try{
        var sr=await c
          .from('profile_organization_subscriptions')
          .select('organization_id')
          .eq('profile_id',authenticatedProfileId);

        if(!sr.error){
          var ids=(sr.data||[]).map(
            function(x){
              return String(x.organization_id)
            }
          );

          if(
            typeof synchronizeOrganizationSubscriptionState
              ==='function'
          ){
            synchronizeOrganizationSubscriptionState(
              ids,
              state.organizations
            )
          }else{
            state.subscriptions=new Set(ids)
          }
        }else{
          console.warn(
            'Organization subscription read failed',
            sr.error
          )
        }
      }catch(error){
        console.warn(
          'Organization subscription read failed',
          error
        )
      }
    }

    try{
      await loadFollowedOrganizationEvents()
    }catch(_){
      state.events=[]
    }

    state.profileId=pid;
    state.lastLoad=Date.now()
  }

  state.loading=false;
  renderAll()
}
async function loadOrganizationCategories(){if(!state.categories.length)state.categories=await tableRows('organization_categories','*');return state.categories}
async function loadProfileOrganizationSubscriptions(){
  var authState =
    await getAuthenticatedOrganizationSession(
      await client()
    );

  var authenticatedProfileId =
    String(
      authState.user&&authState.user.id||''
    );

  if(!authenticatedProfileId){
    return[]
  }

  var r=await authState.client
    .from('profile_organization_subscriptions')
    .select('organization_id')
    .eq('profile_id',authenticatedProfileId);

  if(r.error)throw r.error;

  var ids=(r.data||[]).map(function(x){
    return String(x.organization_id)
  });

  if(
    typeof synchronizeOrganizationSubscriptionState
      ==='function'
  ){
    synchronizeOrganizationSubscriptionState(
      ids,
      state.organizations
    )
  }else{
    state.subscriptions=new Set(ids)
  }

  return r.data||[]
}
async function loadFollowedOrganizationEvents(){state.events=[];var ids=Array.from(state.subscriptions);if(!ids.length)return[];try{var c=await client();var links=await c.from('organization_events').select('*').in('organization_id',ids);if(links.error)throw links.error;var eventIds=Array.from(new Set((links.data||[]).map(function(x){return x.event_id}).filter(Boolean)));if(!eventIds.length)return[];var er=await c.from('events').select('*').in('id',eventIds).gte('start_time',new Date().toISOString()).order('start_time',{ascending:true});if(er.error)throw er.error;var orgByEvent={};(links.data||[]).forEach(function(link){if(link.event_id&&!orgByEvent[String(link.event_id)])orgByEvent[String(link.event_id)]=link.organization_id});state.events=(er.data||[]).map(function(ev){return Object.assign({},ev,{organization_id:orgByEvent[String(ev.id)]||ev.organization_id})})}catch(e){var followed=buildDisplayOrganizations().filter(isDisplayOrganizationFollowed);state.events=(window.allEvents||[]).filter(function(ev){var names=[ev.organization,ev.organizer,ev.host,ev.host_name].filter(Boolean).map(slug);return followed.some(function(o){return names.includes(slug(o.name))})&&new Date(ev.start_time).getTime()>=Date.now()})}scheduleFollowedOrganizationReminders();return state.events}
function renderCard(){
  var mount=document.getElementById('profileOrganizationSubscriptions');
  if(!mount)return;

  if(state.loading&&!state.loaded){
    mount.innerHTML='<div class="profile-org-skeleton" aria-label="Loading organizations"><span></span><span></span><span></span></div>';
    return
  }

  if(state.error){
    mount.innerHTML='<div class="pos-card"><div class="pos-head"><div><h2 class="pos-title" id="profileOrganizationsTitle">Organizations You Follow</h2><p class="pos-copy">Organizations are temporarily unavailable. Your Profile is still safe.</p></div></div><button class="pos-primary" style="margin-top:12px" onclick="loadOrganizations(true)">Retry</button></div>';
    return
  }

  var followed=buildDisplayOrganizations()
    .filter(isDisplayOrganizationFollowed)
    .sort(function(a,b){
      return Number(b.event_count||0)-Number(a.event_count||0)||
        String(a.name).localeCompare(String(b.name))
    });

  var cards=followed.slice(0,5).map(function(o){
    return logo(o,'pos-avatar')
  }).join('');

  var events=state.events.slice()
    .filter(function(e){
      return new Date(e.start_time).getTime()>=Date.now()
    })
    .sort(function(a,b){
      return new Date(a.start_time)-new Date(b.start_time)
    });

  var eventHtml=events.length
    ? '<div class="pos-events"><div class="pos-events-head"><strong>From Organizations You Follow</strong>'
      +(events.length>3
        ? '<button class="pos-seeall" onclick="openOrganizationManager(\'manage\')">See all</button>'
        : '')
      +'</div>'
      +events.slice(0,3).map(function(e){
        var d=new Date(e.start_time);
        return '<button class="pos-event" type="button" onclick="openEventModal(\''+esc(e.id)+'\')"><span class="pos-date">'
          +esc(d.toLocaleString('en-US',{month:'short'}))
          +'<b>'+d.getDate()+'</b></span><span><span class="pos-event-title">'
          +esc(lajtDisplayTitle(e.title||'Community event'))
          +'</span><span class="pos-event-meta">'
          +esc(e.location||e.region||'Los Angeles')
          +'</span></span><span aria-hidden="true">›</span></button>'
      }).join('')
      +'</div>'
    : '';

  var body=followed.length
    ? '<div class="org27-list">'+followed.slice(0,5).map(function(o){return '<button type="button" class="org27-row" data-org-key="'+esc(o._displayKey||o.id)+'" onclick="openOrganizationDetails(this.dataset.orgKey)">'+logo(o,'org27-tile')+'<span class="org27-text"><strong>'+esc(o.name)+'</strong><small>'+esc([categoryName(o),o.neighborhood||o.region].filter(Boolean).join(' · '))+'</small></span><span class="org27-follow">✓ Following</span><span aria-hidden="true">›</span></button>'}).join('')+'</div>'+(followed.length>5?'<button class="org27-all" onclick="openOrganizationManager(&quot;manage&quot;)">View all '+followed.length+' organizations →</button>':'')+'<div class="org27-actions"><button class="pos-add" onclick="openOrganizationManager(&quot;add&quot;)">＋ Discover organizations</button><button class="pos-manage" onclick="openOrganizationManager(&quot;manage&quot;)">Manage updates</button></div>'
    : '<div class="pos-empty"><span class="pos-empty-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 21h18M5 21V8l7-5 7 5v13M9 12h6M9 16h6"/></svg></span><div><strong>Build your Jewish LA</strong><p>Follow organizations to personalize your events and updates.</p><button class="pos-primary" onclick="openOrganizationManager(\'add\')">Find organizations</button></div></div>';

  mount.innerHTML='<div class="pos-card"><div class="pos-head"><div><h2 class="pos-title" id="profileOrganizationsTitle">Organizations You Follow</h2><p class="pos-copy">Personalize your feed and keep up with communities you care about.</p></div><span class="pos-count">'
    +followed.length+' followed</span></div>'
    +body+eventHtml+'</div>'
}
function matches(org){
  if(state.filter==='following'&&!isDisplayOrganizationFollowed(org))return false;
  if(state.filter!=='all'&&state.filter!=='following'&&filterKey(org)!==state.filter)return false;
  var q=state.search.trim().toLowerCase();
  if(!q)return true;
  var ids=new Set((org._sourceIds||[org.id]).map(String));
  var aliases=state.aliases.filter(function(a){return ids.has(String(a.organization_id))}).map(function(a){return a.alias||a.name||a.normalized_alias||''});
  return [org.name,categoryName(org),org.neighborhood,org.region].concat(aliases).join(' ').toLowerCase().includes(q)
}
function rank(a,b){
  var af=isDisplayOrganizationFollowed(a)?1:0,bf=isDisplayOrganizationFollowed(b)?1:0;
  return bf-af-(Number(b.upcoming_event_count||b.event_count||0)-Number(a.upcoming_event_count||a.event_count||0))||String(a.name).localeCompare(String(b.name))
}
function row(org){
  var followed=isDisplayOrganizationFollowed(org),busy=isDisplayOrganizationBusy(org),key=String(org._displayKey||org.id);
  var meta=[categoryName(org),org.neighborhood||org.region,Number(org.upcoming_event_count||org.event_count||0)?Number(org.upcoming_event_count||org.event_count||0)+' events':''].filter(Boolean).join(' · ');
  return'<article class="pom-row" tabindex="0" role="button" aria-label="View '+esc(org.name)+'" onclick="openOrganizationDetails(\''+esc(key)+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openOrganizationDetails(\''+esc(key)+'\')}">'+logo(org,'pom-logo')+'<div><div class="pom-name">'+esc(org.name)+'</div><div class="pom-meta">'+esc(meta)+'</div>'+(org.description?'<div class="pom-desc">'+esc(org.description)+'</div>':'')+'</div><button type="button" class="pom-follow '+(followed?'following':'')+'" '+(busy?'disabled':'')+' aria-pressed="'+followed+'" onclick="event.preventDefault();event.stopPropagation();return toggleOrganizationSubscription(\''+esc(key)+'\')">'+(busy?(followed?'✓ Following':'Saving…'):followed?'✓ Following':'Follow')+'</button></article>'
}
function renderOrganizationManager(){
  var chips=document.getElementById('organizationManagerChips');
  var tools=document.getElementById('organizationManagerTools');
  var content=document.getElementById('organizationManagerContent');
  var count=document.getElementById('organizationManagerCount');
  var title=document.getElementById('organizationManagerTitle');
  var subtitle=document.getElementById('organizationManagerSubtitle');

  if(!chips||!tools||!content)return;

  var displayOrganizations=buildDisplayOrganizations();
  var following=displayOrganizations
    .filter(isDisplayOrganizationFollowed)
    .sort(function(a,b){
      return Number(b.event_count||0)-Number(a.event_count||0)||
        String(a.name).localeCompare(String(b.name))
    });

  if(count)count.textContent=following.length+' following';

  if(state.mode==='manage'){
    tools.hidden=true;
    if(title)title.textContent='Organization updates';
    if(subtitle)subtitle.textContent='Manage updates from the organizations you follow.';

    if(state.loading&&!state.loaded){
      content.innerHTML='<div class="pom-state"><strong>Loading your organizations…</strong>Please wait a moment.</div>';
      return
    }

    if(state.error){
      content.innerHTML='<div class="pom-state"><strong>Couldn’t load your organizations</strong><button class="pos-primary" onclick="loadOrganizations(true)">Try again</button></div>';
      return
    }

    if(!following.length){
      content.innerHTML='<div class="pom-state"><strong>No organizations followed yet</strong>Add organizations first, then manage their updates here.<br><button class="pos-primary" style="margin-top:12px" onclick="openOrganizationManager(\'add\')">Add organizations</button></div>';
      return
    }

    content.innerHTML=
      '<div class="pom-manage-intro"><strong>Your subscribed organizations</strong>The notification choices below apply to these organizations.</div>'
      +'<div class="pom-group-title">Following</div>'
      +following.map(row).join('')
      +settings();

    return
  }

  tools.hidden=false;
  if(title)title.textContent='Add organizations';
  if(subtitle)subtitle.textContent='Follow more communities to personalize your LA Jewish life.';

  chips.innerHTML=FILTERS.map(function(f){
    return '<button type="button" class="pom-chip '
      +(state.filter===f[0]?'active':'')
      +'" aria-pressed="'+(state.filter===f[0])
      +'" onclick="setOrganizationFilter(\''+f[0]+'\')">'+f[1]+'</button>'
  }).join('');

  if(state.loading){
    content.innerHTML='<div class="pom-state"><strong>Finding Jewish LA…</strong>Loading organizations and your subscriptions.</div>';
    return
  }

  if(state.error){
    content.innerHTML='<div class="pom-state"><strong>Couldn’t load organizations</strong><button class="pos-primary" onclick="loadOrganizations(true)">Try again</button></div>';
    return
  }

  var visible=displayOrganizations.filter(function(o){
    return (o.active!==false||isDisplayOrganizationFollowed(o))&&matches(o)
  }).sort(rank);

  if(!visible.length){
    content.innerHTML='<div class="pom-state"><strong>'
      +(state.search?'No organizations found':'Nothing here yet')
      +'</strong>'
      +(state.search
        ?'Try another name, alias, category, or neighborhood.'
        :'No organizations are available in this category.')
      +'</div>';
    return
  }

  var selected=visible.filter(isDisplayOrganizationFollowed);
  var discover=visible.filter(function(o){
    return !isDisplayOrganizationFollowed(o)
  });

  content.innerHTML=
    (selected.length
      ?'<div class="pom-group-title">Following</div>'+selected.map(row).join('')
      :'')
    +(discover.length
      ?'<div class="pom-group-title">Discover</div>'+discover.map(row).join('')
      :'')
}
function settings(){
  var preferences=getOrganizationNotificationPreferences();
  return'<section class="pom-settings"><h3>Organization updates</h3><p>Choose which updates you want from organizations you follow.</p><label class="pom-pref"><span class="pom-pref-copy"><strong>New events from organizations I follow</strong><small>Get notified when a followed organization adds an event.</small></span><input type="checkbox" '+(preferences.newEvents?'checked':'')+' onchange="setOrganizationNotificationPreference(\'newEvents\',this.checked)"><span class="pom-toggle" aria-hidden="true"></span></label><label class="pom-pref"><span class="pom-pref-copy"><strong>Event reminders from organizations I follow</strong><small>Receive a reminder when a followed organization event is coming up.</small></span><input type="checkbox" '+(preferences.eventReminders?'checked':'')+' onchange="setOrganizationNotificationPreference(\'eventReminders\',this.checked)"><span class="pom-toggle" aria-hidden="true"></span></label></section>'
}
function renderAll(){renderCard();renderOrganizationManager()}
async function toggleOrganizationSubscription(id){
  var org=buildDisplayOrganizations().find(
    function(item){
      return (
        String(item._displayKey||item.id)===String(id) ||
        String(item.id)===String(id)
      )
    }
  );

  if(!org)return false;

  var key=String(org._displayKey||org.id);

  if(state.busy.has(key)){
    return false
  }

  if(!profileId()){
    showToast(
      'Sign in with Google to follow organizations'
    );
    return false
  }

  var ids=organizationSubscriptionIds(org);
  var subscribed=!isDisplayOrganizationFollowed(org);

  if(!ids.length){
    return false
  }

  var before=new Set(state.subscriptions);
  var next=new Set(before);

  ids.forEach(function(rawId){
    subscribed
      ? next.add(String(rawId))
      : next.delete(String(rawId))
  });

  state.busy.add(key);

  if(
    typeof synchronizeOrganizationSubscriptionState
      ==='function'
  ){
    synchronizeOrganizationSubscriptionState(
      next,
      state.organizations
    )
  }else{
    state.subscriptions=next;
    renderAll()
  }

  try{
    var persistentIds=ids.filter(function(rawId){
      return (
        typeof isSupabaseUuid==='function' &&
        isSupabaseUuid(String(rawId))
      )
    });

    if(persistentIds.length){
      var writes=persistentIds.map(function(rawId){
        return promiseWithTimeout(
          persistOrganizationSubscriptionChange(
            String(rawId),
            subscribed
          ),
          12000,
          'Organization update timed out'
        )
      });

      var results=await Promise.allSettled(writes);

      var failed=results.find(function(result){
        return (
          result.status==='rejected' ||
          result.value!==true
        )
      });

      if(failed){
        throw(
          failed.reason ||
          new Error('Organization update failed')
        )
      }
    }

    state.lastLoad=Date.now();

    if(typeof showToast==='function'){
      showToast(
        subscribed
          ? 'Organization followed ✓'
          : 'Organization unfollowed'
      )
    }

    Promise.resolve(loadFollowedOrganizationEvents())
      .then(function(){renderAll()})
      .catch(function(error){
        console.warn(
          'Followed organization events refresh skipped',
          error
        )
      })
  }catch(error){
    if(
      typeof synchronizeOrganizationSubscriptionState
        ==='function'
    ){
      synchronizeOrganizationSubscriptionState(
        before,
        state.organizations
      )
    }else{
      state.subscriptions=before
    }

    console.warn(
      'Organization subscription update failed',
      error
    );

    if(typeof showToast==='function'){
      showToast(
        error&&error.code==='AUTH_REQUIRED'
          ? 'Sign in with Google to follow organizations.'
          : 'Could not update organization. Please try again.'
      )
    }
  }finally{
    state.busy.delete(key);
    renderAll()
  }

  return false
}
function closeOrganizationDetails(){
  var details=document.getElementById('organizationDetails');
  if(details){details.hidden=true;details.innerHTML=''}
  return false
}
function openOrganizationManager(mode){
  var el=document.getElementById('organizationManagerOverlay');
  if(!el)return false;

  closeOrganizationDetails();

  var hasSubscriptions=buildDisplayOrganizations()
    .some(isDisplayOrganizationFollowed);

  state.mode=(mode==='add'||mode==='manage')
    ?mode
    :(hasSubscriptions?'manage':'add');

  state.filter='all';
  state.search='';

  var searchField=document.getElementById('organizationManagerSearch');
  var clearButton=document.getElementById('organizationManagerClear');
  var content=document.getElementById('organizationManagerContent');

  if(searchField)searchField.value='';
  if(clearButton)clearButton.hidden=true;
  if(content)content.scrollTop=0;

  el.hidden=false;
  document.body.style.overflow='hidden';

  renderOrganizationManager();
  loadOrganizations(false);

  requestAnimationFrame(function(){
    var sheet=el.querySelector('.pom-sheet');
    if(sheet)sheet.scrollTop=0;
    if(content)content.scrollTop=0;
  });

  return false
}
function closeOrganizationManager(){
  var el=document.getElementById('organizationManagerOverlay');
  if(el)el.hidden=true;
  document.body.style.overflow='';
  closeOrganizationDetails();
  return false
}
function openOrganizationDetails(id){
  var org=buildDisplayOrganizations().find(function(item){return String(item._displayKey||item.id)===String(id)||String(item.id)===String(id)});
  if(!org)return false;
  var box=document.getElementById('organizationDetails'),followed=isDisplayOrganizationFollowed(org),key=String(org._displayKey||org.id);
  var links=(org.website_url?'<a href="'+esc(org.website_url)+'" target="_blank" rel="noopener">Website ↗</a>':'')+(org.instagram_url?'<a href="'+esc(org.instagram_url)+'" target="_blank" rel="noopener">Instagram ↗</a>':'');
  var sourceIds=new Set((org._sourceIds||organizationSubscriptionIds(org)).map(String));
  var evs=state.events.filter(function(e){return sourceIds.has(String(e.organization_id||''))});
  box.innerHTML='<div class="pod-panel" role="dialog" aria-label="'+esc(org.name)+'"><div class="pod-head">'+logo(org,'pod-logo')+'<div class="pod-head-main"><h3>'+esc(org.name)+'</h3><div class="pom-meta">'+esc([categoryName(org),org.neighborhood||org.region].filter(Boolean).join(' · '))+'</div></div><button type="button" class="pom-close" aria-label="Close details" onclick="closeOrganizationDetails()">×</button></div>'+(org.description?'<p class="pos-copy" style="max-width:none;font-size:13px">'+esc(org.description)+'</p>':'')+'<div class="pod-links">'+links+'</div><button type="button" class="pom-follow '+(followed?'following':'')+'" onclick="return toggleOrganizationSubscription(\''+esc(key)+'\')">'+(followed?'✓ Following':'Follow')+'</button>'+(evs.length?'<div class="pod-events"><div class="pom-group-title">Upcoming events</div>'+evs.slice(0,6).map(function(e){return'<button type="button" class="pos-event" onclick="closeOrganizationManager();openEventModal(\''+esc(e.id)+'\')"><span class="pos-date">'+esc(new Date(e.start_time).toLocaleString('en-US',{month:'short'}))+'<b>'+new Date(e.start_time).getDate()+'</b></span><span class="pos-event-title">'+esc(lajtDisplayTitle(e.title))+'</span><span>›</span></button>'}).join('')+'</div>':'')+'</div>';
  box.hidden=false;
  return false
}
function setOrganizationFilter(k){
  closeOrganizationDetails();
  state.mode='add';
  state.filter=k;
  renderOrganizationManager()
}
window.getOrganizationNotificationPreferences=getOrganizationNotificationPreferences;window.setOrganizationNotificationPreference=setOrganizationNotificationPreference;window.lajtGetDisplayOrganizations=buildDisplayOrganizations;window.lajtGetFollowedDisplayOrganizations=function(){return buildDisplayOrganizations().filter(isDisplayOrganizationFollowed)};window.closeOrganizationDetails=closeOrganizationDetails;window.lajtSetOrganizationSubscriptionState=function(ids,registry){state.subscriptions=new Set(Array.from(ids||[]).map(String));if(Array.isArray(registry)&&registry.length){var byId=new Map(state.organizations.map(function(org){return[String(org.id),org]}));registry.forEach(function(org){if(org&&org.id&&!byId.has(String(org.id)))state.organizations.push(org)})}renderAll()};window.loadOrganizations=loadOrganizations;window.loadOrganizationCategories=loadOrganizationCategories;window.loadProfileOrganizationSubscriptions=loadProfileOrganizationSubscriptions;window.toggleOrganizationSubscription=toggleOrganizationSubscription;window.loadFollowedOrganizationEvents=loadFollowedOrganizationEvents;window.renderOrganizationSubscriptionsProfileCard=renderCard;window.renderOrganizationManager=renderOrganizationManager;window.openOrganizationDetails=openOrganizationDetails;window.openOrganizationManager=openOrganizationManager;window.closeOrganizationManager=closeOrganizationManager;window.setOrganizationFilter=setOrganizationFilter;
var search=document.getElementById('organizationManagerSearch'),clear=document.getElementById('organizationManagerClear'),overlay=document.getElementById('organizationManagerOverlay');search.addEventListener('input',function(){if(state.mode!=='add')return;closeOrganizationDetails();state.search=this.value;clear.hidden=!this.value;renderOrganizationManager()});clear.addEventListener('click',function(){if(state.mode!=='add')return;closeOrganizationDetails();search.value='';state.search='';this.hidden=true;search.focus();renderOrganizationManager()});overlay.addEventListener('click',function(e){if(e.target===overlay)closeOrganizationManager()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!overlay.hidden)closeOrganizationManager()});
var oldRender=window.renderProfileDashboard;if(typeof oldRender==='function')window.renderProfileDashboard=function(){var r=oldRender.apply(this,arguments);setTimeout(function(){loadOrganizations(false)},0);return r};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){renderCard();if(profileId())loadOrganizations(false)});else{renderCard();if(profileId())loadOrganizations(false)}
})();
;
(function(){
  'use strict';

  function setTestId(element, value){
    if (element && !element.hasAttribute('data-testid')) element.setAttribute('data-testid', value);
  }

  function eventIdFromElement(element){
    if (!element) return '';
    var direct = element.getAttribute('data-event-id') || (element.dataset && element.dataset.eventId) || '';
    if (direct) return String(direct);
    var onclick = element.getAttribute('onclick') || '';
    var match = onclick.match(/openEventModal\(['"]([^'"]+)['"]\)/i)
      || onclick.match(/handleGoing\(['"]([^'"]+)['"]/i)
      || onclick.match(/handleSaveEvent\(['"]([^'"]+)['"]/i);
    return match ? String(match[1]) : '';
  }

  function stampEventCard(card, kind){
    if (!card) return;
    setTestId(card, kind || 'event-card');
    var eventId = eventIdFromElement(card);
    if (eventId && !card.hasAttribute('data-event-id')) card.setAttribute('data-event-id', eventId);

    var title = card.querySelector('.title, .lajt-card-title, .featured-title, .tonight-card-copy h4, h3, h4');
    setTestId(title, 'event-title');

    var image = card.querySelector('img');
    setTestId(image, 'event-image');

    Array.prototype.forEach.call(card.querySelectorAll('button, a'), function(action){
      var text = String(action.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      var classes = String(action.className || '').toLowerCase();
      if (/going|my plans|rsvp/.test(text) || /going-btn|plan-btn/.test(classes)) setTestId(action, 'event-going-button');
      else if (/details|open event|view event/.test(text) || /details-btn/.test(classes)) setTestId(action, 'event-details-button');
      else if (/register|tickets|organizer/.test(text) || /register-btn|modal-rsvp/.test(classes)) setTestId(action, 'event-register-link');
      else if (/calendar/.test(text)) setTestId(action, 'event-calendar-link');
      else if (/share/.test(text)) setTestId(action, 'event-share-link');
      else if (/save/.test(text) || /saved-btn/.test(classes)) setTestId(action, 'event-save-button');
    });
  }

  function stamp(root){
    root = root || document;

    Array.prototype.forEach.call(root.querySelectorAll('#feed > .card, #monthCalendarEventDrop > .card, .lajt-clarity-card'), function(card){
      stampEventCard(card, 'event-card');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.featured-tonight-card'), function(card){
      stampEventCard(card, 'featured-event-card');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.tonight-item.dynamic'), function(card){
      stampEventCard(card, 'tonight-event-card');
    });
    Array.prototype.forEach.call(root.querySelectorAll('.agenda-event-row, .agenda-today-card'), function(card){
      stampEventCard(card, 'agenda-event-card');
    });

    setTestId(document.getElementById('lajtSearchResults'), 'search-results');
    setTestId(document.getElementById('gatePop'), 'profile-gate');
    setTestId(document.getElementById('onboardingOverlay'), 'onboarding-overlay');
    setTestId(document.getElementById('profileDashboard'), 'profile-dashboard');
    setTestId(document.getElementById('profileFormWrap'), 'profile-form');
    setTestId(document.getElementById('communityDayBrowser'), 'month-calendar-grid');
    setTestId(document.getElementById('eventCalendarModule'), 'month-calendar');
    setTestId(document.getElementById('homeNetworkFriendSearchInput'), 'network-search');

    document.documentElement.setAttribute('data-lajt-qa-hooks', 'pr1');
    window.__LAJT_QA_PR1__ = {
      ready: true,
      stampedAt: new Date().toISOString(),
      stamp: stamp,
      eventIdFromElement: eventIdFromElement
    };
  }

  var queued = false;
  function scheduleStamp(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){
      queued = false;
      stamp(document);
    });
  }

  function init(){
    stamp(document);
    var observer = new MutationObserver(scheduleStamp);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('lajt:events-rendered', scheduleStamp);
    setTimeout(scheduleStamp, 250);
    setTimeout(scheduleStamp, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
;
(function(){
const host=document.getElementById('feedSection');if(!host)return;
const el=document.createElement('section');el.id='discovery26';el.setAttribute('aria-label','Discover Jewish LA');host.prepend(el);
const cats=[['All','✦',''],['Shabbat','♨','shabbat|shabbos|friday night'],['Social','♧','social|mixer|party|cocktail|networking'],['Learning','▤','torah|learning|class|lecture|study'],['Singles','♡','singles|dating|matchmaking'],['Culture','♫','music|film|art|culture|concert|comedy'],['Volunteer','＋','volunteer|service|charity|giving'],['Featured','★','']];
const areas=[['All LA',''],['Westside','westside|westwood|santa monica|venice|brentwood|culver city|mar vista|pacific palisades'],['Beverly Hills','beverly hills'],['Pico-Robertson','pico|robertson|beverlywood'],['Hollywood','hollywood|los feliz|silver lake'],['The Valley','valley|encino|tarzana|sherman oaks|studio city|woodland hills|north hollywood'],['Downtown','downtown|dtla'],['South Bay','south bay|manhattan beach|redondo|hermosa|torrance']];
let st={cat:7,area:0,date:'all',q:'',limit:8};const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function list(){const a=mergeCalendar130(allEvents);return dedupeEvents(a.filter(e=>e&&e.id&&(e.featured130?Date.parse(e.end_time)>Date.now():Date.parse(e.start_time)>=Date.now()-4*3600000))).sort((a,b)=>Date.parse(a.start_time)-Date.parse(b.start_time))}
function match(e,pattern,region){return !pattern||new RegExp(pattern,'i').test((region?[e.region,e.neighborhood,e.location,e.venue,e.address]:[lajtHolidayNormalize(lajtHolidayText(e))]).join(' '))}
function day(t){return new Date(t).toLocaleDateString('en-US',{timeZone:'America/Los_Angeles'})}
/* LAJT V4: calendar-day filtering in Los Angeles, independent of the device timezone. */
const v4DateFormat = new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
function v4CalendarDay(value){
  const d=new Date(value); if(!Number.isFinite(d.valueOf()))return NaN;
  const parts=Object.fromEntries(v4DateFormat.formatToParts(d).map(p=>[p.type,p.value]));
  return Date.UTC(+parts.year,+parts.month-1,+parts.day)/86400000;
}
function v4DateMatches(start, mode, now=Date.now()){
  if(mode==='all')return true;
  const today=v4CalendarDay(now),eventDay=v4CalendarDay(start);
  if(!Number.isFinite(eventDay)||!Number.isFinite(today))return false;
  if(mode==='today')return eventDay===today;
  if(mode==='tomorrow')return eventDay===today+1;
  if(mode==='week')return eventDay>=today&&eventDay<=today+6;
  if(mode==='weekend'){
    const weekday=new Date(today*86400000).getUTCDay();
    const friday=weekday===0?today-2:weekday===6?today-1:today+(5-weekday);
    return eventDay>=Math.max(friday,today)&&eventDay<=friday+2;
  }
  return true;
}

const picks129=[
 ['Temple Beth Israel – Schmoozemas','Highland Park','Chinese food, board games and cocktails. Free for members, $20 for non-members.'],
 ['The Tribe – Shabbat in Japan','Conejo Valley'],
 ['South Bay Jewish – Post New Year’s Hike (Ages 21–40)','Palos Verdes Estates'],
 ['Village Synagogue – New Year Shabbat','West Hollywood'],
 ['Yes Chef Shabbat No. 5 – Chef Jeremy','Silver Lake','Cocktail-style tapas with Chef Jeremy.'],
 ['Young Jewish Brentwood – Shabbat Dinner','Brentwood']
].map(([title,place,info])=>({flyer:LAJT_ARCHIVE_FLYERS.find(f=>f.title===title),place,info}));
 
const calendar130=window.LAJT_V3.featuredEvents;
function mergeCalendar130(rows){
 if(rows===last130)return rows;
 const events=rows.filter(e=>!e.calendarOnly130);
 for(const [i,c] of calendar130.entries()){
  const {flyer,place}=picks129[i];
  const url=getEventRegistrationLink(c);
  const key=c.google_event_id;
  const live=events.find(e=>e.google_event_id===key||String(e.id)===key) ||
    events.find(e=>day(e.start_time)===day(c.start_time) &&
      (lajtArchiveEntry(e)===flyer || (url && getEventRegistrationLink(e)===url)));
  const end=live?.end_time||c.end_time;
  if(Date.parse(end)<=Date.now()||/cancelled|canceled/i.test(live?.status||''))continue;
  const row=live||{...c,id:key,calendarOnly130:true};
  if(!live)events.push(row);
  row.featured130=i+1;
  row.neighborhood ||= place;
  row.description ||= c.description;
  row.location ||= c.location;
  row.end_time=end;
  row.rsvp_link=getEventRegistrationLink(row)||url;
  if(live && String(row.id)!==key && localActions[key]){
    const prev=localActions[key];
    const state=eventActionState(row.id);
    localActions[row.id]={...state,saved:state.saved||prev.saved,going:state.going||prev.going};
    delete localActions[key];saveLocalActions();
  }
 }
 last130=allEvents=events;window.allEvents=events;
 return events;
}
let last130;
function curated129(a){
 return a.filter(e=>e.featured130).map(e=>({...e,featured129:picks129[e.featured130-1].flyer}));
}
function filtered(a,picks){return (st.cat===7?(picks||curated129(a)):a).filter(e=>(!window.L117||window.L117.accept(e))&&match(e,cats[st.cat][2],false)&&match(e,areas[st.area][1],true)&&v4DateMatches(e.start_time,st.date)&&lajtHolidayNormalize(lajtHolidayText(e)).includes(lajtHolidayNormalize(st.q)))}
el.innerHTML=`<div class="d26hero"><div class="d26k">Discover Jewish Los Angeles</div><h1>Go out.<br>Find your <em>people.</em></h1><p>Meaningful experiences, closer to home.</p><div class="d26jump"><button data-jump="today"><small>LOS ANGELES</small><strong>Jewish LA<br><i>tonight</i></strong><span>Explore tonight &nbsp; →</span></button><button data-jump="calendar"><span aria-hidden="true">▦</span><strong>Plan your week</strong><small>Browse events and invite friends</small></button></div></div><div class="d26head"><div><div class="d26k">Discover</div><h2>Browse by category</h2><p class="d72sub">From Shabbat tables to rooftop socials.</p></div><button class="d26clear" data-reset>Reset</button></div><div class="d26cats"></div><div class="v82city" hidden><div class="d26head"><div><div class="d26k">Your city, connected</div><h2>Explore your city.</h2></div><button type="button" data-city-close>Close</button></div><div class="d26strip"></div><button type="button" data-city-filters>More filters</button></div><div class="d26tools"><input type="search" aria-label="Search discovery events" placeholder="Search experiences…"><select aria-label="Event date" hidden tabindex="-1"><option value="all">Any date</option><option value="today">Tonight</option><option value="tomorrow">Tomorrow</option><option value="weekend">This weekend</option><option value="week">Next 7 days</option></select></div><div class="v4-date-filters" role="group" aria-label="Filter by date"><button type="button" data-quick-date="all" aria-pressed="true">Any date</button><button type="button" data-quick-date="today" aria-pressed="false">Tonight</button><button type="button" data-quick-date="tomorrow" aria-pressed="false">Tomorrow</button><button type="button" data-quick-date="weekend" aria-pressed="false">This weekend</button><button type="button" data-quick-date="week" aria-pressed="false">Next 7 days</button></div><div class="d26head" id="d26resulthead"><div><div class="d26k">Make a plan</div><h2>Discover events</h2></div><span class="d26count" aria-live="polite"></span></div><div class="d26results"></div><button class="d26more" hidden>Show more events</button>`;
const v82mini={"13": "assets/633dafc0d940450d.webp", "25": "assets/a08aa670ae147b1f.webp", "26": "assets/e76639738e9633b9.webp", "48": "assets/7078177c7f2c325d.webp", "9": "", "65": ""};
function miniImage(e){if(e.featured129)return `<img class="d26event-image" data-image-source="real" loading="lazy" src="${e.featured129.src}" alt="" decoding="async">`;const i=LAJT_ARCHIVE_FLYERS.indexOf(lajtArchiveEntry(e));if(Object.prototype.hasOwnProperty.call(v82mini,i)){const src=v82mini[i]||eventPlaceholderImage(e);return `<img class="d26event-image" src="${esc(src)}" alt="" loading="lazy">`;}return renderEventImageTag(e,"d26event-image","","","",true);}
function render(){let a=list(),picks=curated129(a);if(st.cat===7&&!picks.length)st.cat=0;const f=filtered(a,picks);el.querySelectorAll('[data-quick-date]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quickDate===st.date)));window.L117?.paint(a,st);el.querySelector('.d26cats').innerHTML=cats.map(([n,i,p],j)=>[0,1,7,3,2].includes(j)?`<button class="d26cat" data-cat="${j}" ${j===7&&!picks.length?"disabled":""} aria-pressed="${st.cat===j}"><span aria-hidden="true">${i}</span>${n}<small style="display:block;color:#64748b">${j===7?picks.length:a.filter(e=>match(e,p,false)).length}</small></button>`:'') .join('')+`<button class="d26cat" data-tonight data-jump="today" aria-pressed="${st.date==='today'}"><span aria-hidden="true">☾</span>Tonight<small style="display:block;color:#64748b">${a.filter(e=>day(e.start_time)===day(Date.now())).length}</small></button>`;el.querySelector('.d26strip').innerHTML=areas.map(([n,p],j)=>`<button class="d26region" data-area="${j}" aria-pressed="${st.area===j}"><strong>${n}</strong><small>${a.filter(e=>match(e,p,true)).length} events →</small></button>`).join('');el.querySelector('#d26resulthead h2').textContent=window.L117?.label()|| (st.cat===0?({today:'Tonight’s events',tomorrow:'Tomorrow’s events',weekend:'This weekend',week:'Next 7 days',all:'Discover events'}[st.date]||'Discover events'):cats[st.cat][0]+' Events');el.querySelector('.d26count').textContent=f.length+' events';el.querySelector('.d26results').innerHTML=f.slice(0,st.limit).map(e=>{
const date=new Date(e.start_time),tz='America/Los_Angeles';
let img=String(e.image_url||e.image||e.flyer_url||e.photo_url||'');return `<article class="v7313-card"><button class="d26event" data-id="${esc(e.id)}"><span class="d26media">${miniImage(e)}</span><span class="d26copy"><small>${esc(e.dateOnly?date.toLocaleDateString('en-US',{timeZone:tz,weekday:'short',month:'short',day:'numeric'})+' · Time TBA':date.toLocaleString('en-US',{timeZone:tz,weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}))}</small><strong>${esc(lajtDisplayTitle(e.title||'Event'))}</strong><small>${esc(e.neighborhood||e.region||e.location||'Los Angeles')}</small></span></button>${v7313Social(e)}</article>`}).join('')||(window.L117?.label()==='Friends going'?'<div class="d26empty p117">'+(currentProfile?.synced?'No friends have marked Going for these dates.':'Sign in to see which events your friends are joining.')+'<br><button data-v="'+(currentProfile?.synced?'network':'signin')+'">'+(currentProfile?.synced?'Find friends':'Continue with Google')+'</button></div>':(a.length||st.cat===7)?'<div class="d26empty p117">No events match these filters.<br><button data-v="reset">Show all events</button></div>':'');el.querySelector('.d26more').hidden=f.length<=st.limit;}
function v7313Social(e){
 const social=window.L117?.social(e)||'';
 if(!e.featured130)return social;
 const link=getEventRegistrationLink(e);
 return '<div class="links130"><a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">RSVP</a><a target="_blank" rel="noopener noreferrer" href="'+esc(buildCalendarLink(e))+'">+ Calendar</a></div>'+social;
}
const city=el.querySelector('.v82city'), topButton=document.getElementById('filterToggleBtn');
function cityActive(){return host.classList.contains('active');}
function cityLabel(){const active=cityActive();const label=document.getElementById('filterBtnLabel');if(label)label.textContent=active?(st.area?areas[st.area][0]:'Explore LA'):'Filter';if(topButton)topButton.hidden=!active;document.documentElement.classList.toggle('v83-network-no-filter',!active);if(!active){city.hidden=true;if(typeof _filterOpen!=='undefined'&&_filterOpen)window._toggleFilterPanel();topButton?.setAttribute('aria-expanded','false');}}
if(topButton){topButton.addEventListener('click',ev=>{if(!cityActive())return;ev.preventDefault();ev.stopImmediatePropagation();city.hidden=!city.hidden;topButton.setAttribute('aria-expanded',String(!city.hidden));},true);}
new MutationObserver(cityLabel).observe(host,{attributes:true,attributeFilter:['class']});cityLabel();
function jump(id){document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
el.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;if(d.quickDate!==undefined){window.L117?.clear();st.date=d.quickDate;if(st.date!=='all'&&st.cat===7)st.cat=0;st.limit=8;el.querySelector('select').value=st.date;render();return}if(d.cityClose!==undefined){city.hidden=true;topButton?.setAttribute('aria-expanded','false');return}if(d.cityFilters!==undefined){city.hidden=true;window._toggleFilterPanel();return}if(d.social){if(d.social==='invite'){window.v89Invite(d.event);return}if(d.social==='going')Promise.resolve(handleGoing(d.event,b)).finally(render);else{handleLike(d.event,b);render();}return}if(d.id){openEventModal(d.id);return}if(d.jump==='network'){setFeedSubTab('agenda');return}if(d.jump==='calendar'){showPlanView('month');lajtCalendarMode44('community');return}if(d.jump==='today'||d.cat!==undefined||d.reset!==undefined)window.L117?.clear();if(d.jump==='today'||d.cat==='7')document.getElementById('searchInput').value='';if(d.jump==='today'){st.cat=0;st.area=0;st.q='';st.date='today';el.querySelector('input').value='';el.querySelector('select').value='today'}else if(d.cat!==undefined){st.cat=+d.cat;if(st.cat===7){st.q='';st.area=0;st.date='all';el.querySelector('input').value='';el.querySelector('select').value='all';}}else if(d.area!==undefined){st.area=+d.area;city.hidden=true;topButton?.setAttribute('aria-expanded','false');cityLabel();}else if(d.reset!==undefined){st={cat:0,area:0,date:'all',q:'',limit:8};cityLabel();el.querySelector('input').value='';el.querySelector('select').value='all'}else if(b.classList.contains('d26more')){st.limit+=6;render();return}st.limit=st.cat===7?Infinity:6;render();if(d.jump==='today')el.querySelector('.d26results').scrollIntoView({block:'start'});else if(d.cat!==undefined&&st.cat===7)el.querySelector('#d26resulthead')?.scrollIntoView({behavior:'smooth',block:'start'})});el.querySelector('input').addEventListener('input',e=>{document.getElementById('searchInput').value=e.target.value;st.q=e.target.value;st.limit=lajtHolidayNormalize(st.q).includes('hanukkah')?Infinity:6;render()});el.querySelector('select').addEventListener('change',e=>{window.L117?.clear();st.date=e.target.value;if(st.date!=='all'&&st.cat===7)st.cat=0;st.limit=8;render()});window.v117Discovery={render,list,items:()=>filtered(list()),reset(){st={cat:0,area:0,date:'all',q:'',limit:8};el.querySelector('.d26tools input').value='';el.querySelector('select').value='all';cityLabel();render()},search(q){st.q=q;st.limit=8;el.querySelector('.d26tools input').value=q;render()}};let wasEvents=host.classList.contains('active');new MutationObserver(()=>{const active=host.classList.contains('active');if(active&&!wasEvents){window.L117?.clear();st={cat:7,area:0,date:'all',q:'',limit:8};el.querySelector('input').value='';el.querySelector('select').value='all';render();}wasEvents=active;}).observe(host,{attributes:true,attributeFilter:['class']});window.addEventListener('lajt:events-loaded',render);window.addEventListener('lajt:events-rendered',render);render();setTimeout(render,1200);
})();
;
window.lajtCalendarMode44=function(mode){var community=mode==='community';document.getElementById('a44Personal').hidden=community;document.getElementById('a44Community').hidden=!community;document.querySelectorAll('.a44-switch button').forEach(function(b,i){b.setAttribute('aria-pressed',String(i===Number(community)));});if(community){var c=document.getElementById('eventCalendarModule');c.dataset.lajtMiniCalendarInitializedV15='1';c.classList.remove('lajt-mini-calendar-collapsed-v15');document.getElementById('monthCalendarEventDrop').classList.remove('lajt-mini-calendar-drop-collapsed-v15');if(typeof window.renderCommunityFeedDayPills==='function')window.renderCommunityFeedDayPills();}else if(typeof renderPlan==='function')renderPlan();window.scrollTo(0,0);};
;
(function(){
let routed=false;
window.lajtV7217ClearBanner=()=>document.getElementById('lajtV7217Banner')?.remove();
window.lajtV7217InviteOnboarding=function(deferred=false){
 if(!routed&&!deferred){showProfileView();if(currentProfile&&!currentProfile.synced)openProfileEditor();routed=true;}
 let el=document.getElementById('lajtV7217Banner');if(!el){el=document.createElement('section');el.id='lajtV7217Banner';el.setAttribute('role','status');el.style.cssText='position:fixed;top:12px;left:12px;right:12px;max-width:520px;margin:auto;z-index:9990;background:#fff;color:#17334a;border:1px solid #cbd9d4;border-radius:14px;padding:14px;box-shadow:0 6px 24px #0002';document.body.append(el);}
 el.replaceChildren();const title=document.createElement('strong');title.textContent='You have a friend invitation!';const p=document.createElement('p');p.textContent=deferred?'Your invitation is waiting. Review it whenever you are ready.':'Create your LAJT profile with Google to review and accept your friend invitation.';const btn=document.createElement('button');btn.type='button';btn.textContent=deferred?'Review invitation':'Go to Profile';btn.style.cssText='background:#17334a;color:white;border:0;border-radius:8px;padding:10px 14px';btn.onclick=()=>{if(deferred){window.lajtV7217Deferred=null;void processPendingInviteFlow();}else{showProfileView();if(currentProfile&&!currentProfile.synced)openProfileEditor();}};el.append(title,p,btn);
};
})();
;
async function lajtV49SocialRows(table,cols,going){const c=await ensureSupabaseClient();let q=c.from(table).select(cols);if(going)q=q.eq("status","going");const {data,error}=await q.limit(1000);if(error)throw error;return data||[];}

(function(){
'use strict';
let owner='', ids=new Set(), pending=null, timer=null, inviteBusy=false, generation=0, ready=false;
const uid=x=>String(x||'');
const safe=(fn)=>{try{return fn()}catch(e){console.warn('Social refresh',e)}};
async function auth(){const c=await ensureSupabaseClient();const {data,error}=await c.auth.getSession();if(error||!data?.session?.user||uid(currentProfile?.id)!==uid(data.session.user.id))throw Error('Google sign-in required');return {c,id:uid(data.session.user.id)};}
function clear(){generation++;owner='';ids=new Set();ready=false;friendRequestsCache=[];acceptedFriendshipsCache=[];window.lajtMyFriendsCache=[];friendCountsByProfile={};}
function redraw(){safe(()=>renderNetworkTab());safe(()=>syncViews());safe(()=>renderNetworkActivitySection());safe(()=>refreshNotifDot());}
const oldCreate=createPersonalInviteCode;
window.createPersonalInviteCode=createPersonalInviteCode=async function(){window.lajtInviteError65='';try{const {c,id}=await auth();const {data,error}=await c.rpc('lajt_create_friend_invite_v49');if(error)throw error;const row=Array.isArray(data)?data[0]:data;const code=typeof row==='string'?row:row?.invite_code||row?.code;if(!code)throw Error('No invitation token returned');return code;}catch(e){window.lajtInviteError65=e?.message||'Invitation service unavailable';console.warn('Secure invite creation',e);return null;}};
window.getAcceptedFriendIdsForCurrentProfile=getAcceptedFriendIdsForCurrentProfile=function(){return owner===uid(currentProfile?.id)?Array.from(ids):[];};
window.getAcceptedFriendProfilesForCurrentProfile=getAcceptedFriendProfilesForCurrentProfile=function(){return getAcceptedFriendIdsForCurrentProfile().map(id=>profilesById[id]||{id,name:'Friend'});};
async function refresh(){let a;try{a=await auth()}catch(e){clear();return false;}if(owner!==a.id){clear();owner=a.id;}if(pending&&pending.owner===owner)return pending.promise;const epoch=generation;const job=(async()=>{try{
 const [f,r]=await Promise.all([a.c.from('accepted_friendships').select('*').or(`user_a.eq.${a.id},user_b.eq.${a.id}`),a.c.from('friend_requests').select('*').or(`from_profile_id.eq.${a.id},to_profile_id.eq.${a.id}`)]);
 if(epoch!==generation||owner!==a.id)return false;if(f.error||r.error)throw f.error||r.error;
 const prev=friendRequestsCache;friendRequestsCache=r.data||[];
 const inv=await a.c.rpc('lajt_v72_my_whatsapp_invites');if(epoch!==generation)return false;if(!inv.error){const existing=readPendingWhatsappInvites();const own=(inv.data||[]).map(x=>({...existing.find(y=>y.profile_id===a.id&&y.invite_code===x.code),profile_id:a.id,invite_code:x.code,source:'whatsapp',status:x.accepted_by?'connected':(Date.parse(x.expires_at)<=Date.now()?'expired':'invite_sent'),joined_profile_id:x.accepted_by,accepted_at:x.accepted_at,created_at:x.created_at,updated_at:x.accepted_at||x.created_at}));savePendingWhatsappInvites([...existing.filter(x=>x.profile_id!==a.id),...own]);}acceptedFriendshipsCache=f.data||[];
 ids=new Set(acceptedFriendshipsCache.filter(x=>!x.status||x.status==='accepted').map(x=>uid(x.user_a)===a.id?uid(x.user_b):uid(x.user_a)).filter(x=>x&&x!==a.id));
 const list=Array.from(ids);const lookup=Array.from(new Set([...list,...friendRequestsCache.flatMap(r=>[uid(r.from_profile_id),uid(r.to_profile_id)])])).filter(x=>x&&x!==a.id);for(let offset=0;offset<lookup.length;offset+=100){const p=await a.c.rpc('lajt_v72_lookup_people',{p_ids:lookup.slice(offset,offset+100)});if(epoch!==generation)return false;if(p.error)throw p.error;(p.data||[]).forEach(x=>profilesById[x.id]={...profilesById[x.id],...x});}
 window.lajtMyFriendsCache=list.map(id=>profilesById[id]||{id,name:'Friend'});friendCountsByProfile={[a.id]:list.length};ready=true;
 safe(()=>reconcileWhatsappInviteTracking(friendRequestsCache)); await loadDurableNotifications(); if(epoch!==generation)return false;
  
 await refreshRsvpCountsFromSupabase();if(epoch!==generation)return false;redraw();return true;
 }catch(e){console.warn('Social graph refresh failed',e);return false;}})();pending={owner:a.id,promise:job};try{return await job}finally{if(pending?.promise===job)pending=null;}}
window.loadFriendBackendData=loadFriendBackendData=refresh;
window.processPendingInviteFlow=processPendingInviteFlow=async function(){if(inviteBusy)return;const url=new URL(location.href);const code=url.searchParams.get('invite')||readPendingInviteData()?.invite_code;if(!code)return;persistPendingInviteData({invite_code:code});inviteBusy=true;try{const client=await ensureSupabaseClient();const session=await client.auth.getSession();if(session.error)throw session.error;const user=session.data?.session?.user;if(!user||uid(currentProfile?.id)!==uid(user.id)||currentProfile?.synced!==true){window.lajtV7217InviteOnboarding?.();return;}const {c,id}=await auth();window.lajtV7217ClearBanner?.();const {data,error}=await c.rpc('lajt_v7211_open_invite',{p_code:code});if(error)throw error;const row=Array.isArray(data)?data[0]:data;if(!row?.inviter_id||uid(row.inviter_id)===id)throw Error('Invalid invitation');if(window.lajtV7217Deferred===code)return;if(!await window.lajtFriendInvitationDialog(row.inviter_name||'A community member')){window.lajtV7217Deferred=code;window.lajtV7217InviteOnboarding?.(true);return;}const result=await c.rpc('lajt_accept_friend_invite_v49',{p_code:code});if(result.error)throw result.error;clearPendingInviteData();['invite','ref','add_friend'].forEach(k=>url.searchParams.delete(k));history.replaceState({},'',url.pathname+url.search+url.hash);if(pending)await pending.promise;const synced=await refresh();showToast(synced?'You are now connected!':'Invitation accepted. Refresh to see your connection.');}catch(e){console.warn('Invite acceptance',e);if(currentProfile?.id)showToast('Invitation pending: '+(e.message||'Please try again'));}finally{inviteBusy=false;}};
const oldActivity=buildRecentFriendActivity;
window.buildRecentFriendActivity=buildRecentFriendActivity=function(limit){const rows=[];for(const e of allEvents||[]){if(safeTimeMs(e.start_time,0)<Date.now())continue;for(const id of (countsByEvent[uid(e.id)]?.profileIds||[])){if(!ids.has(uid(id))||owner!==uid(currentProfile?.id))continue;rows.push({id:'v49:'+id+':'+e.id,type:'rsvp',profile_id:id,actor_profile_id:id,event_id:e.id,body:(profilesById[id]?.name||'A friend')+' is going to '+(e.title||'an event'),created_at:e.start_time});}}return rows.sort((a,b)=>safeTimeMs(a.created_at,0)-safeTimeMs(b.created_at,0)).slice(0,Number(limit||4));};
const oldAccept=acceptFriendRequestById;window.acceptFriendRequestById=acceptFriendRequestById=async function(id){try{const a=await auth();const row=friendRequestsCache.find(r=>uid(r.id)===uid(id));if(!row||uid(row.to_profile_id)!==a.id||row.status!=='pending')throw Error('No incoming request');const ok=await oldAccept(id);if(ok)await refresh();return ok;}catch(e){showToast(e.message);return false;}};
const oldSend=sendFriendRequestToProfile;window.sendFriendRequestToProfile=sendFriendRequestToProfile=async function(target,options={}){try{const a=await auth();if(uid(target)===a.id||ids.has(uid(target)))return false;const incoming=friendRequestsCache.find(r=>uid(r.from_profile_id)===uid(target)&&uid(r.to_profile_id)===a.id&&r.status==='pending');if(incoming)return acceptFriendRequestById(incoming.id);if(friendRequestsCache.some(r=>uid(r.from_profile_id)===a.id&&uid(r.to_profile_id)===uid(target)&&r.status==='pending'))return false;const {error}=await a.c.from('friend_requests').insert({from_profile_id:a.id,to_profile_id:target,status:'pending'});if(error)throw error;await refresh();showToast('Friend request sent');return true;}catch(e){showToast('Could not send friend request');return false;}};
 
let socialChannel=null,socialOwner='',socialClient=null,socialDebounce=null;
function stopSocial(){if(socialDebounce)clearTimeout(socialDebounce);if(socialChannel&&socialClient)socialClient.removeChannel(socialChannel);socialChannel=null;socialOwner='';}
async function subscribeSocial(){try{const {c,id}=await auth();if(socialOwner===id)return;stopSocial();socialClient=c;socialOwner=id;const changed=()=>{clearTimeout(socialDebounce);socialDebounce=setTimeout(async()=>{if(pending)await pending.promise;if(socialOwner===id)await refresh()},250)};let ch=c.channel('v728-social-'+id);for(const [table,cols] of [['accepted_friendships',['user_a','user_b']],['friend_requests',['from_profile_id','to_profile_id']],['notifications',['profile_id']]])for(const col of cols)ch=ch.on('postgres_changes',{event:'*',schema:'public',table,filter:col+'=eq.'+id},changed);socialChannel=ch.subscribe(status=>{if(status==='SUBSCRIBED')changed()});}catch(e){console.warn('Realtime social unavailable; polling retained',e)}}
function start(){refresh();subscribeSocial();processPendingInviteFlow();if(!timer)timer=setInterval(()=>{if(!document.hidden){refresh();subscribeSocial()}},30000);}
window.addEventListener('focus',()=>refresh());document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
ensureSupabaseClient().then(c=>{c.auth.onAuthStateChange((event)=>{if(event==='SIGNED_OUT'){stopSocial();clear();durableNotifications=[];localNotifications=[];orgEventNotifications=[];redraw();}else if(event==='SIGNED_IN'||event==='INITIAL_SESSION')setTimeout(start,800);});}).catch(console.warn);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;
(function(){
 const esc57=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 
 window.openSendToFriend=async function(id){
 const ev=(typeof allEvents!=='undefined'?allEvents:[]).find(e=>String(e.id)===String(id));if(!ev){showToast('Event unavailable');return false;}
 window._sendFriendEventId=String(id);try{_sendFriendEventId=String(id)}catch(_){}
 const ov=document.getElementById('sendFriendOverlay'),sheet=ov.querySelector('.send-friend-sheet');
 let preview=sheet.querySelector('#v57Preview');if(!preview){preview=document.createElement('div');preview.id='v57Preview';sheet.append(preview)}
 Array.from(sheet.children).forEach(el=>{if(el!==preview)el.classList.add('v57-hidden')});preview.classList.remove('v57-hidden');
 let chosen=new Set(),people=[],busy=false,loading=true,error='',meta='',owner='',c;try{meta=formatEventTime(ev)+' · '+eventLocation(ev)}catch(_){}
 preview.innerHTML=`<div class="v57-grip"></div><div class="v57-head"><div><h3>Better together.</h3><p>Invite your friends to join you.</p></div><button type="button" class="v57-close" aria-label="Close">×</button></div><div class="v57-event"><div class="v57-event-icon">✦</div><div><small>YOU’RE INVITING FRIENDS TO</small><strong>${esc57(String(ev.title||'Event').replace(/^\[[^\]]*\]\s*/,''))}</strong><span>${esc57(meta)}</span></div></div><input class="v57-search" type="search" placeholder="Find a friend…" aria-label="Find a friend"><div class="v57-label"><span>Your friends</span><span id="v57Count">0 selected</span></div><div id="v57People"></div><label class="v57-label" for="v57Message">Add a personal note (optional)</label><textarea id="v57Message" class="v57-message" maxlength="300" placeholder="Want to go together?"></textarea><div id="v57Result" aria-live="polite"></div><button class="v57-send" type="button" disabled>Send invitations</button><div class="v57-foot"><button type="button" data-copy>Copy event link</button></div>`;
 const q=x=>preview.querySelector(x),root=q('.v57-head');const active=()=>preview.contains(root)&&ov.classList.contains('open');
 const vv=window.visualViewport;const resize=()=>{if(!active()){cleanup();return;}const h=vv?vv.height:innerHeight;ov.style.setProperty('top',(vv?vv.offsetTop:0)+'px','important');ov.style.setProperty('height',h+'px','important');ov.style.setProperty('bottom','auto','important');sheet.style.setProperty('max-height',Math.max(0,h-8)+'px','important');};
 const cleanup=()=>{vv?.removeEventListener('resize',resize);vv?.removeEventListener('scroll',resize);window.removeEventListener('resize',resize);observer.disconnect();['top','height','bottom'].forEach(k=>ov.style.removeProperty(k));sheet.style.removeProperty('max-height');};
 const observer=new MutationObserver(()=>{if(!active())cleanup()});
 const draw=()=>{if(!active())return;const term=q('.v57-search').value.trim().toLowerCase();q('#v57People').innerHTML=loading?'<p>Loading your friends…</p>':error?'<p>'+esc57(error)+'</p>':people.map((p,i)=>({p,i})).filter(({p})=>(p.name+' '+p.neighborhood).toLowerCase().includes(term)).map(({p,i})=>`<button type="button" class="v57-person" data-i="${i}" aria-pressed="${chosen.has(i)}"><span class="v57-avatar" style="background:#397269">${esc57(p.name.split(/\s+/).slice(0,2).map(x=>x[0]).join(''))}</span><span><strong>${esc57(p.name)}</strong><small>${esc57(p.neighborhood)}</small></span><span class="v57-check">${chosen.has(i)?'✓':'○'}</span></button>`).join('')||(people.length?'<p>No matching friends.</p>':'<p>No connected friends yet. Add friends in My Network.</p>');q('#v57Count').textContent=chosen.size+' selected';q('.v57-send').disabled=!chosen.size||busy||loading||!!error;q('.v57-send').textContent=busy?'Sending…':chosen.size?`Send ${chosen.size} invitation${chosen.size===1?'':'s'}`:'Send invitations';};
 q('.v57-search').oninput=draw;q('#v57People').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||busy)return;const i=Number(b.dataset.i);chosen.has(i)?chosen.delete(i):chosen.add(i);draw()};
 q('.v57-send').onclick=async()=>{if(!chosen.size||busy)return;busy=true;draw();let sent=0,failed=0;const note=q('#v57Message').value.trim();try{const session=await c.auth.getSession();if(session.error||session.data?.session?.user?.id!==owner)throw Error('Sign in again');for(const i of [...chosen]){if(!active())break;try{const {data,error}=await c.rpc('send_event_invite',{p_event_id:String(id),p_invitee_profile_id:people[i].id,p_message:note||null});if(error||data?.ok===false)throw error||Error('Invitation rejected');chosen.delete(i);sent++;}catch(e){console.warn('Event invite failed',e);failed++;}}}catch(e){failed=chosen.size;}finally{busy=false;if(active()){q('#v57Result').textContent=(sent?sent+' invitation(s) sent. ':'')+(failed?failed+' could not be sent. Try again.':'');draw();}}};
 q('.v57-close').onclick=()=>{cleanup();closeSendFriend()};q('[data-copy]').onclick=()=>copyEventInviteLink();root.style.cssText='position:sticky;top:0;background:white;z-index:5;padding:8px 0';ov.classList.add('open');document.body.classList.add('modal-open');observer.observe(ov,{attributes:true,attributeFilter:['class']});vv?.addEventListener('resize',resize);vv?.addEventListener('scroll',resize);window.addEventListener('resize',resize);resize();draw();
 try{c=await ensureSupabaseClient();const session=await c.auth.getSession();owner=session.data?.session?.user?.id;if(session.error||!owner||String(currentProfile?.id)!==owner)throw Error('Sign in with Google to invite friends.');const f=await c.from('accepted_friendships').select('user_a,user_b,status').or(`user_a.eq.${owner},user_b.eq.${owner}`).eq('status','accepted');if(f.error)throw f.error;const ids=[...new Set((f.data||[]).map(x=>x.user_a===owner?x.user_b:x.user_a))].filter(x=>x&&x!==owner);for(let i=0;i<ids.length;i+=100){const r=await c.rpc('lajt_v72_lookup_people',{p_ids:ids.slice(i,i+100)});if(r.error)throw r.error;for(const p of r.data||[]){if(ids.includes(p.id)&&!p.is_mock&&!people.some(x=>x.id===p.id))people.push({id:p.id,name:p.display_name||p.full_name||p.name||'Friend',neighborhood:p.neighborhood||p.city||''});}}people.sort((a,b)=>a.name.localeCompare(b.name));if(String(currentProfile?.id)!==owner)throw Error('Sign in again');}catch(e){console.warn('Invite friend list',e);error=owner?'Could not load friends. Close and try again.':'Sign in with Google to invite friends.';people=[];}finally{loading=false;draw();}return false;
 };
})();
;
(function(){function sync(){const b=document.getElementById('v70Profile');if(!b)return;const p=typeof currentProfile!=='undefined'?currentProfile:null;const url=p&&p.photo_url;if(url&&b.dataset.photo!==url){const im=document.createElement('img');im.src=url;im.alt='';b.replaceChildren(im);b.dataset.photo=url;}else if(!url&&b.dataset.photo){b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>';delete b.dataset.photo;}}document.addEventListener('DOMContentLoaded',sync);window.addEventListener('lajt:events-rendered',sync);setInterval(sync,5000);sync();})();
;
(function(){
 document.addEventListener('submit',function(e){if(e.target && e.target.contains(document.getElementById('homeNetworkFriendSearchInput')) && document.activeElement===document.getElementById('homeNetworkFriendSearchInput')){e.preventDefault();e.stopPropagation();}},true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape' && document.getElementById('lajtPersonOverlay')?.classList.contains('open')){window.lajtClosePersonCard?.(e);}});
 function scan(){try{if(typeof allEvents!=='undefined' && Array.isArray(allEvents)){const before=allEvents.length;allEvents=dedupeEvents(allEvents);if(typeof feedEvents!=='undefined')feedEvents=dedupeEvents(feedEvents);if(typeof filteredEvents!=='undefined')filteredEvents=dedupeEvents(filteredEvents);if(before!==allEvents.length && typeof applyCurrentFilters==='function')applyCurrentFilters();}}catch(e){console.warn('Event duplicate scan',e);}}
 window.addEventListener('lajt:events-rendered',scan);setInterval(scan,86400000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)scan();});
})();
;
window.lajtFriendInvitationDialog=function(name){return new Promise(resolve=>{const d=document.createElement('dialog');d.className='lajt-invite-dialog';d.setAttribute('aria-labelledby','lajt-invite-title');d.innerHTML='<div class="lajt-invite-top">✡ &nbsp; LA JEWISH TONIGHT</div><div class="lajt-invite-body"><div class="lajt-invite-avatar"></div><h2 id="lajt-invite-title">You have a friend invitation!</h2><p><strong class="lajt-inviter-name"></strong> wants to connect with you on LA Jewish Tonight.</p><p>Build your Jewish LA circle, discover events together and stay connected.</p><button class="primary" type="button">Accept invitation</button><button class="later" type="button">Not now</button><small>You choose who joins your network.</small></div>';d.querySelector('.lajt-inviter-name').textContent=name;d.querySelector('.lajt-invite-avatar').textContent=String(name).trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();let done=false;function finish(v){if(done)return;done=true;d.close();d.remove();resolve(v)}d.querySelector('.primary').onclick=()=>finish(true);d.querySelector('.later').onclick=()=>finish(false);d.addEventListener('cancel',e=>{e.preventDefault();finish(false)});document.body.append(d);d.showModal();});};
(function(){const old=window.lajtOpenPersonCard;if(typeof old==='function')window.lajtOpenPersonCard=function(){const result=old.apply(this,arguments);setTimeout(()=>{const body=document.getElementById('lajtPersonSheetBody');if(!body||body.querySelector('[data-lajt-other-friends]'))return;const section=document.createElement('section');section.dataset.lajtOtherFriends='1';section.className='lajt-profile-social-context';section.innerHTML='<h3 class="lajt-profile-social-context-title">Friends</h3><p class="lajt-example-note">This member’s friend list is not available to view.</p>';body.append(section);},0);return result;};})();
;
(function(){
let busy=false,owner='',generation=0,loading=false;
const el=()=>document.getElementById('v729Invitations');
function clear(){generation++;owner='';const x=el();if(x){x.hidden=true;x.querySelector('.v729-list').replaceChildren();x.querySelector('.v729-count').textContent='';}}
async function session(){const c=await ensureSupabaseClient();const {data,error}=await c.auth.getSession();if(error)throw error;return {c,id:data?.session?.user?.id||''};}
async function refresh(){if(loading)return;loading=true;const g=generation;try{const {c,id}=await session();if(g!==generation)return;if(!id||id!==String(currentProfile?.id||'')){clear();return;}if(owner!==id){clear();owner=id;}const epoch=generation;const x=el();if(!x)return;x.hidden=false;const {data,error}=await c.rpc('lajt_v7211_sent_invites');if(epoch!==generation)return;if(error)throw error;const rows=data||[];x.querySelector('.v729-count').textContent=rows.filter(r=>r.status==='pending').length+' pending';const list=x.querySelector('.v729-list');list.replaceChildren();for(const r of rows){const row=document.createElement('div');row.className='v729-row';const info=document.createElement('div');const title=document.createElement('strong');title.textContent='WhatsApp invitation';const detail=document.createElement('small');detail.textContent=r.status==='accepted'?'Accepted '+new Date(r.accepted_at).toLocaleDateString():r.status==='expired'?'Expired '+new Date(r.expires_at).toLocaleDateString():r.status==='cancelled'?'Cancelled':'Invitation opened · Awaiting acceptance · Expires '+new Date(r.expires_at).toLocaleDateString();info.append(title,detail);row.append(info);if(r.status==='pending'){const b=document.createElement('button');b.type='button';b.textContent='Share again';b.onclick=()=>openWhatsAppNative(message(r.code));row.append(b);const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=async()=>{if(!confirm('Cancel this invitation?'))return;const a=await session();if(a.id!==id)return;const result=await a.c.rpc('lajt_v7211_cancel_invite',{p_code:r.code});if(result.error)showToast('Could not cancel invitation');else refresh();};row.append(cancel);}list.append(row);}if(!rows.length)list.textContent='No tracked invitations yet.';}catch(e){if(el()&&!el().hidden){el().querySelector('.v729-count').textContent='Unavailable';el().querySelector('.v729-list').textContent='Could not load invitations. Please refresh.';}}finally{loading=false;}}
function message(code){return 'Hey! 👋 I’m on LA Jewish Tonight! Add me as a friend so we can discover Jewish events together.\n\n'+buildPersonalFriendInviteUrl(code);}
window.addFriendViaWhatsapp=addFriendViaWhatsapp=function(ev){ev?.preventDefault();if(busy)return false;busy=true;(async()=>{try{const {c,id}=await session();if(!id||id!==String(currentProfile?.id||''))throw Error('Sign in to invite friends');const {data,error}=await c.rpc('lajt_v729_create_shared_invite');if(error||!data)throw error||Error('No invitation created');const next=await session();if(next.id!==id)return;openWhatsAppNative(message(data));refresh();}catch(e){showToast(e.message||'Could not create invitation');}finally{busy=false;}})();return false;};
function start(){el()?.querySelector('.v729-refresh')?.addEventListener('click',refresh);refresh();setInterval(()=>{if(!document.hidden)refresh()},15000);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});ensureSupabaseClient().then(c=>c.auth.onAuthStateChange(()=>{clear();setTimeout(refresh,800)})).catch(console.warn);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;
window.lajtV7211CompleteProfile=async function(id){try{const c=await ensureSupabaseClient();const u=(await c.auth.getUser()).data?.user;if(u?.id!==id)return;const r=await c.rpc('lajt_v7211_complete_profile');if(r.error)throw r.error;if(currentProfile?.id!==id)return;void lajtRefreshOwnGoogleBadge(id);if(r.data!==true)return;document.getElementById('v7211Success')?.remove();const n=document.createElement('div');n.id='v7211Success';n.setAttribute('role','status');const h=document.createElement('strong');h.textContent='✓ You’re officially connected!';const t=document.createElement('span');t.textContent='Your LAJT profile has been successfully created. Welcome to the community!';n.append(h,t);document.body.append(n);setTimeout(()=>n.remove(),4000);}catch(e){console.warn('Profile completion unavailable',e);}};
;
document.addEventListener('click',function(e){
 const a=e.target.closest?.('a[href],button[onclick]'); if(!a)return;
 if(a.tagName==='BUTTON'){const raw=a.getAttribute('onclick')||'';if(!raw.includes('wa.me'))return;const m=raw.match(/https:\/\/wa\.me\/[^'\"\s]+/);if(!m)return;try{const u=new URL(m[0].replace(/&amp;/g,'&'));const text=u.searchParams.get('text')||'';const link=text.match(/https:\/\/lajewishtonight\.com\/\?[^\s]+/);if(!link)return;const id=new URL(link[0]).searchParams.get('event');const ev=(allEvents||[]).concat(tonightEventsCache||[],thisWeekEventsCache||[]).find(x=>String(x.id)===id);e.preventDefault();e.stopImmediatePropagation();if(ev)lajt7231Compose(ev);else showToast('Event unavailable');}catch(_){}return;}
 let u;try{u=new URL(a.href);}catch(_){return;}
 if(u.hostname!=='wa.me')return;
 const text=u.searchParams.get('text')||'';
 const match=text.match(/https:\/\/lajewishtonight\.com\/\?[^\s]+/);
 if(!match)return;
 const link=new URL(match[0]);if(link.searchParams.get('event_invite')!=='1')return;
 e.preventDefault();e.stopImmediatePropagation();
 const id=link.searchParams.get('event');
 const event=(allEvents||[]).concat(tonightEventsCache||[],thisWeekEventsCache||[]).find(x=>String(x.id)===id);
 if(event)lajt7231Compose(event);else showToast('Event unavailable');
},true);
(function(){
 const u=new URL(location.href);if(u.searchParams.get('event_invite')!=='1')return;
 let attempts=0;const timer=setInterval(function(){
 try{processIncomingEventInvite();}catch(_){}
 if(window.lajt7230OpenedShare===u.searchParams.get('event')||++attempts>=120)clearInterval(timer);
 },500);
})();
;
(function(){'use strict';
const key='lajt7233PendingAcceptance';let busy=false,sharing=false,completed=false;
const incoming=new URL(location.href);const token=incoming.searchParams.get('event_token');const eid=incoming.searchParams.get('event');
const valid=t=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t||'');
function pending(){try{return JSON.parse(sessionStorage.getItem(key)||'null');}catch(_){return null;}}
function clear(){try{sessionStorage.removeItem(key);}catch(_){}}
window.lajt7233Share=async function(event){if(sharing)return;sharing=true;try{
 const c=await ensureSupabaseClient();const u=(await c.auth.getUser()).data?.user;
 if(!u){location.href=whatsAppShareUrl(event);return;}
 const r=await c.rpc('lajt_create_event_share_v7233',{p_event_id:String(event.id)});
 if(r.error||!valid(r.data))throw r.error||Error('Invitation link not confirmed');
 const link=new URL(createEventInviteLink(event.id));link.searchParams.set('event_token',r.data);
 const message=lajt7231Message(event,'Hey! I thought you might enjoy this event. Want to go together? 😊').replace(createEventInviteLink(event.id),link.href);
 location.href='https://wa.me/?text='+encodeURIComponent(message);
 }catch(e){showToast('Could not create tracked invitation: '+(e.message||e));}finally{sharing=false;}};
function eventExists(id){return (allEvents||[]).concat(tonightEventsCache||[],thisWeekEventsCache||[]).some(e=>String(e.id)===id);}
function showCard(id){if(eventExists(id))openEventModal(id);}
async function accept(intent,interactive){if(busy)return;busy=true;try{
 const c=await ensureSupabaseClient();const u=(await c.auth.getUser()).data?.user;
 if(!u){if(interactive){closeEventModal();showProfileView();showToast('Create your free profile to accept this invitation.');}return;}
 const profile=await ensureCurrentProfile();if(!profile?.synced||profile.id!==u.id){if(interactive){closeEventModal();showProfileView();showToast('Finish creating your profile first.');}return;}
 const r=await c.rpc('lajt_accept_event_share_v7233',{p_token:intent.token,p_event_id:intent.event});
 if(r.error||r.data?.ok!==true)throw r.error||Error('Acceptance not confirmed');
 completed=true;clear();const state=eventActionState(intent.event);state.going=true;localActions[intent.event]=state;saveLocalActions();userRsvpEventIds.add(intent.event);
 try{syncViews();showCard(intent.event);if(typeof refreshRsvpCountsFromSupabase==='function')void refreshRsvpCountsFromSupabase();}catch(e){console.warn(e);}
 showToast('Invitation accepted · Added to My Plans ✓');
 }catch(e){clear();showCard(intent.event);showToast('Invitation not accepted: '+(e.message||e));}finally{busy=false;}}
const original=openEventModal;openEventModal=window.openEventModal=function(id){original.apply(this,arguments);if(completed)return;const intent=valid(token)&&eid===String(id)?{token,event:eid}:pending();if(!intent||intent.event!==String(id)||!valid(intent.token))return;
 const content=document.getElementById('eventModalContent');if(!content||content.querySelector('#lajt7233Invite'))return;
 const box=document.createElement('section');box.id='lajt7233Invite';const h=document.createElement('strong');h.textContent='You’re invited!';const p=document.createElement('p');p.textContent='Accept to add this event to My Plans. A free LAJT profile is required. Organizer registration may still be required.';const b=document.createElement('button');b.type='button';b.textContent='Accept Invitation';b.onclick=()=>{try{sessionStorage.setItem(key,JSON.stringify(intent));}catch(_){showToast('Enable browser storage to resume after sign-in.');return;}void accept(intent,true);};box.append(h,p,b);const actions=content.querySelector('.v58-actions');if(actions)actions.before(box);else content.prepend(box);};
let tries=0;const timer=setInterval(()=>{const intent=pending();if(intent&&valid(intent.token)&&eventExists(intent.event)&&currentProfile?.synced)void accept(intent,false);if(++tries>=240)clearInterval(timer);},500);
})();
;
(function(){
const oldSub=setFeedSubTab;setFeedSubTab=window.setFeedSubTab=function(tab){const r=oldSub.apply(this,arguments);const id='tabNetwork';if(!document.getElementById('feedView').classList.contains('hidden')){document.querySelectorAll('.bottom .tab').forEach(x=>x.classList.toggle('active',x.id===id));updateTabAria(id);}return r;};
const oldShow=showFeedView;showFeedView=window.showFeedView=function(){const r=oldShow.apply(this,arguments);const id='tabNetwork';document.querySelectorAll('.bottom .tab').forEach(x=>x.classList.toggle('active',x.id===id));updateTabAria(id);return r;};
function sync(){const feed=document.getElementById('feedView');if(feed&&!feed.classList.contains('hidden')){const id='tabNetwork';document.querySelectorAll('.bottom .tab').forEach(x=>x.classList.toggle('active',x.id===id));updateTabAria(id);}
}
function start(){document.querySelectorAll('.app[id$="View"]').forEach(view=>{const f=document.createElement('footer');f.className='lajt-copyright-v5';f.innerHTML='<strong>LA Jewish Tonight</strong>© 2026 LA Jewish Tonight. All rights reserved.';view.append(f);});sync();setInterval(sync,700);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
;
(function(){const q=id=>document.getElementById(id);function day(d){const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-');}function sync(){try{const now=new Date(),today=day(now),weekday=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short'}).format(now),offset=({Sun:0,Mon:4,Tue:3,Wed:2,Thu:1,Fri:0,Sat:0})[weekday],start=day(new Date(+now+offset*86400000)),end=day(new Date(+now+(offset+(weekday==='Sun'?0:weekday==='Sat'?1:2))*86400000));const friends=new Set((getAcceptedFriendIdsForCurrentProfile()||[]).map(String));const events=(allEvents||[]).filter(e=>{const t=Date.parse(e.start_time);return Number.isFinite(t)&&t>=+now&&t<=+now+7*86400000;}).map(e=>({e,ids:getFriendGoingProfilesForEvent(e.id).map(p=>String(p.id))})).filter(x=>x.ids.length);const count=xs=>new Set(xs.flatMap(x=>x.ids)).size;const tonight=count(events.filter(x=>day(new Date(x.e.start_time))===today)),week=count(events);q('v7307Friends').textContent=friends.size;q('v7307Tonight').textContent=tonight;q('v7307Week').textContent=week;const radar=events.filter(x=>{const d=day(new Date(x.e.start_time));return d>=start&&d<=end;}).sort((a,b)=>b.ids.length-a.ids.length).slice(0,4);const r=q('v7307Radar');const signature=JSON.stringify(radar.map(x=>[x.e.id,x.e.title,x.ids.length]));if(r.dataset.sig!==signature){r.dataset.sig=signature;r.replaceChildren();if(!radar.length){const p=document.createElement('small');p.textContent='No shared weekend plans yet.';r.append(p);}radar.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='v7307-event';b.textContent=x.e.title||'Event';const t=document.createElement('span');t.textContent=x.ids.length+' friend'+(x.ids.length===1?'':'s')+' going';b.append(t);b.onclick=()=>openEventModal(x.e.id);r.append(b);});}const activity=buildRecentFriendActivity(4)||[];q('v7307Live').hidden=!activity.length;const a=q('v7307Activity'),sig=JSON.stringify(activity);if(a.dataset.sig!==sig){a.dataset.sig=sig;a.replaceChildren();activity.forEach(x=>{const row=document.createElement('div');row.className='v7307-row';row.textContent=x.body||'Network update';const time=document.createElement('small');time.textContent=formatNotificationTime(x.created_at);row.append(time);a.append(row);});}}catch(e){}}function start(){sync();setInterval(sync,1500);window.addEventListener('focus',sync);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();
;
(function(){
 const root=document.getElementById('v77Pulse'); if(!root)return;
 const discovery=document.getElementById('discovery26'); if(discovery)discovery.querySelector('.d26hero')?.after(root);
 const items=root.querySelector('.v77-items'); let offset=0, signature='', paused=false;
 const observed=new Map(); let initialized=false;
 function rows(){const pool=typeof allEvents!=='undefined'&&Array.isArray(allEvents)?allEvents:[];const seen=new Set();const now=Date.now();const eligible=pool.filter(e=>{if(!e||!e.id||seen.has(String(e.id))||e.is_rescue_event||/cancelled|canceled/i.test(e.status||'')||/lajt_rescue_|mock event|sample event|test event/i.test([e.id,e.title].join(' '))||!Number.isFinite(Date.parse(e.start_time))||Date.parse(e.start_time)<now)return false;seen.add(String(e.id));return true;});
 const result=eligible.map((e,i)=>{const id=String(e.id);if(!observed.has(id))observed.set(id,initialized?now:null);const dates=[e.google_created_at,e.google_event_created_at,e.calendar_created_at,e.google_created,e.google_event_created,e.google_event?.created,e.calendar_event?.created,e.published_at,e.created_at,e.discovered_at];const t=dates.map(v=>Date.parse(v||'')).find(v=>Number.isFinite(v)&&v<=now);return {e,t:t??observed.get(id),observed:t==null&&observed.get(id)!=null,i};});if(eligible.length&&window.lajtLiveFeedSettled)initialized=true;return result.sort((a,b)=>(b.t??-1)-(a.t??-1)||a.i-b.i).slice(0,5);}

 function age(t){const m=Math.floor((Date.now()-t)/60000);return m<1?'JUST ADDED':m<60?'ADDED '+m+' MIN AGO':m<1440?'ADDED '+Math.floor(m/60)+' HR AGO':'ADDED '+Math.floor(m/1440)+' DAYS AGO';}
 function render(advance){const a=rows();const key=a.map(x=>x.e.id+':'+x.t).join('|');if(key!==signature){signature=key;offset=0;}else if(advance&&!paused&&a.length>2)offset=(offset+1)%a.length;items.replaceChildren();if(!a.length){const p=document.createElement('p');p.textContent='No live updates yet.';items.append(p);return;}for(let i=0;i<Math.min(2,a.length);i++){const {e,t}=a[(offset+i)%a.length];const b=document.createElement('button');b.type='button';b.className='v77-row';const im=document.createElement('img');im.alt='';im.src=getEventCardImage(e);im.onerror=()=>{im.onerror=null;im.src=eventPlaceholderImage(e);};const copy=document.createElement('span');const label=document.createElement('small');label.textContent=t==null?'UPCOMING EVENT':a[(offset+i)%a.length].observed?'NEW IN YOUR FEED':age(t);const title=document.createElement('strong');title.textContent=typeof lajtDisplayTitle==='function'?lajtDisplayTitle(e.title||'Event'):e.title||'Event';const meta=document.createElement('span');meta.textContent=new Date(e.start_time).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'America/Los_Angeles'})+' · '+(e.neighborhood||e.region||'Los Angeles');copy.append(label,title,meta);const arrow=document.createElement('span');arrow.textContent='›';arrow.setAttribute('aria-hidden','true');b.append(im,copy,arrow);b.addEventListener('click',()=>openEventModal(String(e.id)));items.append(b);}}
 const toggle=root.querySelector('.v77-toggle');toggle.addEventListener('click',()=>{paused=!paused;toggle.textContent=paused?'Play':'Pause';toggle.setAttribute('aria-pressed',String(paused));});root.addEventListener('focusin',()=>{root.dataset.focus='1'});root.addEventListener('focusout',()=>{delete root.dataset.focus});function refreshCalendar(){if(document.hidden||typeof _feedSubTab==='undefined'||_feedSubTab!=='feed'||document.getElementById('feedView')?.classList.contains('hidden')|| (typeof _shabbatActive!=='undefined'&&_shabbatActive)||window.lajtLiveFeedInFlight)return; if(typeof loadEvents==='function')Promise.resolve(loadEvents()).catch(()=>{});} setInterval(refreshCalendar,60000);window.addEventListener('focus',refreshCalendar);window.addEventListener('lajt:events-loaded',()=>render(false));window.addEventListener('lajt:events-rendered',()=>render(false));const host=document.getElementById('feedSection');if(host)new MutationObserver(()=>{if(host.classList.contains('active'))render(false);}).observe(host,{attributes:true,attributeFilter:['class']});render(false);setInterval(()=>{if(!document.hidden&&!root.dataset.focus&&!(matchMedia('(hover: hover)').matches&&root.matches(':hover')))render(!matchMedia('(prefers-reduced-motion: reduce)').matches);},5000);
})();