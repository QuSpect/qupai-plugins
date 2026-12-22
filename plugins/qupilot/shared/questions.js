// Questions anyone can ask whose answer needs QuPai: this machine can only play a perfect computer. Each was asked both
// ways before it was put here, and the first two need nothing but the sign-in.
export const questions = Object.freeze([{
  en: '5 quantum coins are linked so that they always land the same way. How often would a real quantum computer get that wrong?',
  zh: '5 枚量子硬币连在一起，每次落地都应该同一面。真实的量子计算机会错多少次？',
  why: { en: 'Your computer says never. A real chip does get it wrong.', zh: '你的电脑会说从不出错，真实的芯片会。' },
}, {
  en: 'Hide the secret code 10110 and let a quantum computer find it in one try. How often would a real chip get it right?',
  zh: '藏一个密码 10110，让量子计算机一次就找出来。真实的芯片有多少次能找对？',
  why: { en: 'One try instead of five. See what a real chip makes of it.', zh: '普通方法要问五次，量子只要一次。看看真实芯片做得怎样。' },
}, {
  en: 'Which real quantum computers can I use right now, and how long is the wait?',
  zh: '现在有哪些真实的量子计算机可以用？要排多久？',
  why: { en: 'Your computer cannot see them. Needs your key for a chip vendor, saved in QuPai.', zh: '你的电脑看不到。需要先在 QuPai 保存你的芯片厂商密钥。' },
}])
