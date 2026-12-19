import {icons} from './shared.mjs'
// Multinomial naive Bayes, small hand-labelled training corpus, add-one smoothing.
const training=[
 '😂 🤣 😄 😅 🫠 👻 😂 😎 🤣 😈 👽 😂 🤖',
 '❤️ 🧡 💛 💚 💙 💜 🫶 🫂 🥰 😍 🥹 ❤️ 🥰',
 '🥳 🎉 🎁 🏆 💯 🙌 🔥 ⭐ ✨ 🥳 🎉 🥳 👏',
 '🍕 🍔 🍟 🍜 🍣 🍓 🥭 🍩 ☕ 🧋 🍕 🍟 🍣',
 '🌍 ✈️ 🏖️ 🚗 ⛰️ 🏠 🌊 🌞 🚀 🪐 ✈️ 🌍',
 '🎵 🎧 🎸 🎤 🎬 🎵 🎧 🎸 🎤 🎵',
 '🌙 🌸 🍀 🐱 🐶 🐼 🦊 🐥 🐝 🦋 🐳 🌈 ⛄ 🌙',
 '👋 👋 🤝 ✌️ 👍 👀 🫡 🤔 ❓ 👋 😇'
].map(row=>row.split(' '))
const replies=['😄 🤣 🤖','🫶 💜 🥰','🎉 🏆 🥳','🍕 🍟 🧋','✈️ 🌍 🏖️','🎧 🎵 🎸','🌸 🌙 ✨','👋 🤝 😄','👀 ✨ 🤔']
export function recap(log){
 const tokens=log.map(([,i])=>icons[i])
 const scores=training.map(set=>tokens.reduce((n,t)=>n+Math.log((1+set.filter(e=>e===t).length)/(set.length+icons.length)),0))
 const winner=scores.indexOf(Math.max(...scores))
 const topic=tokens.some(t=>training[winner].includes(t))?winner:8
 const popular=[...new Set(tokens)].sort((a,b)=>tokens.filter(t=>t===b).length-tokens.filter(t=>t===a).length).slice(0,3)
 return {topic,popular,replies:replies[topic].split(' ').map(t=>icons.indexOf(t)),turns:log.filter(([s],i)=>i>0&&s!==log[i-1][0]).length}
}
