// DOM Element 선언
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    end: document.getElementById('end-screen')
};

const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const questionEl = document.getElementById('question');
const optionBtns = document.querySelectorAll('.option-btn');
const feedbackEl = document.getElementById('feedback');
const finalScoreEl = document.getElementById('final-score');
const gameContainer = document.querySelector('.game-container');

// 게임 변수 선언
let score = 0;
let timeLeft = 60;
let timerInterval = null;
let currentQuestion = {};
let isAnimating = false;

// 초기화
function init() {
    // 이벤트 리스너 등록
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('restart-btn').addEventListener('click', startGame);

    optionBtns.forEach(btn => {
        btn.addEventListener('click', handleAnswer);
    });
}

// 화면 전환 함수
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// 게임 시작
function startGame() {
    score = 0;
    timeLeft = 60;
    scoreEl.innerText = score;
    timerEl.innerText = timeLeft;
    isAnimating = false;
    
    showScreen('game');
    generateQuestion();
    
    // 이전 타이머 초기화 (혹시 남아있다면)
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(updateTimer, 1000);
}

// 타이머 업데이트
function updateTimer() {
    timeLeft--;
    timerEl.innerText = timeLeft;
    
    if (timeLeft <= 0) {
        endGame();
    }
}

// 게임 종료
function endGame() {
    clearInterval(timerInterval);
    timerInterval = null;
    finalScoreEl.innerText = score;
    showScreen('end');
}

// 랜덤 문제 생성 로직 (2단 ~ 9단)
function generateQuestion() {
    const num1 = Math.floor(Math.random() * 8) + 2; // 2 ~ 9
    const num2 = Math.floor(Math.random() * 9) + 1; // 1 ~ 9
    const answer = num1 * num2;
    
    currentQuestion = {
        n1: num1,
        n2: num2,
        answer: answer
    };
    
    questionEl.innerText = `${num1} x ${num2} = ?`;
    generateOptions(answer);
}

// 오답 보기 생성 (1개 정답, 3개 가짜)
function generateOptions(correctAnswer) {
    let options = [correctAnswer];
    
    // 오답 3개 만들기
    while(options.length < 4) {
        // 정답을 기준으로 -5 ~ +5 범위 안에서 랜덤 오답 생성 (초등학생용)
        let offset = Math.floor(Math.random() * 11) - 5; 
        if (offset === 0) offset = 2; // offset이 0인 경우 방지
        let wrongOption = correctAnswer + offset;
        
        // 추가로 구구단 결과인 것처럼 보이게 가끔 10단위나 다른 단의 결과를 넣는 로직도 좋지만, 여기선 심플하게 함
        // 값이 1이상이 되도록 조정
        if (wrongOption < 1) wrongOption = Math.abs(wrongOption) + 2;
        
        // 중복되지 않는 값만 추가
        if (!options.includes(wrongOption)) {
            options.push(wrongOption);
        }
    }
    
    // 보기 배열 섞기 (Fisher-Yates shuffle 알고리즘)
    for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
    }
    
    // 버튼에 텍스트 할당
    optionBtns.forEach((btn, index) => {
        btn.innerText = options[index];
        // 리셋 버튼 클릭 스타일 (오답 이펙트 발생 시 적용된 것 제거)
        btn.style.backgroundColor = '';
        btn.style.boxShadow = '';
    });
}

// 답안 클릭 처리
function handleAnswer(e) {
    if (isAnimating) return; // 애니메이션 중에는 중복 클릭 방지
    
    const selectedAnswer = parseInt(e.target.innerText);
    const isCorrect = selectedAnswer === currentQuestion.answer;
    
    showFeedback(isCorrect);
    
    if (isCorrect) {
        // 정답 시 10점 추가
        score += 10;
        scoreEl.innerText = score;
        isAnimating = true;
        
        // 부드럽게 넘어가도록 딜레이(0.6초)를 줌
        setTimeout(() => {
            generateQuestion();
            isAnimating = false;
        }, 600);
    } else {
        // 오답 처리 (화면 흔들림 효과)
        isAnimating = true;
        gameContainer.classList.add('shake-screen');
        
        // 오답 버튼 시각적 피드백 (빨갛게)
        const currentBg = e.target.style.backgroundColor;
        e.target.style.backgroundColor = '#ff3333';
        
        setTimeout(() => {
            gameContainer.classList.remove('shake-screen');
            e.target.style.backgroundColor = currentBg;
            isAnimating = false;
        }, 400);
    }
}

// 정답/오답 텍스트 피드백 표시
function showFeedback(isCorrect) {
    // 이전 애니메이션 클래스 초기화
    feedbackEl.classList.remove('hidden', 'correct', 'wrong');
    
    // 브라우저 리플로우(reflow)를 유도하여 애니메이션을 재시작하게 만듦
    // eslint-disable-next-line no-void
    void feedbackEl.offsetWidth; 
    
    if (isCorrect) {
        feedbackEl.innerText = "⭐정답!⭐";
        feedbackEl.classList.add('correct');
    } else {
        feedbackEl.innerText = "앗, 땡!💦";
        feedbackEl.classList.add('wrong');
    }
    
    // 애니메이션이 끝나면 자동으로 사라지도록 처리 (대략 600ms 후)
    setTimeout(() => {
         feedbackEl.classList.add('hidden');
    }, 600);
}

// 초기화 함수 실행
window.onload = init;
