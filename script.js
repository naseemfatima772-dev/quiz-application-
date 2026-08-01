/* ---------------- DATA ---------------- */
const SUBJECTS = [
  {
    id:'dsa', name:'Data Structures & Algorithms', icon:'⌘', accent:'#FFB238',
    questions:[
      {q:'What is the time complexity of binary search?', options:['O(n)','O(n log n)','O(log n)','O(1)'], answer:2},
      {q:'Which data structure uses LIFO order?', options:['Queue','Stack','Linked List','Array'], answer:1},
      {q:'Which sorting algorithm has the best average-case time complexity?', options:['Bubble Sort','Selection Sort','Merge Sort','Insertion Sort'], answer:2},
      {q:'A Queue follows which order?', options:['LIFO','FIFO','Random','Priority only'], answer:1},
      {q:'What is the worst-case time complexity of accessing an element in an array by index?', options:['O(n)','O(log n)','O(1)','O(n^2)'], answer:2},
    ]
  },
  {
    id:'html-css', name:'HTML & CSS', icon:'</>', accent:'#3DDC97',
    questions:[
      {q:'Which tag is used to link an external CSS file?', options:['<style>','<script>','<link>','<css>'], answer:2},
      {q:'Which CSS property controls text size?', options:['text-style','font-size','text-size','font-style'], answer:1},
      {q:'Which HTML tag is used for the largest heading?', options:['<h6>','<heading>','<h1>','<head>'], answer:2},
      {q:'Which CSS property is used to change background color?', options:['color','bg-color','background-color','fill'], answer:2},
      {q:'What does CSS "flexbox" primarily help with?', options:['Database queries','Layout alignment','Form validation','Animations only'], answer:1},
    ]
  },
  {
    id:'oop', name:'Object-Oriented Programming', icon:'⬡', accent:'#FF5D5D',
    questions:[
      {q:'Which OOP concept allows a child class to use parent class methods?', options:['Encapsulation','Inheritance','Polymorphism','Abstraction'], answer:1},
      {q:'Hiding internal details and showing only functionality is called?', options:['Polymorphism','Inheritance','Abstraction','Overloading'], answer:2},
      {q:'A class that cannot be instantiated directly is called?', options:['Static class','Abstract class','Final class','Base class'], answer:1},
      {q:'Same method behaving differently in different classes is called?', options:['Encapsulation','Polymorphism','Abstraction','Inheritance'], answer:1},
      {q:'Wrapping data and methods together into a single unit is called?', options:['Abstraction','Polymorphism','Encapsulation','Inheritance'], answer:2},
    ]
  },
];

const TIME_PER_Q = 15; // seconds

/* ---------------- STATE ---------------- */
let currentSubject = null;
let currentIndex = 0;
let userAnswers = []; // {selected, correct, timedOut}
let timerInterval = null;
let timeLeft = TIME_PER_Q;

/* ---------------- ELEMENTS ---------------- */
const screens = {
  home: document.getElementById('screen-home'),
  quiz: document.getElementById('screen-quiz'),
  result: document.getElementById('screen-result'),
};
const subjectGrid = document.getElementById('subjectGrid');
const quizTitle = document.getElementById('quizTitle');
const progressRow = document.getElementById('progressRow');
const qCount = document.getElementById('qCount');
const qText = document.getElementById('qText');
const optionsWrap = document.getElementById('optionsWrap');
const nextBtn = document.getElementById('nextBtn');
const quitBtn = document.getElementById('quitBtn');
const timerNum = document.getElementById('timerNum');
const timerRingFg = document.getElementById('timerRingFg');
const timerRingWrap = document.getElementById('timerRingWrap');
const scoreBig = document.getElementById('scoreBig');
const scoreRingFg = document.getElementById('scoreRingFg');
const resultTitle = document.getElementById('resultTitle');
const resultSub = document.getElementById('resultSub');
const breakdownWrap = document.getElementById('breakdownWrap');
const retryBtn = document.getElementById('retryBtn');
const homeBtn = document.getElementById('homeBtn');

const RING_CIRC = 2 * Math.PI * 27;
timerRingFg.style.strokeDasharray = RING_CIRC;
const SCORE_CIRC = 2 * Math.PI * 78;
scoreRingFg.style.strokeDasharray = SCORE_CIRC;

/* ---------------- HOME: build subject cards ---------------- */
function buildHome(){
  subjectGrid.innerHTML = '';
  SUBJECTS.forEach(sub=>{
    const card = document.createElement('button');
    card.className = 'subject-card';
    card.style.setProperty('--accent', sub.accent);
    card.innerHTML = `
      <div class="icon">${sub.icon}</div>
      <h3>${sub.name}</h3>
      <div class="meta">${sub.questions.length} Questions · ${TIME_PER_Q}s per question</div>
      <span class="go">Start Quiz
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    `;
    card.addEventListener('click', ()=> startQuiz(sub));
    subjectGrid.appendChild(card);
  });
}

function showScreen(name){
  Object.values(screens).forEach(s=>s.classList.remove('active'));
  screens[name].classList.add('active');
}

/* ---------------- QUIZ FLOW ---------------- */
function startQuiz(sub){
  currentSubject = sub;
  currentIndex = 0;
  userAnswers = [];
  quizTitle.textContent = sub.name;
  buildProgressRow();
  showScreen('quiz');
  renderQuestion();
}

function buildProgressRow(){
  progressRow.innerHTML = '';
  currentSubject.questions.forEach((_, i)=>{
    const dot = document.createElement('div');
    dot.className = 'progress-dot';
    dot.id = 'dot-'+i;
    progressRow.appendChild(dot);
  });
}

function updateProgressRow(){
  currentSubject.questions.forEach((_, i)=>{
    const dot = document.getElementById('dot-'+i);
    dot.classList.remove('current','done');
    if(i < currentIndex) dot.classList.add('done');
    else if(i === currentIndex) dot.classList.add('current');
  });
}

function renderQuestion(){
  const q = currentSubject.questions[currentIndex];
  qCount.textContent = `Question ${currentIndex+1} of ${currentSubject.questions.length}`;
  qText.textContent = q.q;
  optionsWrap.innerHTML = '';
  nextBtn.classList.remove('show');

  q.options.forEach((opt, i)=>{
    const btn = document.createElement('button');
    btn.className = 'option';

    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = String.fromCharCode(65+i);

    const text = document.createElement('span');
    text.textContent = opt;

    btn.appendChild(letter);
    btn.appendChild(text);
    btn.addEventListener('click', ()=> handleAnswer(i));
    optionsWrap.appendChild(btn);
  });

  updateProgressRow();
  startTimer();
}

function startTimer(){
  clearInterval(timerInterval);
  timeLeft = TIME_PER_Q;
  timerRingWrap.classList.remove('low');
  updateRing();
  timerInterval = setInterval(()=>{
    timeLeft--;
    if(timeLeft <= 5) timerRingWrap.classList.add('low');
    updateRing();
    if(timeLeft <= 0){
      clearInterval(timerInterval);
      handleAnswer(-1, true); // time out
    }
  }, 1000);
}

function updateRing(){
  timerNum.textContent = Math.max(timeLeft,0);
  const frac = Math.max(timeLeft,0) / TIME_PER_Q;
  timerRingFg.style.strokeDashoffset = RING_CIRC * (1-frac);
}

function handleAnswer(selectedIndex, timedOut){
  clearInterval(timerInterval);
  const q = currentSubject.questions[currentIndex];
  const isCorrect = selectedIndex === q.answer;
  userAnswers.push({
    question:q.q,
    selectedText: selectedIndex>=0 ? q.options[selectedIndex] : null,
    correctText: q.options[q.answer],
    correct:isCorrect,
    timedOut: !!timedOut
  });

  const optionEls = optionsWrap.querySelectorAll('.option');
  optionEls.forEach((el, i)=>{
    el.disabled = true;
    if(i === q.answer) el.classList.add(selectedIndex===i? 'correct':'reveal');
    if(i === selectedIndex && !isCorrect) el.classList.add('wrong');
  });

  nextBtn.classList.add('show');
  nextBtn.textContent = (currentIndex === currentSubject.questions.length-1) ? 'SEE RESULT →' : 'Next Question →';
}

nextBtn.addEventListener('click', ()=>{
  currentIndex++;
  if(currentIndex >= currentSubject.questions.length){
    showResult();
  } else {
    renderQuestion();
  }
});

quitBtn.addEventListener('click', ()=>{
  clearInterval(timerInterval);
  showScreen('home');
});

function escapeHTML(str){
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* ---------------- RESULT ---------------- */
function showResult(){
  clearInterval(timerInterval);
  showScreen('result');

  const total = userAnswers.length;
  const correctCount = userAnswers.filter(a=>a.correct).length;

  scoreBig.textContent = `${correctCount}/${total}`;
  const frac = correctCount/total;
  scoreRingFg.style.strokeDashoffset = SCORE_CIRC;
  requestAnimationFrame(()=>{
    scoreRingFg.style.strokeDashoffset = SCORE_CIRC * (1-frac);
  });

  if(frac === 1){
    resultTitle.textContent = 'Excellent! Full Marks 🎉';
    resultSub.textContent = 'You got every question right — great job!';
  } else if(frac >= 0.6){
    resultTitle.textContent = 'Well done! 👏';
    resultSub.textContent = 'Solid score — a bit more practice and you\'ll nail it.';
  } else {
    resultTitle.textContent = 'No worries, try again 💪';
    resultSub.textContent = 'Practice makes it click — give it another shot.';
  }

  breakdownWrap.innerHTML = '';
  userAnswers.forEach((a, i)=>{
    const row = document.createElement('div');
    row.className = 'b-row ' + (a.correct ? 'ok':'bad');
    row.innerHTML = `
      <div class="tag">${a.correct ? '✓':'✕'}</div>
      <div class="txt">
        <span class="q">${i+1}. ${escapeHTML(a.question)}</span>
        <span class="a">${a.timedOut ? 'Time ran out — ' : ''}Your answer: <b>${escapeHTML(a.selectedText ?? '—')}</b>${a.correct ? '' : ` · Correct answer: <b>${escapeHTML(a.correctText)}</b>`}</span>
      </div>
    `;
    breakdownWrap.appendChild(row);
  });
}

retryBtn.addEventListener('click', ()=> startQuiz(currentSubject));
homeBtn.addEventListener('click', ()=> showScreen('home'));

/* ---------------- INIT ---------------- */
buildHome();