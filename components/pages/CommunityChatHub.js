'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { post } from '../../lib/api'
const panel={background:'linear-gradient(145deg,#10243a 0%,#0b1929 100%)',border:'1px solid #29445e',borderRadius:16,boxShadow:'0 12px 30px #02081735'}
const field={width:'100%',boxSizing:'border-box',border:'1px solid #35516b',borderRadius:12,padding:'11px 13px',background:'#0d2033',color:'#e5edf8',fontSize:13,outline:'none',transition:'border-color .18s,box-shadow .18s'}
const btn={border:'1px solid #355675',borderRadius:11,background:'linear-gradient(180deg,#183650,#122a40)',color:'#e4f2ff',padding:'9px 12px',fontSize:11,fontWeight:800,cursor:'pointer',boxShadow:'0 3px 10px #02081725',transition:'transform .16s,border-color .16s,background .16s'}
const rowStyle={display:'flex',width:'100%',alignItems:'center',gap:11,padding:'11px 9px',border:'1px solid transparent',borderRadius:13,marginBottom:4,background:'transparent',color:'#e5edf8',textAlign:'left',cursor:'pointer',transition:'background .16s,border-color .16s'}

export default function CommunityChatHub({onBack}) {
 const [tab,setTab]=useState('people'),[query,setQuery]=useState(''),[members,setMembers]=useState([]),[inbox,setInbox]=useState([])
 const [groups,setGroups]=useState([]),[discover,setDiscover]=useState([]),[invites,setInvites]=useState([])
 const [person,setPerson]=useState(null),[group,setGroup]=useState(null),[messages,setMessages]=useState([]),[groupMembers,setGroupMembers]=useState([])
 const [draft,setDraft]=useState(''),[loading,setLoading]=useState(false),[sending,setSending]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const [createOpen,setCreateOpen]=useState(false),[groupName,setGroupName]=useState(''),[description,setDescription]=useState(''),[visibility,setVisibility]=useState('private')
 const [inviteName,setInviteName]=useState(''),[showMembers,setShowMembers]=useState(false),[replyTo,setReplyTo]=useState(null)
 const [typingPeers,setTypingPeers]=useState([]),[recording,setRecording]=useState(false),[swipingMessageId,setSwipingMessageId]=useState(null),[swipeOffset,setSwipeOffset]=useState(0)
 const swipeRef=useRef(null),composerRef=useRef(null)
 const [notifications,setNotifications]=useState([]),[unreadCount,setUnreadCount]=useState(0),[notificationsOpen,setNotificationsOpen]=useState(false),[notificationOffset,setNotificationOffset]=useState(0),[notificationsHasMore,setNotificationsHasMore]=useState(false),[notificationLoadingMore,setNotificationLoadingMore]=useState(false)
 const [reportTarget,setReportTarget]=useState(null),[reportReason,setReportReason]=useState(''),[reporting,setReporting]=useState(false)
 const [activeCall,setActiveCall]=useState(null),[callPhase,setCallPhase]=useState('idle'),[callError,setCallError]=useState(''),[pushEnabled,setPushEnabled]=useState(false),[callMuted,setCallMuted]=useState(false),[callCameraEnabled,setCallCameraEnabled]=useState(false),[callStarting,setCallStarting]=useState(false)
 const [groupCall,setGroupCall]=useState(null),[groupCallPhase,setGroupCallPhase]=useState('idle'),[groupCallError,setGroupCallError]=useState(''),[groupMuted,setGroupMuted]=useState(false),[groupCameraEnabled,setGroupCameraEnabled]=useState(false),[groupCallStarting,setGroupCallStarting]=useState(false)
 const recorderRef=useRef(null),recordingStreamRef=useRef(null),recordedChunksRef=useRef([]),typingTimerRef=useRef(null),recordingTargetRef=useRef(null),notificationLoadingMoreRef=useRef(false)
 const livekitRoomRef=useRef(null),callSetupRef=useRef(''),localVideoRef=useRef(null),remoteVideoRef=useRef(null),groupRoomRef=useRef(null),groupRemoteMediaRef=useRef(null),ignoredGroupCallRef=useRef('')
 const ringtoneContextRef=useRef(null),ringtoneTimerRef=useRef(null)

 const refreshPeople=useCallback(async(q='')=>{
  const [d,i]=await Promise.all([post('/community/chat/directory',{query:q}),post('/community/inbox',{})])
  if(d?.ok!==false)setMembers(d.members||[])
  if(i?.ok!==false)setInbox(i.conversations||[])
 },[])
 const refreshGroups=useCallback(async()=>{
  const r=await post('/community/chat/groups',{})
  if(r?.ok===false)throw new Error(r.error||'Could not load groups.')
  setGroups(r.groups||[]);setDiscover(r.discover||[]);setInvites(r.invites||[])
 },[])
 const refreshNotifications=useCallback(async(offset=0,append=false)=>{
  const r=await post('/community/notifications/list',{limit:30,offset})
  if(r?.ok===false)throw new Error(r.error||'Could not load notifications.')
  const items=r.notifications||[]
  setNotifications(current=>{
   if(!append)return items
   const seen=new Set(current.map(item=>String(item.id)))
   const unique=[]
   for(const item of items){const id=String(item.id);if(seen.has(id))continue;seen.add(id);unique.push(item)}
   return [...current,...unique]
  })
  if(!append)setUnreadCount(Number(r.unread_count||0))
  setNotificationOffset(offset+items.length)
  setNotificationsHasMore(items.length===30)
 },[])
 const openPerson=useCallback(async(p)=>{
  setPerson(p);setGroup(null);setReplyTo(null);setTypingPeers([]);setError('');setLoading(true)
  try{const r=await post('/community/messages/list',{peer_username:p.username});if(r?.ok===false)throw new Error(r.error||'Could not load conversation.');setMessages(r.messages||[])}
  catch(e){setMessages([]);setError(e.message)}finally{setLoading(false)}
 },[])
 const openGroup=useCallback(async(g)=>{
  setGroup(g);setPerson(null);setReplyTo(null);setTypingPeers([]);setError('');setLoading(true)
  try{
   const [m,p]=await Promise.all([post('/community/chat/groups/messages',{group_id:g.id}),post('/community/chat/groups/members',{group_id:g.id})])
   if(m?.ok===false)throw new Error(m.error||'Could not load group messages.')
   if(p?.ok===false)throw new Error(p.error||'Could not load group members.')
   setMessages(m.messages||[]);setGroupMembers(p.members||[]);setGroup(p.group||g)
  }catch(e){setMessages([]);setError(e.message)}finally{setLoading(false)}
 },[])

 useEffect(()=>{let active=true;(async()=>{try{const b=await post('/community/chat/bootstrap',{});if(b?.ok===false)throw new Error(b.error||'Could not prepare community profile.');await Promise.all([refreshPeople(),refreshGroups(),refreshNotifications()])}catch(e){if(active)setError(e.message)}})();return()=>{active=false}},[refreshPeople,refreshGroups,refreshNotifications])
 useEffect(()=>{if(tab!=='people')return;const id=window.setTimeout(()=>refreshPeople(query).catch(()=>{}),250);return()=>window.clearTimeout(id)},[query,tab,refreshPeople])
 useEffect(()=>{const node=composerRef.current;if(node){node.style.height='auto';node.style.height=Math.min(node.scrollHeight,120)+'px'}},[draft])
 useEffect(()=>{const id=window.setInterval(()=>refreshNotifications().catch(()=>{}),20000);return()=>window.clearInterval(id)},[refreshNotifications])
 useEffect(()=>{if(!person&&!group)return;const id=window.setInterval(async()=>{try{
  const [m,t]=await Promise.all([
   person?post('/community/messages/list',{peer_username:person.username}):post('/community/chat/groups/messages',{group_id:group.id}),
   person?post('/community/chat/typing',{peer_username:person.username}):post('/community/chat/typing',{group_id:group.id})
  ])
  if(m?.ok!==false)setMessages(m.messages||[])
  if(t?.ok!==false)setTypingPeers(person?(t.typing?[person.display_name||person.username]:[]):(t.typing||[]))
 }catch{}},2200);return()=>window.clearInterval(id)},[person,group])
 useEffect(()=>()=>{if(typingTimerRef.current)window.clearTimeout(typingTimerRef.current);if(recorderRef.current&&recorderRef.current.state!=='inactive'){recorderRef.current.onstop=null;recorderRef.current.stop()}recordingStreamRef.current?.getTracks().forEach(track=>track.stop());recordingTargetRef.current=null;livekitRoomRef.current?.disconnect();groupRoomRef.current?.disconnect()},[])

 async function send(){
  const text=draft.trim()
  if(!text||sending||(!person&&!group))return
  const target=person?{type:'person',username:person.username}:{type:'group',id:group.id}
  setSending(true);setError('')
  if(typingTimerRef.current)window.clearTimeout(typingTimerRef.current)
  if(person)post('/community/chat/typing',{peer_username:person.username,is_typing:false}).catch(()=>{})
  if(group)post('/community/chat/typing',{group_id:group.id,is_typing:false}).catch(()=>{})
  setTypingPeers([])
  try{
   if(target.type==='person'){
    const sent=await post('/community/messages/send',{peer_username:target.username,text})
    if(sent?.ok===false)throw new Error(sent.error||'Message could not be sent.')
    const refreshed=await post('/community/messages/list',{peer_username:target.username})
    if(refreshed?.ok===false)throw new Error(refreshed.error||'Message sent, but the conversation could not refresh.')
    if(person?.username===target.username)setMessages(refreshed.messages||[])
   }else{
    const sent=await post('/community/chat/groups/send',{group_id:target.id,text,reply_to:replyTo?{id:replyTo.id,speaker:replyTo.speaker,text:replyTo.text}:null})
    if(sent?.ok===false)throw new Error(sent.error||'Message could not be sent.')
    const refreshed=await post('/community/chat/groups/messages',{group_id:target.id})
    if(refreshed?.ok===false)throw new Error(refreshed.error||'Message sent, but the group could not refresh.')
    if(group?.id===target.id)setMessages(refreshed.messages||[])
   }
   setDraft('');setReplyTo(null)
   refreshPeople().catch(()=>{})
  }catch(e){setError(e.message||'Message could not be sent.')}
  finally{setSending(false)}
 }
 async function createGroup(e){
  e.preventDefault();setLoading(true);setError('')
  try{const r=await post('/community/chat/groups/create',{name:groupName,description,visibility});if(r?.ok===false)throw new Error(r.error||'Could not create group.');setCreateOpen(false);await refreshGroups();await openGroup({id:r.group_id,name:groupName,description,visibility,role:'owner',member_count:1});setGroupName('');setDescription('')}
  catch(e){setError(e.message)}finally{setLoading(false)}
 }
 async function join(g){try{const r=await post('/community/chat/groups/join',{group_id:g.id});if(r?.ok===false)throw new Error(r.error||'Could not join group.');await refreshGroups();await openGroup({...g,is_member:true,role:'member'})}catch(e){setError(e.message)}}
 async function inviteResponse(invite,decision){try{const r=await post('/community/chat/groups/invite/respond',{invite_id:invite.id,decision});if(r?.ok===false)throw new Error(r.error||'Could not update invitation.');await refreshGroups();if(decision==='accept')await openGroup({id:invite.group_id,name:invite.group_name,role:'member'})}catch(e){setError(e.message)}}
 async function invite(){if(!group||!inviteName.trim())return;const r=await post('/community/chat/groups/invite',{group_id:group.id,username:inviteName.trim()});if(r?.ok===false)setError(r.error||'Invitation failed.');else{setNotice('Invitation sent.');setInviteName('')}}
 async function uploadAttachment(event){
  const file=event.target.files&&event.target.files[0];event.target.value='';if(!file)return
  const allowed=['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime','application/pdf','text/plain','text/csv','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.openxmlformats-officedocument.presentationml.presentation']
  if(!allowed.includes(file.type)){setError('Choose a supported photo, video, PDF, text, CSV or Office document.');return}
  if(file.size>14*1024*1024){setError('Attachments must be smaller than 14 MB.');return}
  if(!person&&!group){setError('Open a private chat or group before attaching a file.');return}
  const target=person?{type:'person',username:person.username}:{type:'group',id:group.id}
  setLoading(true);setError('')
  try{
   const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||'').split(',')[1]||'');reader.onerror=()=>reject(new Error('Could not read this file.'));reader.readAsDataURL(file)})
   const uploaded=await post('/community/media/upload',{file_b64:encoded,mime_type:file.type,file_name:file.name})
   if(uploaded?.ok===false)throw new Error(uploaded.error||'Upload failed.')
   const payload={text:draft.trim()||(uploaded.media_type==='file'?'Shared a file: '+uploaded.file_name:'Shared a '+uploaded.media_type),media_path:uploaded.media_path,media_type:uploaded.media_type,mime_type:uploaded.mime_type,file_name:uploaded.file_name}
   const sent=target.type==='person'?await post('/community/messages/send',{peer_username:target.username,...payload}):await post('/community/chat/groups/send',{group_id:target.id,...payload})
   if(sent?.ok===false)throw new Error(sent.error||'Attachment could not be sent.')
   setDraft('')
   if(target.type==='group'&&group?.id===target.id){const refreshed=await post('/community/chat/groups/messages',{group_id:target.id});setMessages(refreshed.messages||[])}
   else if(target.type==='person'&&person?.username===target.username){const refreshed=await post('/community/messages/list',{peer_username:target.username});setMessages(refreshed.messages||[])}
  }catch(e){setError(e.message||'Attachment upload failed.')}finally{setLoading(false)}
 }
 async function sendVoiceBlob(blob){
  if(!blob||!blob.size)return
  if(blob.size>14*1024*1024){setError('Voice notes must be smaller than 14 MB.');return}
  const mime=(blob.type||'audio/webm').split(';')[0].toLowerCase()
  setLoading(true);setError('')
  try{
   const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||'').split(',')[1]||'');reader.onerror=()=>reject(new Error('Could not read the voice note.'));reader.readAsDataURL(blob)})
   const uploaded=await post('/community/media/upload',{file_b64:encoded,mime_type:mime})
   if(uploaded?.ok===false)throw new Error(uploaded.error||'Voice note upload failed.')
   const payload={text:'',media_path:uploaded.media_path,media_type:'audio'}
   const target=recordingTargetRef.current
   if(!target)throw new Error('Choose a conversation before recording a voice note.')
   const sent=target.type==='person'?await post('/community/messages/send',{peer_username:target.username,...payload}):await post('/community/chat/groups/send',{group_id:target.id,...payload})
   if(sent?.ok===false)throw new Error(sent.error||'Voice note could not be sent.')
   const refreshed=target.type==='person'?await post('/community/messages/list',{peer_username:target.username}):await post('/community/chat/groups/messages',{group_id:target.id})
   if(refreshed?.ok!==false&&((target.type==='person'&&person?.username===target.username)||(target.type==='group'&&group?.id===target.id)))setMessages(refreshed.messages||[])
   recordingTargetRef.current=null
  }catch(e){setError(e.message||'Voice note could not be sent.')}finally{setLoading(false)}
 }
 async function startVoiceNote(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setError('Voice recording is not supported by this browser.');return}
  try{
   if(!person&&!group){setError('Open a private chat or group before recording.');return}
   recordingTargetRef.current=person?{type:'person',username:person.username}:{type:'group',id:group.id}
   const stream=await navigator.mediaDevices.getUserMedia({audio:true})
   recordingStreamRef.current=stream;recordedChunksRef.current=[]
   const candidates=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg']
   const mime=candidates.find(type=>window.MediaRecorder.isTypeSupported?.(type))
   const recorder=mime?new window.MediaRecorder(stream,{mimeType:mime}):new window.MediaRecorder(stream)
   recorderRef.current=recorder
   recorder.ondataavailable=event=>{if(event.data?.size)recordedChunksRef.current.push(event.data)}
   recorder.onerror=()=>setError('The voice recording stopped unexpectedly.')
   recorder.onstop=()=>{const blob=new Blob(recordedChunksRef.current,{type:recorder.mimeType||mime||'audio/webm'});recordedChunksRef.current=[];recordingStreamRef.current?.getTracks().forEach(track=>track.stop());recordingStreamRef.current=null;sendVoiceBlob(blob)}
   recorder.start();setRecording(true);setError('')
  }catch(e){recordingTargetRef.current=null;setError(e.name==='NotAllowedError'?'Allow microphone access to record a voice note.':'Could not start voice recording.');recordingStreamRef.current?.getTracks().forEach(track=>track.stop());recordingStreamRef.current=null}
 }
 function stopVoiceNote(){
  const recorder=recorderRef.current
  if(recorder&&recorder.state!=='inactive')recorder.stop()
  setRecording(false)
 }
 function handleSwipeStart(event,message){
  if(!group)return
  swipeRef.current={id:message.id,startX:event.clientX,startY:event.clientY,offset:0}
  setSwipingMessageId(message.id);setSwipeOffset(0)
 }
 function handleSwipeMove(event,message){
  const gesture=swipeRef.current
  if(!gesture||gesture.id!==message.id)return
  const dx=event.clientX-gesture.startX,dy=event.clientY-gesture.startY
  if(Math.abs(dy)>Math.abs(dx)*1.15&&Math.abs(dy)>8){swipeRef.current=null;setSwipingMessageId(null);setSwipeOffset(0);return}
  const offset=Math.max(0,Math.min(92,dx))
  gesture.offset=offset;setSwipeOffset(offset)
 }
 function handleSwipeEnd(message){
  const gesture=swipeRef.current
  if(!gesture||gesture.id!==message.id)return
  if(gesture.offset>=58)setReplyTo(message)
  swipeRef.current=null;setSwipeOffset(0);setSwipingMessageId(null)
 }
 function handleComposerChange(value){
  setDraft(value)
  const node=composerRef.current
  if(node){node.style.height='auto';node.style.height=Math.min(node.scrollHeight,120)+'px'}
  handleDraftChange(value)
 }
 function handleDraftChange(value){
  setDraft(value)
  if(!person&&!group)return
  if(typingTimerRef.current)window.clearTimeout(typingTimerRef.current)
  const target=person?{peer_username:person.username}:{group_id:group.id}
  post('/community/chat/typing',{...target,is_typing:true}).catch(()=>{})
  typingTimerRef.current=window.setTimeout(()=>post('/community/chat/typing',{...target,is_typing:false}).catch(()=>{}),1800)
 }
 async function askAI(){if(!group||!draft.trim()){setError('Write a question for the AI specialists first.');return}setLoading(true);setError('');try{const r=await post('/community/chat/groups/ai-reply',{group_id:group.id,question:draft.trim()});if(r?.ok===false)throw new Error(r.error||'AI specialists unavailable.');setMessages(v=>[...v,...(r.messages||[])]);setDraft('')}catch(e){setError(e.message)}finally{setLoading(false)}}
 async function manage(action,username=''){const r=await post('/community/chat/groups/manage',{group_id:group.id,action,username});if(r?.ok===false){setError(r.error||'Group update failed.');return}if(action==='leave'||action==='archive'){setGroup(null);setMessages([]);refreshGroups()}else{const m=await post('/community/chat/groups/members',{group_id:group.id});setGroupMembers(m.members||[])}}
 function report(type,username='',messageId=''){setReportTarget({type,username,messageId,groupId:group?.id||''});setReportReason('')}
 async function submitReport(event){event.preventDefault();if(!reportTarget||!reportReason.trim())return;setReporting(true);setError('');try{const r=await post('/community/chat/report',{report_type:reportTarget.type,username:reportTarget.username,group_id:reportTarget.groupId,message_id:reportTarget.messageId,reason:reportReason.trim()});if(r?.ok===false)throw new Error(r.error||'Report failed.');setReportTarget(null);setReportReason('');setNotice('Report sent privately to DGS moderators.')}catch(e){setError(e.message||'Report failed.')}finally{setReporting(false)}}
 async function markAllNotificationsRead(){if(!unreadCount)return;try{const r=await post('/community/notifications/read',{});if(r?.ok===false)throw new Error(r.error||'Could not mark notifications as read.');setNotifications(current=>current.map(item=>({...item,read_ts:item.read_ts||Math.floor(Date.now()/1000)})));setUnreadCount(0)}catch(e){setError(e.message||'Could not mark notifications as read.')}}
 async function loadOlderNotifications(){if(notificationLoadingMoreRef.current||!notificationsHasMore)return;notificationLoadingMoreRef.current=true;setNotificationLoadingMore(true);try{await refreshNotifications(notificationOffset,true)}catch(e){setError(e.message||'Could not load older notifications.')}finally{notificationLoadingMoreRef.current=false;setNotificationLoadingMore(false)}}
 async function openNotification(item){try{if(!item.read_ts){const r=await post('/community/notifications/read',{ids:[item.id]});if(r?.ok===false)throw new Error(r.error||'Could not mark notification as read.');setNotifications(current=>current.map(n=>n.id===item.id?{...n,read_ts:Math.floor(Date.now()/1000)}:n));setUnreadCount(v=>Math.max(0,v-1))}setNotificationsOpen(false);if(item.actor?.username){setTab('people');openPerson({username:item.actor.username,display_name:item.actor.display_name,avatar_url:item.actor.avatar_url})}}catch(e){setError(e.message||'Could not open notification.')}}
 useEffect(()=>{if(!notificationsOpen&&!reportTarget&&!createOpen)return;const onKeyDown=event=>{if(event.key!=='Escape')return;if(reportTarget)setReportTarget(null);else if(createOpen)setCreateOpen(false);else setNotificationsOpen(false)};window.addEventListener('keydown',onKeyDown);return()=>window.removeEventListener('keydown',onKeyDown)},[notificationsOpen,reportTarget,createOpen])
 async function block(p){if(!window.confirm('Block @'+p.username+'? Neither of you will be able to message the other.'))return;const r=await post('/community/chat/block',{username:p.username});if(r?.ok===false)setError(r.error||'Could not block member.');else{setNotice('Member blocked.');setPerson(null);setMessages([]);refreshPeople()}}

 function unlockCallAudio(){
  try{
   const AudioContextClass=window.AudioContext||window.webkitAudioContext
   if(!AudioContextClass)return
   if(!ringtoneContextRef.current)ringtoneContextRef.current=new AudioContextClass()
   if(ringtoneContextRef.current.state==='suspended')ringtoneContextRef.current.resume().catch(()=>{})
  }catch{}
 }
 function playRingtonePulse(){
  const context=ringtoneContextRef.current
  if(!context||context.state!=='running')return
  const start=context.currentTime
  ;[[0,880],[0.32,660]].forEach(([offset,frequency])=>{
   const oscillator=context.createOscillator(),gain=context.createGain()
   oscillator.type='sine';oscillator.frequency.value=frequency
   gain.gain.setValueAtTime(0.0001,start+offset)
   gain.gain.exponentialRampToValueAtTime(0.12,start+offset+0.025)
   gain.gain.exponentialRampToValueAtTime(0.0001,start+offset+0.22)
   oscillator.connect(gain);gain.connect(context.destination)
   oscillator.start(start+offset);oscillator.stop(start+offset+0.24)
  })
 }
 function stopRingtone(){
  if(ringtoneTimerRef.current){window.clearInterval(ringtoneTimerRef.current);ringtoneTimerRef.current=null}
 }
 useEffect(()=>{
  const incoming=callPhase==='incoming'||groupCallPhase==='incoming'
  if(!incoming){stopRingtone();return}
  playRingtonePulse()
  if(!ringtoneTimerRef.current)ringtoneTimerRef.current=window.setInterval(playRingtonePulse,1800)
  return stopRingtone
 },[callPhase,groupCallPhase])
 useEffect(()=>()=>{stopRingtone();ringtoneContextRef.current?.close?.().catch?.(()=>{})},[])
 async function cleanupCall(){livekitRoomRef.current?.disconnect();livekitRoomRef.current=null;setActiveCall(null);setCallPhase('idle');setCallError('');setCallMuted(false);setCallCameraEnabled(false);callSetupRef.current=''}
 async function connectGroupRoom(call,targetGroup){
  if(!call?.call_id||groupRoomRef.current)return
  setGroupCallError('');setGroupCallPhase('connecting')
  try{
   const access=await post('/community/group-calls/join',{group_id:targetGroup.id,call_id:call.call_id})
   if(access?.ok===false)throw new Error(access.error||'Could not join the group call.')
   const {Room,RoomEvent}=await import('livekit-client')
   const room=new Room({adaptiveStream:true,dynacast:true})
   groupRoomRef.current=room
   room.on(RoomEvent.TrackSubscribed,track=>{const element=track.attach();element.autoplay=true;element.playsInline=true;element.style.maxWidth='100%';element.style.maxHeight='230px';element.style.borderRadius='12px';element.style.margin='4px';groupRemoteMediaRef.current?.appendChild(element)})
   room.on(RoomEvent.TrackUnsubscribed,track=>track.detach().forEach(element=>element.remove()))
   await room.connect(access.url,access.token)
   await room.localParticipant.setMicrophoneEnabled(true)
   if(call.call_type==='video'){await room.localParticipant.setCameraEnabled(true);setGroupCameraEnabled(true)}
   setGroupMuted(false);setGroupCall({...call,group:targetGroup});setGroupCallPhase('connected')
  }catch(e){groupRoomRef.current?.disconnect();groupRoomRef.current=null;setGroupCallError(e.message||'Could not connect to the group call.');setGroupCallPhase('incoming')}
 }
 async function startGroupCall(callType){
  if(!group||groupCallStarting||groupCallPhase!=='idle')return
  setGroupCallStarting(true);setGroupCallError('');setNotice(`Starting group ${callType} call…`)
  try{
   const result=await post('/community/group-calls/start',{group_id:group.id,call_type:callType})
   if(result?.ok===false)throw new Error(result.error||'Could not start the group call.')
   setGroupCall({...result.call,group});setNotice(`Group ${callType} call started. Connecting…`);await connectGroupRoom(result.call,group)
  }catch(e){setGroupCallError(e.message||'Could not start the group call.');setError(e.message||'Could not start the group call.');setNotice('')}
  finally{setGroupCallStarting(false)}
 }
 async function joinGroupCall(){const target=groupCall?.group||group;if(groupCall&&target)await connectGroupRoom(groupCall,target)}
 async function leaveGroupCall(){
  const room=groupRoomRef.current;groupRoomRef.current=null
  try{room?.disconnect()}catch{}
  const target=groupCall?.group||group
  if(groupCall?.call_id&&target?.id)await post('/community/group-calls/end',{group_id:target.id,call_id:groupCall.call_id}).catch(()=>{})
  setGroupCall(null);setGroupCallPhase('idle');setGroupCallError('');setGroupMuted(false);setGroupCameraEnabled(false)
 }
 async function ignoreGroupCall(){ignoredGroupCallRef.current=groupCall?.call_id||'';setGroupCall(null);setGroupCallPhase('idle');setGroupCallError('')}
 async function toggleGroupMic(){const room=groupRoomRef.current;if(!room)return;const next=!groupMuted;await room.localParticipant.setMicrophoneEnabled(!next);setGroupMuted(next)}
 async function toggleGroupCamera(){const room=groupRoomRef.current;if(!room)return;const next=!groupCameraEnabled;await room.localParticipant.setCameraEnabled(next);setGroupCameraEnabled(next)}
 // One-to-one calls use LiveKit media rooms; signalling secrets stay on the backend.
 async function connectCall(call,isCaller){
  if(!call?.id||callSetupRef.current===call.id)return
  callSetupRef.current=call.id;setCallError('');setCallPhase('connecting')
  try{
   const meta=await post('/community/calls/token',{call_id:call.id})
   if(meta?.ok===false)throw new Error(meta.error||'Could not prepare the call.')
   const {Room,RoomEvent}=await import('livekit-client')
   const room=new Room({adaptiveStream:true,dynacast:true})
   livekitRoomRef.current=room
   room.on(RoomEvent.TrackSubscribed,track=>{const element=track.attach();element.autoplay=true;element.playsInline=true;element.style.maxWidth='100%';element.style.maxHeight='220px';element.style.borderRadius='10px';remoteVideoRef.current?.appendChild(element)})
   room.on(RoomEvent.TrackUnsubscribed,track=>track.detach().forEach(element=>element.remove()))
   await room.connect(meta.url,meta.token)
   await room.localParticipant.setMicrophoneEnabled(true);setCallMuted(false)
   if(call.call_type==='video'){
    await room.localParticipant.setCameraEnabled(true);setCallCameraEnabled(true)
    for(const publication of room.localParticipant.videoTrackPublications.values()){if(publication.track){const element=publication.track.attach();element.muted=true;element.autoplay=true;element.playsInline=true;element.style.maxWidth='100%';element.style.maxHeight='220px';element.style.borderRadius='10px';localVideoRef.current?.appendChild(element)}}
   }
   setCallPhase('connected')
  }catch(e){livekitRoomRef.current?.disconnect();livekitRoomRef.current=null;setCallError(e.message||'Could not connect the call.');setCallPhase('outgoing');callSetupRef.current=''}
 }
 async function startCall(callType){
  if(!person||callStarting||callPhase!=='idle')return
  if(!navigator.mediaDevices?.getUserMedia){const message='Voice and video calls are not supported by this browser.';setCallError(message);setError(message);return}
  setCallStarting(true);setCallError('');setError('');setNotice(`Starting ${callType} call with ${person.display_name||person.username}…`);setCallPhase('outgoing')
  try{
   const result=await post('/community/calls/start',{peer_username:person.username,call_type:callType})
   if(result?.ok===false)throw new Error(result.error||'Could not start the call.')
   setActiveCall(result.call);setCallPhase('outgoing');setNotice(result.call?.peer_is_online?`${callType==='video'?'Video':'Voice'} call ringing…`:`Calling ${person.display_name||person.username}…`)
  }catch(e){setCallPhase('idle');setCallError(e.message||'Could not start the call.');setError(e.message||'Could not start the call.');setNotice('')}
  finally{setCallStarting(false)}
 }
 async function answerCall(){if(!activeCall)return;try{const result=await post('/community/calls/respond',{call_id:activeCall.id,decision:'accept'});if(result?.ok===false)throw new Error(result.error||'Could not accept this call.');const accepted={...activeCall,status:'accepted',is_caller:false};setActiveCall(accepted);await connectCall(accepted,false)}catch(e){setCallError(e.message||'Could not accept this call.')}}
 async function toggleCallMic(){const room=livekitRoomRef.current;if(!room)return;const next=!callMuted;await room.localParticipant.setMicrophoneEnabled(!next);setCallMuted(next)}
 async function toggleCallCamera(){const room=livekitRoomRef.current;if(!room)return;const next=!callCameraEnabled;await room.localParticipant.setCameraEnabled(next);setCallCameraEnabled(next)}
 async function declineCall(){if(activeCall)await post('/community/calls/respond',{call_id:activeCall.id,decision:'decline'});await cleanupCall()}
 async function hangupCall(){if(activeCall)await post('/community/calls/end',{call_id:activeCall.id});await cleanupCall()}
 async function enablePush(){
  try{
   if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))throw new Error('This browser does not support background notifications.')
   const permission=await Notification.requestPermission();if(permission!=='granted')throw new Error('Allow notifications in your browser settings to receive calls in the background.')
   const registration=await navigator.serviceWorker.register('/sw.js')
   const config=await post('/community/push/config',{});if(!config.public_key)throw new Error('Background notifications are not configured on the DGS server yet.')
   const encodedKey=config.public_key.replace(/-/g,'+').replace(/_/g,'/');const key=Uint8Array.from(atob(encodedKey+'='.repeat((4-encodedKey.length%4)%4)),c=>c.charCodeAt(0))
   const subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
   const saved=await post('/community/push/subscribe',{subscription:subscription.toJSON()});if(saved?.ok===false)throw new Error(saved.error||'Could not enable notifications.')
   setPushEnabled(true);setNotice('Background message and call alerts are enabled on this device.')
  }catch(e){setCallError(e.message||'Could not enable notifications.')}
 }
 useEffect(()=>{if(!activeCall||activeCall.status!=='accepted'||callPhase!=='outgoing'||!activeCall.is_caller)return;connectCall(activeCall,true)},[activeCall?.id,activeCall?.status,callPhase])
 useEffect(()=>{const id=window.setInterval(async()=>{try{const result=await post('/community/calls/current',{});const call=result.call;if(!call){if(activeCall&&['ended','declined','missed','cancelled'].includes(activeCall.status))cleanupCall();return}if(call.status==='ringing'&&!call.is_caller&&!activeCall){setActiveCall(call);setCallPhase('incoming')}else if(activeCall?.id===call.id&&call.status!==activeCall.status){setActiveCall(call);if(call.status==='accepted'&&call.is_caller)setCallPhase('outgoing');if(['ended','declined','missed','cancelled'].includes(call.status)){setCallError(call.status==='missed'?'Missed call.':call.status==='declined'?'Call declined.':'Call ended.');cleanupCall()}}}catch{}},1800);return()=>window.clearInterval(id)},[activeCall?.id,activeCall?.status])
 useEffect(()=>{const id=window.setInterval(async()=>{try{const result=await post('/community/group-calls/incoming',{});const calls=result.calls||[];const incoming=calls.find(item=>item.call_id!==ignoredGroupCallRef.current);if(incoming&&!groupCall){setGroupCall(incoming);setGroupCallPhase('incoming')}else if(groupCall&&!calls.some(item=>item.call_id===groupCall.call_id)){groupRoomRef.current?.disconnect();groupRoomRef.current=null;setGroupCall(null);setGroupCallPhase('idle')}}catch{}},2200);return()=>window.clearInterval(id)},[groupCall?.call_id,groupCall?.status])
 const title=group?.name||person?.display_name||'Choose a conversation'
 return <main onPointerDownCapture={unlockCallAudio} style={{height:'calc(100dvh - 66px - env(safe-area-inset-bottom))',minHeight:0,display:'flex',flexDirection:'column',background:'radial-gradient(ellipse at 12% 0%,#12334a 0%,#0a1726 42%,#07111e 100%)',color:'#e5edf8',overflow:'hidden',fontFamily:'Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif',letterSpacing:'.01em'}}>
  <header style={{padding:'14px 16px',display:'flex',alignItems:'center',gap:12,borderBottom:'1px solid #29445e',background:'linear-gradient(110deg,#10283b 0%,#0b1929 68%,#0d2033 100%)',boxShadow:'0 8px 24px #02081735',position:'relative',zIndex:2}}>
   <button onClick={onBack} style={{...btn,background:'#10263a',borderColor:'#29445e'}}>← Back</button><div style={{flex:1,minWidth:0}}><div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><b style={{fontSize:17,fontWeight:900,letterSpacing:'-.035em',background:'linear-gradient(90deg,#f0f9ff,#8bd8d1)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent'}}>DGS Community</b><span style={{fontSize:9,fontWeight:850,color:'#a7f3d0',background:'#0e403b',border:'1px solid #1b665e',borderRadius:99,padding:'4px 8px',letterSpacing:'.08em'}}>COMMUNITY</span></div><div style={{fontSize:10,color:'#9bb3ca',marginTop:3}}>Connect · Share · Collaborate</div></div>
   <div style={{position:'relative'}}><button type="button" onClick={enablePush} title={pushEnabled?"Background alerts enabled":"Enable background message and call alerts"} aria-label="Enable background notifications" style={{...btn,fontSize:11}}>🔔</button><button type="button" onClick={()=>setNotificationsOpen(v=>!v)} aria-label="Notifications" aria-haspopup="dialog" aria-expanded={notificationsOpen} style={{...btn,position:'relative',fontSize:15}}>♢{unreadCount>0&&<span style={{position:'absolute',top:-6,right:-6,minWidth:17,height:17,borderRadius:20,background:'#dc2626',color:'#fff',fontSize:9,display:'grid',placeItems:'center',padding:'0 3px'}}>{unreadCount>99?'99+':unreadCount}</span>}</button>
    {notificationsOpen&&<div role="dialog" aria-label="Notifications" style={{position:'absolute',zIndex:30,top:42,right:0,width:'min(340px,88vw)',maxHeight:'min(65vh,480px)',overflowY:'auto',background:'#0d1b2b',border:'1px solid #36506e',borderRadius:12,boxShadow:'0 14px 35px #0008',padding:10}}>
     <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:8}}><b style={{fontSize:12}}>Notifications</b><button onClick={markAllNotificationsRead} disabled={!unreadCount} style={tiny}>Mark all read</button></div>
     {!notifications.length&&<div style={{fontSize:11,color:'#8298b1',padding:12,textAlign:'center'}}>You're all caught up.</div>}
     {notifications.map(item=><button key={item.id} onClick={()=>openNotification(item)} style={{display:'block',width:'100%',textAlign:'left',padding:9,marginBottom:5,border:0,borderRadius:8,background:item.read_ts?'#10243a':'#163b50',color:'#e5edf8',cursor:'pointer'}}><div style={{fontSize:11,fontWeight:item.read_ts?500:800}}>{item.actor?.display_name||'DGS Community'} · {item.message||item.kind}</div><small style={{display:'block',fontSize:9,color:'#8da4be',marginTop:4}}>{item.created_ts?new Date(item.created_ts*1000).toLocaleString():''}</small></button>)}
     {notificationsHasMore&&<button onClick={loadOlderNotifications} disabled={notificationLoadingMore} style={{...btn,width:'100%',marginTop:4}}>{notificationLoadingMore?'Loading…':'Load older notifications'}</button>}
    </div>}</div>
  </header>
  <div style={{display:'flex',gap:8,padding:'11px 14px',borderBottom:'1px solid #29445e',background:'#0b1929aa'}}>
   <button onClick={()=>setTab('people')} style={{...btn,flex:1,padding:'11px 12px',borderRadius:12,background:tab==='people'?'linear-gradient(135deg,#0f766e,#155e75)':'#10243a',borderColor:tab==='people'?'#2dd4bf':'#29445e',boxShadow:tab==='people'?'0 5px 18px #0f766e35':'none'}}>◎ People & messages</button>
   <button onClick={()=>setTab('groups')} style={{...btn,flex:1,padding:'11px 12px',borderRadius:12,background:tab==='groups'?'linear-gradient(135deg,#0f766e,#155e75)':'#10243a',borderColor:tab==='groups'?'#2dd4bf':'#29445e',boxShadow:tab==='groups'?'0 5px 18px #0f766e35':'none'}}>▦ Groups{invites.length?' · '+invites.length:''}</button>
  </div>
  {(error||notice)&&<div role="status" style={{padding:8,background:error?'#421f2a':'#12382f',color:error?'#fecaca':'#a7f3d0',fontSize:11}}>{error||notice}<button onClick={()=>{setError('');setNotice('')}} style={{float:'right',border:0,background:'transparent',color:'inherit'}}>×</button></div>}
  <div className={"dgs-community-layout"+(person?" has-private-chat":"")} style={{flex:1,minHeight:0,display:'grid',gridTemplateColumns:'minmax(220px,310px) minmax(0,1fr)'}}>
   <aside style={{minHeight:0,overflowY:'auto',borderRight:'1px solid #29445e',background:'linear-gradient(180deg,#0c1c2d,#091725)',padding:14}}>
    {tab==='people'?<>
     <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find DGS members…" style={field}/>
     <Section>RECENT CHATS</Section>{inbox.map((p,i)=><Person key={'inbox-'+(p.username||i)} p={p} active={person?.username===p.username} onClick={()=>openPerson({username:p.username,display_name:p.display_name||p.username,avatar_url:p.avatar_url})}/>)}
     <Section>DGS MEMBERS</Section>{members.map(p=><Person key={p.username} p={p} active={person?.username===p.username} onClick={()=>openPerson(p)}/>)}
     {!members.length&&<p style={{color:'#8298b1',fontSize:11}}>No matching public members found.</p>}
    </>:<>
     <button onClick={()=>setCreateOpen(true)} style={{...btn,width:'100%',background:'#145c58'}}>＋ Create a group</button>
     {invites.length>0&&<><Section>INVITATIONS</Section>{invites.map(inv=><div key={inv.id} style={{...panel,padding:10,marginBottom:8}}><b style={{fontSize:12}}>{inv.group_name}</b><p style={{fontSize:10,color:'#8298b1'}}>Invited by {inv.invited_by}</p><button onClick={()=>inviteResponse(inv,'accept')} style={btn}>Accept</button> <button onClick={()=>inviteResponse(inv,'decline')} style={btn}>Decline</button></div>)}</>}
     <Section>MY GROUPS</Section>{groups.map(g=><button key={g.id} onClick={()=>openGroup(g)} style={{...rowStyle,background:group?.id===g.id?'#153b50':'transparent'}}><Avatar name={g.name}/><span style={{flex:1,textAlign:'left'}}><b>{g.name}</b><small style={{display:'block',color:'#8298b1'}}>{g.member_count} members · {g.visibility}</small></span></button>)}
     {!groups.length&&<p style={{fontSize:11,color:'#8298b1'}}>You have not joined any groups yet.</p>}
     <Section>DISCOVER PUBLIC GROUPS</Section>{discover.map(g=><div key={g.id} style={{...panel,padding:10,marginBottom:8}}><b style={{fontSize:12}}>{g.name}</b><p style={{fontSize:10,color:'#8298b1'}}>{g.description||'Open DGS community group'} · {g.member_count} members</p><button onClick={()=>join(g)} style={btn}>Join group</button></div>)}
    </>}
   </aside>
   <section style={{minWidth:0,minHeight:0,display:'flex',flexDirection:'column',background:'linear-gradient(145deg,#091827,#071321)'}}>
    {(person||group)?<>
     <div style={{padding:10,borderBottom:'1px solid #26394e',display:'flex',alignItems:'center',gap:8}}>{person&&<button type="button" onClick={()=>{setPerson(null);setMessages([]);setDraft('')}} style={btn} aria-label="Back to chats">← Chats</button>}<Avatar name={title}/><div style={{flex:1,minWidth:0}}><b style={{fontSize:13}}>{title}</b><div style={{fontSize:10,color:'#8ba4bd'}}>{group?(group.member_count||groupMembers.length)+' members · '+group.visibility+' group':'@'+person.username}</div></div>
      {person&&<><button type="button" onClick={()=>startCall('voice')} disabled={callStarting||callPhase!=='idle'} aria-label="Start voice call" aria-busy={callStarting} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7,minHeight:38,padding:'8px 13px',border:'1px solid #2dd4bf88',borderRadius:12,background:'linear-gradient(135deg,#0f766e,#115e59 58%,#134e4a)',color:'#ecfdf5',fontSize:11,fontWeight:850,letterSpacing:'.01em',cursor:callStarting?'wait':'pointer',boxShadow:'0 5px 16px #0f766e35',opacity:callStarting?0.65:1,transition:'transform .16s,filter .16s'}}><span aria-hidden="true" style={{fontSize:15}}>☎</span>{callStarting?'Starting…':'Voice call'}</button><button type="button" onClick={()=>startCall('video')} disabled={callStarting||callPhase!=='idle'} aria-label="Start video call" aria-busy={callStarting} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7,minHeight:38,padding:'8px 13px',border:'1px solid #60a5fa88',borderRadius:12,background:'linear-gradient(135deg,#2563eb,#1d4ed8 58%,#1e40af)',color:'#eff6ff',fontSize:11,fontWeight:850,letterSpacing:'.01em',cursor:callStarting?'wait':'pointer',boxShadow:'0 5px 16px #2563eb35',opacity:callStarting?0.65:1,transition:'transform .16s,filter .16s'}}><span aria-hidden="true" style={{fontSize:15}}>▣</span>Video call</button><button onClick={()=>report('member',person.username)} style={btn}>Report</button><button onClick={()=>block(person)} style={btn}>Block</button></>}
      {group&&<><button type="button" onClick={()=>startGroupCall('voice')} disabled={groupCallStarting||groupCallPhase!=='idle'} aria-busy={groupCallStarting} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7,minHeight:38,padding:'8px 13px',border:'1px solid #2dd4bf88',borderRadius:12,background:'linear-gradient(135deg,#0f766e,#115e59 58%,#134e4a)',color:'#ecfdf5',fontSize:11,fontWeight:850,cursor:groupCallStarting?'wait':'pointer',boxShadow:'0 5px 16px #0f766e35',opacity:groupCallStarting?0.65:1}}><span aria-hidden="true" style={{fontSize:15}}>☎</span>{groupCallStarting?'Starting…':'Voice call'}</button><button type="button" onClick={()=>startGroupCall('video')} disabled={groupCallStarting||groupCallPhase!=='idle'} aria-busy={groupCallStarting} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',gap:7,minHeight:38,padding:'8px 13px',border:'1px solid #60a5fa88',borderRadius:12,background:'linear-gradient(135deg,#2563eb,#1d4ed8 58%,#1e40af)',color:'#eff6ff',fontSize:11,fontWeight:850,cursor:groupCallStarting?'wait':'pointer',boxShadow:'0 5px 16px #2563eb35',opacity:groupCallStarting?0.65:1}}><span aria-hidden="true" style={{fontSize:15}}>▣</span>Video call</button><button onClick={()=>setShowMembers(v=>!v)} style={btn}>Members</button><button onClick={()=>report('group')} style={btn}>Report</button></>}
     </div>
     {group&&showMembers&&<div style={{padding:9,borderBottom:'1px solid #26394e',maxHeight:170,overflowY:'auto'}}>
      <div style={{display:'flex',gap:5,marginBottom:8}}><input value={inviteName} onChange={e=>setInviteName(e.target.value)} placeholder="Invite by @username" style={{...field,flex:1}}/><button onClick={invite} style={btn}>Invite</button></div>
      {groupMembers.map(m=><div key={m.username} style={{display:'flex',alignItems:'center',gap:6,padding:4,fontSize:10}}><Avatar name={m.display_name}/><span style={{flex:1}}>{m.display_name} · {m.role}</span>{group.role==='owner'&&m.role==='member'&&<button onClick={()=>manage('promote',m.username)} style={btn}>Make mod</button>}{['owner','moderator'].includes(group.role)&&m.role==='member'&&<button onClick={()=>manage('remove',m.username)} style={btn}>Remove</button>}</div>)}
     </div>}
     <div style={{flex:1,minHeight:0,overflowY:'auto',padding:13,display:'flex',flexDirection:'column',gap:9}}>
      {loading&&!messages.length&&<small style={{color:'#8298b1'}}>Loading conversation…</small>}
      {messages.map(m=><div key={m.id} style={{alignSelf:m.is_mine?'flex-end':'flex-start',width:'fit-content',minWidth:0,maxWidth:'min(82%,560px)',transform:swipingMessageId===m.id?'translateX('+swipeOffset+'px)':'translateX(0)',transition:swipingMessageId===m.id?'none':'transform 180ms cubic-bezier(.2,.8,.2,1)',touchAction:'pan-y',boxSizing:'border-box',background:m.is_mine?'#1d4ed8':m.is_ai?'#183b45':'#14263a',border:'1px solid #29415f',borderRadius:13,padding:'9px 11px',overflowWrap:'anywhere'}}
       onPointerDown={event=>handleSwipeStart(event,m)} onPointerMove={event=>handleSwipeMove(event,m)} onPointerUp={()=>handleSwipeEnd(m)} onPointerCancel={()=>{swipeRef.current=null;setSwipeOffset(0);setSwipingMessageId(null)}}>
       <b style={{display:'block',fontSize:9,color:m.is_ai?'#7dd3fc':'#b8d0e7',marginBottom:4}}>{m.speaker||(m.is_mine?'You':person?.display_name||'Member')}</b>
       {m.reply_to&&<div style={{borderLeft:'3px solid #7dd3fc',borderRadius:'5px 8px 8px 5px',background:'#07182766',padding:'7px 9px',marginBottom:7,fontSize:10,overflowWrap:'anywhere'}}><b style={{display:'block',fontSize:9,color:'#bae6fd',marginBottom:3}}>{m.reply_to.speaker||'Message'}</b><span style={{whiteSpace:'pre-wrap'}}>{m.reply_to.text||'Attachment'}</span></div>}
       {m.text&&<div style={{fontSize:12,lineHeight:1.5,whiteSpace:'pre-wrap',overflowWrap:'anywhere',minWidth:0}}>{m.text}</div>}
       {m.media_url&&m.media_type==='audio'&&<audio src={m.media_url} controls preload="none" style={{display:'block',width:'min(100%,280px)',maxWidth:'100%',marginTop:7}}/>}
       {m.media_url&&m.media_type==='image'&&<img src={m.media_url} alt="Shared image" style={{display:'block',width:'auto',maxWidth:'100%',maxHeight:260,objectFit:'contain',borderRadius:8,marginTop:7}}/>}
       {m.media_url&&m.media_type==='video'&&<video src={m.media_url} controls playsInline style={{display:'block',width:'auto',maxWidth:'100%',maxHeight:260,borderRadius:8,marginTop:7}}/>}
       {m.media_url&&m.media_type==='file'&&<a href={m.media_url} target="_blank" rel="noreferrer" download={m.file_name||true} style={{display:'inline-flex',gap:7,alignItems:'center',marginTop:7,padding:'8px 10px',borderRadius:8,background:'#0b3147',color:'#bae6fd',fontSize:11,textDecoration:'none',overflowWrap:'anywhere',maxWidth:'100%',boxSizing:'border-box'}}>📎 {m.file_name||'Download attachment'}</a>}
       <div style={{display:'flex',justifyContent:'flex-end',marginTop:5}}><small style={{fontSize:8,color:'#9bb3ca'}}>{m.created_ts?new Date(m.created_ts*1000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''}</small></div>
      </div>)}
      {!messages.length&&!loading&&<div style={{margin:'auto',textAlign:'center',color:'#8298b1',fontSize:12}}>Start the conversation. Keep it respectful and helpful.</div>}
     </div>
     <div style={{padding:9,borderTop:'1px solid #26394e',background:'#0b1929'}}>
      {replyTo&&<div style={{display:'flex',alignItems:'stretch',gap:8,padding:'8px 10px',marginBottom:7,borderLeft:'3px solid #7dd3fc',borderRadius:8,background:'#10243a'}}><div style={{minWidth:0,flex:1,overflow:'hidden'}}><b style={{display:'block',fontSize:9,color:'#bae6fd',marginBottom:3}}>Replying to {replyTo.speaker||'member'}</b><div style={{fontSize:10,color:'#c5d6e8',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{replyTo.text||'Attachment'}</div></div><button type="button" onClick={()=>setReplyTo(null)} aria-label="Cancel reply" style={tiny}>×</button></div>}
      {typingPeers.length>0&&<div style={{fontSize:10,color:'#7dd3fc',padding:'2px 4px 6px'}}>{typingPeers.join(', ')} {typingPeers.length===1?'is typing…':'are typing…'}</div>}
      <div style={{display:'flex',gap:6,alignItems:'flex-end',flexWrap:'wrap'}}><button type="button" onClick={recording?stopVoiceNote:startVoiceNote} disabled={loading} style={{...btn,background:recording?'#7f1d1d':'#142b43',color:recording?'#fee2e2':'#dbeafe'}}>{recording?'■ Stop':'🎙 Voice'}</button><label style={{...btn,padding:'9px 10px',cursor:'pointer'}} title="Attach a photo, video or document">＋<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,application/pdf,text/plain,text/csv,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={uploadAttachment} disabled={loading} style={{display:'none'}}/></label><textarea ref={composerRef} rows={1} value={draft} onChange={e=>handleComposerChange(e.target.value)} onBlur={()=>{if(typingTimerRef.current)window.clearTimeout(typingTimerRef.current);if(person)post('/community/chat/typing',{peer_username:person.username,is_typing:false}).catch(()=>{});if(group)post('/community/chat/typing',{group_id:group.id,is_typing:false}).catch(()=>{})}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder={group?'Message this group…':'Write a private message…'} style={{...field,flex:'1 1 180px',minWidth:0,minHeight:40,maxHeight:120,resize:'none',overflowY:'auto',lineHeight:1.45}}/>{group&&<button onClick={askAI} disabled={loading||!draft.trim()} style={{...btn,background:'#174b62'}}>Ask AI</button>}<button type="button" onClick={send} disabled={sending||!draft.trim()||(!person&&!group)} aria-label="Send message" style={{...btn,background:'#0f766e',minWidth:76,opacity:sending?0.75:1}}>{sending?'Sending…':'Send ➤'}</button></div>
      {group&&group.role==='owner'&&<div style={{textAlign:'right',marginTop:6}}><button onClick={()=>manage('archive')} style={{...btn,color:'#fca5a5'}}>Archive group</button></div>}
      {group&&group.role!=='owner'&&<div style={{textAlign:'right',marginTop:6}}><button onClick={()=>manage('leave')} style={btn}>Leave group</button></div>}
     </div>
    </>:<div style={{flex:1,display:'grid',placeItems:'center',padding:24,textAlign:'center',color:'#8298b1'}}><div><div style={{fontSize:38}}>💬</div><b style={{display:'block',color:'#dbeafe',margin:8}}>Your DGS conversations</b><span style={{fontSize:12}}>Choose a member or group, or create a group.</span></div></div>}
   </section>
  </div>
  {callPhase!=='idle'&&activeCall&&<div role="dialog" aria-modal="true" aria-label="Voice and video call" style={{position:'fixed',inset:0,zIndex:120,background:'#020817ee',display:'grid',placeItems:'center',padding:16}}><section style={{width:'min(560px,100%)',background:'#0d1b2b',border:'1px solid #36506e',borderRadius:18,padding:18,boxShadow:'0 24px 70px #000b',textAlign:'center'}}><div style={{fontSize:12,color:'#8ba4bd',marginBottom:8}}>{activeCall.is_caller?(activeCall.call_type==='video'?'Video call':'Voice call'):(activeCall.call_type==='video'?'Incoming video call':'Incoming voice call')}</div><div style={{fontSize:20,fontWeight:850}}>{activeCall.peer?.display_name||person?.display_name||'DGS member'}</div><div style={{fontSize:11,color:'#9bb3ca',margin:'8px 0 16px'}}>{callPhase==='incoming'?'Incoming call…':callPhase==='outgoing'?(activeCall.is_caller&&activeCall.peer_is_online?'Ringing…':'Calling…'):callPhase==='connected'?'Connected':'Connecting…'}</div>{activeCall.call_type==='video'?<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:14}}><div ref={remoteVideoRef} style={{minHeight:130,background:'#020817',borderRadius:10,overflow:'hidden'}}/><div ref={localVideoRef} style={{minHeight:130,background:'#020817',borderRadius:10,overflow:'hidden'}}/></div>:<div ref={remoteVideoRef} style={{minHeight:1}}/>}{callError&&<div role="alert" style={{color:'#fecaca',fontSize:11,marginBottom:12}}>{callError}</div>}<div style={{display:'flex',justifyContent:'center',gap:10}}>{callPhase==='incoming'&&<><button type="button" onClick={answerCall} style={{...btn,background:'#15803d',padding:'11px 18px'}}>Accept</button><button type="button" onClick={declineCall} style={{...btn,background:'#b91c1c',padding:'11px 18px'}}>Decline</button></>}{callPhase==='connected'&&<><button type="button" onClick={toggleCallMic} style={btn}>{callMuted?'Unmute mic':'Mute mic'}</button>{activeCall.call_type==='video'&&<button type="button" onClick={toggleCallCamera} style={btn}>{callCameraEnabled?'Turn camera off':'Turn camera on'}</button>}</>}{callPhase!=='incoming'&&<button type="button" onClick={hangupCall} style={{...btn,background:'#b91c1c',padding:'11px 18px'}}>End call</button>}</div></section></div>}
  {groupCallPhase!=='idle'&&groupCall&&<div role="dialog" aria-modal="true" aria-label="Group voice and video call" style={{position:'fixed',inset:0,zIndex:125,background:'#020817ee',display:'grid',placeItems:'center',padding:16}}><section style={{width:'min(760px,100%)',maxHeight:'90dvh',overflowY:'auto',background:'#0d1b2b',border:'1px solid #36506e',borderRadius:18,padding:18,boxShadow:'0 24px 70px #000b',textAlign:'center'}}><div style={{fontSize:12,color:'#8ba4bd',marginBottom:8}}>DGS group {groupCall.call_type} call</div><div style={{fontSize:20,fontWeight:850}}>{groupCall.group?.name||group?.name||'Group call'}</div><div style={{fontSize:11,color:'#9bb3ca',margin:'8px 0 16px'}}>{groupCallPhase==='incoming'?'A member is calling the group':groupCallPhase==='connected'?'Connected — members can join':'Connecting to group call…'}</div><div ref={groupRemoteMediaRef} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:8,minHeight:groupCallPhase==='connected'?130:0,marginBottom:12}}/>{groupCallError&&<div role="alert" style={{color:'#fecaca',fontSize:11,marginBottom:12}}>{groupCallError}</div>}<div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>{groupCallPhase==='incoming'&&<><button type="button" onClick={joinGroupCall} style={{...btn,background:'#15803d',padding:'11px 18px'}}>Join call</button><button type="button" onClick={ignoreGroupCall} style={{...btn,background:'#b91c1c',padding:'11px 18px'}}>Not now</button></>}{groupCallPhase==='connected'&&<><button type="button" onClick={toggleGroupMic} style={btn}>{groupMuted?'Unmute mic':'Mute mic'}</button>{groupCall.call_type==='video'&&<button type="button" onClick={toggleGroupCamera} style={btn}>{groupCameraEnabled?'Turn camera off':'Turn camera on'}</button>}<button type="button" onClick={leaveGroupCall} style={{...btn,background:'#b91c1c'}}>Leave call</button></>}</div></section></div>}
  {createOpen&&<div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:80,background:'rgba(0,0,0,.72)',display:'grid',placeItems:'center',padding:16}}><form onSubmit={createGroup} style={{...panel,width:'min(100%,420px)',padding:18}}>
   <h2 style={{margin:'0 0 12px',fontSize:16}}>Create a DGS group</h2>
   <label style={label}>Group name<input required maxLength={80} value={groupName} onChange={e=>setGroupName(e.target.value)} style={{...field,marginTop:5}}/></label>
   <label style={{...label,marginTop:12}}>Description<input maxLength={300} value={description} onChange={e=>setDescription(e.target.value)} style={{...field,marginTop:5}}/></label>
   <label style={{...label,marginTop:12}}>Who can join?<select value={visibility} onChange={e=>setVisibility(e.target.value)} style={{...field,marginTop:5}}><option value="public">Public — discoverable by DGS members</option><option value="private">Private — invitation only</option></select></label>
   <div style={{display:'flex',gap:8,marginTop:16}}><button type="button" onClick={()=>setCreateOpen(false)} style={{...btn,flex:1}}>Cancel</button><button type="submit" disabled={loading} style={{...btn,flex:1,background:'#145c58'}}>Create group</button></div>
  </form></div>}
  {reportTarget&&<div role="dialog" aria-modal="true" aria-label="Report to moderators" style={{position:'fixed',inset:0,zIndex:60,background:'#020817cc',display:'grid',placeItems:'center',padding:16}}><form onSubmit={submitReport} style={{width:'min(440px,100%)',background:'#0d1b2b',border:'1px solid #36506e',borderRadius:14,padding:16,boxShadow:'0 20px 60px #0009'}}><b style={{fontSize:15}}>Report to DGS moderators</b><p style={{fontSize:11,color:'#9bb3ca',lineHeight:1.5}}>Reports are private. Explain what happened so moderators can review it.</p><textarea autoFocus required maxLength={500} aria-label="Reason for report" value={reportReason} onChange={e=>setReportReason(e.target.value)} rows={4} placeholder="Describe the concern…" style={{...field,resize:'vertical'}}/><div style={{display:'flex',gap:8,marginTop:12}}><button type="button" onClick={()=>setReportTarget(null)} style={{...btn,flex:1}}>Cancel</button><button type="submit" disabled={reporting||!reportReason.trim()} style={{...btn,flex:1,background:'#7f1d1d'}}>{reporting?'Sending…':'Send report'}</button></div></form></div>}
  <style>{'@media(max-width:680px){.dgs-community-layout{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(140px,34%) minmax(0,1fr)}.dgs-community-layout>aside{border-right:0!important;border-bottom:1px solid #29445e}.dgs-community-layout.has-private-chat{grid-template-rows:minmax(0,1fr)!important}.dgs-community-layout.has-private-chat>aside{display:none}.dgs-community-layout.has-private-chat>section{grid-row:1;min-height:0}}@media(max-width:680px){.dgs-community-layout section>div:first-child{flex-wrap:wrap}.dgs-community-layout section>div:first-child button{padding:7px 8px}.dgs-community-layout aside{padding:10px!important}.dgs-community-layout section>div:last-child{padding-left:10px!important;padding-right:10px!important}}@media(hover:hover){.dgs-community-layout aside button:hover{background:#15334a!important;border-color:#31536e!important}.dgs-community-layout button:hover{filter:brightness(1.12)}.dgs-community-layout button:active{transform:scale(.985)}}.dgs-community-layout input:focus,.dgs-community-layout textarea:focus{border-color:#2dd4bf!important;box-shadow:0 0 0 3px #2dd4bf20;outline:none}.dgs-community-layout ::-webkit-scrollbar{width:7px}.dgs-community-layout ::-webkit-scrollbar-thumb{background:#29445e;border-radius:10px}'}</style>
 </main>
}
function Avatar({name,src}){return <span style={{width:34,height:34,flex:'0 0 34px',borderRadius:50,display:'grid',placeItems:'center',overflow:'hidden',background:'#174b62',color:'#dbeafe',fontSize:12,fontWeight:900}}>{src?<img src={src} alt="" style={{width:'100%',height:'100%',objectFit:'cover'}}/>:String(name||'D').charAt(0).toUpperCase()}</span>}
function Person({p,active,onClick}){return <button onClick={onClick} style={{...rowStyle,background:active?'#153b50':'transparent'}}><Avatar name={p.display_name||p.username} src={p.avatar_url}/><span style={{minWidth:0,flex:1,textAlign:'left'}}><b style={{display:'block',fontSize:11}}>{p.display_name||p.username}</b><small style={{color:'#8298b1',fontSize:9}}>@{p.username}{p.is_online?' · online':''}</small></span>{p.unread>0&&<b style={{background:'#0f766e',borderRadius:99,padding:'3px 6px',fontSize:9}}>{p.unread}</b>}</button>}
function Section({children}){return <div style={{margin:'15px 0 7px',color:'#7f9bb5',fontSize:10,fontWeight:850}}>{children}</div>}
const label={display:'block',color:'#b8cbe0',fontSize:11,fontWeight:750}
const tiny={border:0,background:'transparent',color:'#bfdbfe',fontSize:9,cursor:'pointer'}
