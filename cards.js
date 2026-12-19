// 단어 카드놀이: 동물 19마리 × 화면 3장 (그림 → 자음 → 이름). 공용 모듈 cardplay.js(공용/카드놀이의 복사본)를 써요.
// 읽는 말은 모두 한글이에요. 자음 글자(ㄱ)는 그대로 읽히지 않을 수 있어서 이름(기역)을 읽어요.
// 지금 소리는 브라우저 기본 음성이에요. 녹음 파일(mp3)이 생기면 speak() 만 바꾸면 돼요.
import { isInApp, openOutside } from "./js/outside.js";

const SPEECH_LANG = "ko-KR";
const SPEECH_RATE = 0.85;   // 아이가 따라 하기 쉽게 조금 천천히
const config = window.PLAYGROUND_CONFIG ?? {};

// key: images/animals/<key>.webp, volume: 몇 권에 나오는지 (자음편 zoo1~3 자료와 같아요)
const ANIMALS = [
  { key: "giraffe", name: "기린", letter: "ㄱ", letterName: "기역", volume: 1 },
  { key: "camel", name: "낙타", letter: "ㄴ", letterName: "니은", volume: 1 },
  { key: "squirrel", name: "다람쥐", letter: "ㄷ", letterName: "디귿", volume: 1 },
  { key: "lion", name: "사자", letter: "ㅅ", letterName: "시옷", volume: 1 },
  { key: "hippo", name: "하마", letter: "ㅎ", letterName: "히읗", volume: 1 },
  { key: "elephant", name: "코끼리", letter: "ㅋ", letterName: "키읔", volume: 1 },
  { key: "meerkat", name: "미어캣", letter: "ㅁ", letterName: "미음", volume: 2 },
  { key: "bear", name: "반달곰", letter: "ㅂ", letterName: "비읍", volume: 2 },
  { key: "pony", name: "조랑말", letter: "ㅈ", letterName: "지읒", volume: 2 },
  { key: "cheetah", name: "치타", letter: "ㅊ", letterName: "치읓", volume: 2 },
  { key: "ostrich", name: "타조", letter: "ㅌ", letterName: "티읕", volume: 2 },
  { key: "penguin", name: "펭귄", letter: "ㅍ", letterName: "피읖", volume: 2 },
  { key: "llama", name: "라마", letter: "ㄹ", letterName: "리을", volume: 3 },
  { key: "fox", name: "여우", letter: "ㅇ", letterName: "이응", volume: 3 },
  { key: "deer", name: "꽃사슴", letter: "ㄲ", letterName: "쌍기역", volume: 3 },
  { key: "woodpecker", name: "딱따구리", letter: "ㄸ", letterName: "쌍디귿", volume: 3 },
  { key: "cuckoo", name: "뻐꾸기", letter: "ㅃ", letterName: "쌍비읍", volume: 3 },
  { key: "bactrian", name: "쌍봉낙타", letter: "ㅆ", letterName: "쌍시옷", volume: 3 },
  { key: "starling", name: "찌르레기", letter: "ㅉ", letterName: "쌍지읒", volume: 3 },
];

const cards = ANIMALS.map((a) => ({
  id: a.key,
  meta: `${a.volume}권`,
  steps: [
    { type: "image", src: `images/animals/${a.key}.webp`, alt: a.name, say: a.name },
    { type: "text", text: a.letter, say: a.letterName, tone: 1 },
    { type: "text", text: a.name, say: a.name, tone: 2 },
  ],
}));

let koreanVoice = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  koreanVoice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("ko")) ?? null;
}
pickVoice();
if ("speechSynthesis" in window) speechSynthesis.addEventListener("voiceschanged", pickVoice);

function speak(text) {
  if (!("speechSynthesis" in window) || !text) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = SPEECH_LANG;
  utterance.rate = SPEECH_RATE;
  if (koreanVoice) utterance.voice = koreanVoice;
  speechSynthesis.speak(utterance);
}
const stopSpeech = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

function homeButton() {
  const bar = document.createElement("div");
  bar.className = "cards__bar";
  const link = document.createElement("a");
  link.className = "btn";
  link.href = "index.html";
  link.setAttribute("aria-label", "처음으로");
  link.textContent = "🏠";
  link.addEventListener("click", stopSpeech);
  bar.append(link);
  return bar;
}

function play() {
  const root = document.getElementById("cardplay");
  document.getElementById("cards-start").hidden = true;
  root.hidden = false;
  window.CardPlay.start({
    root,
    cards,
    speak,
    stopSpeech,
    header: homeButton(),
    onExit: () => { location.href = "index.html"; },
    labels: { exit: "🏠 처음으로" },
  });
}

document.getElementById("copyright").textContent =
  `© ${config.COPYRIGHT_YEAR ?? new Date().getFullYear()} alicemom80. All rights reserved.`;

// 열리면 바로 시작한다(순서는 섞여요). 카카오톡 같은 앱 안 브라우저에서는 소리가 안 나올 수 있어서,
// 그때만 시작 화면을 보여 주고 누르면 기본 브라우저로 연다
if (isInApp()) {
  document.getElementById("cards-start").hidden = false;
  document.getElementById("cards-go").addEventListener("click", () => {
    openOutside(location.href, (message) => window.alert(message));
  });
} else {
  play();
}
