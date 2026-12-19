import {useRef,useEffect} from 'react'
import {renderer} from './replay.mjs'
import {langs} from './strings.mjs'
import {icons} from './shared.mjs'
import {recap} from './recap.mjs'
const rows=`Friends|好友|友達|친구|دوست
Age group|年龄段|年齢層|연령대|عمر کا گروپ
Gender|性别|性別|성별|جنس
Hidden|隐藏|非公開|숨김|مخفی
Woman|女性|女性|여성|عورت
Man|男性|男性|남성|مرد
Nonbinary|非二元|ノンバイナリー|논바이너리|نان بائنری
Gift|礼物|ギフト|선물|تحفہ
Send a gift|送礼物|ギフトを贈る|선물 보내기|تحفہ بھیجیں
Write a little note|写一句祝福|メッセージを書く|짧은 편지 쓰기|مختصر پیغام لکھیں
Free gift · One every 10 seconds. No links or contact details. Notes stay out of AI recaps and videos.|免费礼物，每10秒一次。请勿发送链接或联系方式。文字不会用于AI总结或视频。|無料。10秒に1回まで。リンクや連絡先は禁止。メッセージはAI要約と動画に含まれません。|무료 선물은 10초에 한 번 가능합니다. 링크와 연락처 금지. 편지는 AI 요약과 영상에서 제외됩니다.|مفت تحفہ ہر دس سیکنڈ بعد۔ لنک یا رابطے کی تفصیل نہ دیں۔ تحریر خلاصے اور ویڈیو میں نہیں آئے گی۔
AI recap|AI 总结|AIまとめ|AI 요약|اے آئی خلاصہ
On-device estimate based on emoji. No external AI service.|仅在设备上根据表情估算，不使用外部AI。|端末内で絵文字から推定。外部AIは使いません。|기기에서 이모지로 추정합니다. 외부 AI를 사용하지 않습니다.|ایموجی سے اسی ڈیوائس پر اندازہ۔ کوئی بیرونی اے آئی سروس نہیں۔
Playful banter|欢乐玩笑|楽しい冗談|유쾌한 농담|ہنسی مذاق
Hearts and hugs|爱心与拥抱|ハートとハグ|하트와 포옹|پیار اور گلے ملنا
A celebration|一起庆祝|お祝い|축하|جشن
Food talk|美食时间|食べ物の話|음식 이야기|کھانے کی باتیں
Adventure time|旅行冒险|冒険の時間|모험 시간|سفر اور مہم
Music and rhythm|音乐节奏|音楽とリズム|음악과 리듬|موسیقی
Nature break|亲近自然|自然のひととき|자연 속 휴식|قدرت
A friendly hello|友好问候|ごあいさつ|반가운 인사|دوستانہ سلام
Mixed vibes|多种话题|いろいろな話|다양한 분위기|مختلف موضوعات
Emoji sent|表情数|絵文字数|이모지 수|ایموجی کی تعداد
Back-and-forths|交替次数|話者交替|교대 횟수|باری کی تبدیلی
Suggested replies|建议回复|返信候補|추천 답장|مجوزہ جواب
Save video|保存视频|動画保存|영상 저장|ویڈیو محفوظ کریں
Age and gender are optional, self-reported and visible to your partner in this room only.|年龄和性别为自愿填写，仅本次聊天对方可见。|年齢と性別は任意の自己申告で今の相手だけに表示します。|연령과 성별은 선택이며 이 방의 상대에게만 표시됩니다.|عمر اور جنس اختیاری ہیں اور صرف اس گفتگو میں دکھائی دیں گی۔
Replay includes the estimated theme and emoji only. No profile details.|回放仅含推测主题和表情，不含个人资料。|動画は推定テーマと絵文字だけ。プロフィールは含みません。|영상은 추정 주제와 이모지만 포함합니다. 프로필은 제외됩니다.|ویڈیو میں صرف اندازہ اور ایموجی ہیں۔ ذاتی معلومات نہیں۔`.split('\n').map(s=>s.split('|'))
export const lex=l=>i=>rows[i][langs.indexOf(l)]||rows[i][0]
const ages=['','18–24','25–34','35–44','45–54','55+']
export function Profile({p,set,u}){
 return <><div className="fields">{[[1,ages.map(a=>a||u(3)),Math.floor(p/4),i=>set(i*4+p%4)],[2,[3,4,5,6].map(u),p%4,i=>set(p-p%4+i)]].map(([k,opts,v,fn])=><label key={k}>{u(k)}<select value={v} onChange={e=>fn(Number(e.target.value))}>{opts.map((s,i)=><option key={i} value={i}>{s}</option>)}</select></label>)}</div><small>{u(26)}</small></>
}
export const profileLabel=(p,u)=>[ages[Math.floor(p/4)],p%4?u(3+p%4):''].filter(Boolean).join(' · ')
function Clip({log,u,me,practice,ending}){
 const ref=useRef()
 useEffect(()=>{
 const frame=renderer(ref.current,log,me,u(13+recap(log).topic),practice,ending)
 const duration=Math.min(22000,Math.max(3000,log.length*650))
 const started=performance.now()
 frame(0)
 const loop=setInterval(()=>frame(((performance.now()-started)%(duration+1900))/duration),66)
 return()=>clearInterval(loop)
 },[log.length,me,ending])
 return <canvas aria-label="Replay preview" className="clip" ref={ref}/>
}
export function Insights({log,u,reply,save,me,practice,ending,allowed}){
 const info=recap(log)
 const half=Math.ceil(log.length/2)
 const first=u(13+recap(log.slice(0,half)).topic),last=u(13+recap(log.slice(half)).topic)
 const summary=first===last||log.length<4?'':[
  'The chat went from '+first.toLowerCase()+' to '+last.toLowerCase()+'.',
  '从「'+first+'」聊到了「'+last+'」。',
  '「'+first+'」から「'+last+'」へ。',
  '처음은 '+first+', 마지막은 '+last+'.',
  'گفتگو کا آغاز '+first+' سے ہوا اور آخر میں موضوع تھا '+last+'۔'
 ][langs.indexOf(document.documentElement.lang)]
 return <><h2>{u(11)}</h2><div className="insight">{allowed&&<Clip {...{log,u,me,practice,ending}}/>}<div>{info.popular.join(' ')}</div><h2>{u(13+info.topic)}</h2>{summary&&<p>{summary}</p>}{u(22)} · {log.length}<br/>{u(23)} · {info.turns}</div><p className="note">{u(12)}</p><strong>{u(24)}</strong><div className="suggest">{info.replies.map(i=><button key={i} onClick={()=>reply(i)}>{icons[i]}</button>)}</div><p className="note">{u(27)}</p><button className="primary" onClick={save}>{u(25)}</button></>
}
