import {icons} from './shared.mjs'
export const gifts=['🎁','💜','🌸','☕','⭐','🏆'].map(e=>icons.indexOf(e))
export function validNote(value){
 if(typeof value!=='string')return ''
 const s=value.normalize('NFKC').trim()
 if(!s||value.length>80||s.length>80||/[\p{Cc}\p{Cf}@]|www\.|:\/\/|[\p{L}\d]\.[\p{L}]{2,}|(?:\p{N}[ -]?){6}/iu.test(s))return ''
 return value.trim()
}
