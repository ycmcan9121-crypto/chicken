let chick;
let chef;
let escapeTools = [];
let score = 0;
let gameTime = 600; // 10분 = 600초
let timerId;
let gameEnded = false;
let gameWin = false;
let secretPassage;
let lastMoveTime = 0;
const moveDelay = 30; // 아기새 움직임 딜레이를 더더더 줄여서 엄청나게 부드럽고 빠르게
const CANVAS_WIDTH = 2000; // 화면 가로 크기 엄청나게 크게! (가로 스크롤 될 수 있음)
const CANVAS_HEIGHT = 1500; // 화면 세로 크기 엄청나게 크게! (세로 스크롤 될 수 있음)

// 이미지를 로딩하고 싶다면 여기에 주석을 풀고 사용하세요.
// let chickImage, chefImage, toolImage, bgImage;
// function preload() {
//   chickImage = loadImage('assets/chick.png'); // 예시: assets 폴더에 chick.png 파일
//   chefImage = loadImage('assets/chef.png');   // 예시: assets 폴der에 chef.png 파일
//   toolImage = loadImage('assets/tool.png');   // 예시: assets 폴더에 tool.png 파일
//   bgImage = loadImage('assets/restaurant_bg.png'); // 예시: 배경 이미지
// }

function setup() {
    let canvas = createCanvas(CANVAS_WIDTH, CANVAS_HEIGHT); // 화면 크기 엄청나게 크게 설정
    canvas.parent('game-canvas'); // HTML div 안에 캔버스 넣기
    
    // 아기새 초기화
    chick = {
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 100,
        size: 45, // 아기새 크기도 좀 더 키움
        speed: 15, // <<<<<< 여기를 무려 15로 확 늘렸어요! 아기새 로켓 발사!
        crouching: false,
        moveLeft: false,
        moveRight: false,
        moveUp: false,
        moveDown: false
    };

    // 요리사 초기화 (더 큰 화면에 맞게 시작 위치 및 크기 조정)
    chef = {
        x: CANVAS_WIDTH / 4,
        y: 150, // 더 높은 위치
        size: 80, // 요리사 크기도 키움
        speed: 4, // 요리사 속도 살짝 빠르게
        patrolMinX: 150,
        patrolMaxX: CANVAS_WIDTH - 150,
        patrolMinY: 80,
        patrolMaxY: CANVAS_HEIGHT * 0.7 - 80, // 요리사가 움직일 순찰 구역
        targetX: random(CANVAS_WIDTH / 4, CANVAS_WIDTH * 3 / 4), // 시작 타겟은 조금 더 넓게
        targetY: random(80, CANVAS_HEIGHT * 0.5), // 시작 타겟은 중간쯤
        newTargetTimer: 0,
        newTargetInterval: 4000 // 4초마다 새로운 목표 지점 설정
    };

    // 탈출 도구 초기화 (총 20개, 10점씩 200점)
    for (let i = 0; i < 20; i++) {
        escapeTools.push({
            // 탈출 도구들을 맵 전체에 훨씬 넓고 교묘하게 퍼뜨림, 요리사 근처나 시작 지점 너무 가까이는 피함
            x: random(50, CANVAS_WIDTH - 50),
            y: random(100, CANVAS_HEIGHT - 100),
            size: 13, // 도구 크기 더더 작게 (더 숨겨진 느낌)
            collected: false
        });
    }

    // 비밀 통로 (더 큰 화면의 구석에 숨겨두자!)
    secretPassage = {
        x: CANVAS_WIDTH - 200, // 오른쪽 위에 배치
        y: 80,
        width: 100,
        height: 50
    };

    updateTimerDisplay(); // 타이머 초기화
    timerId = setInterval(countdown, 1000); // 1초마다 countdown 함수 호출
}

function draw() {
    if (gameEnded) {
        displayEndScreen();
        return;
    }

    // 배경 이미지 사용 시:
    // if (bgImage) image(bgImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    // else {
    background(200, 150, 100); // 갈색 톤 배경 (치킨집 바닥 느낌)
    drawChickenRestaurant(); // 치킨집 내부 요소 그리기
    // }

    // 요리사 그리기 및 움직임
    drawChef();
    moveChef();
    
    // 요리사와 아기새 충돌 검사
    if (checkCollision(chick, chef)) {
        gameEnded = true;
        gameWin = false;
    }

    // 아기새 그리기 및 움직임 (항상 화면에 보이도록, 이미 구현되어있어요!)
    drawChick();
    moveChick();

    // 탈출 도구 그리기 및 상호작용 (아기새가 잡을 수 있도록, 이미 구현되어있어요!)
    for (let i = 0; i < escapeTools.length; i++) {
        let tool = escapeTools[i];
        if (!tool.collected) {
            drawTool(tool);
            if (checkCollision(chick, tool)) {
                tool.collected = true;
                score += 10;
                updateScoreDisplay();
                // 줍는 소리 같은 걸 넣어도 좋겠지?
            }
        }
    }

    // 점수 및 시간 표시 (p5.js 캔버스 안에도 보여줘요)
    fill(0);
    textSize(30);
    textAlign(LEFT, TOP);
    text(`점수: ${score}점`, 40, 40); // 위치 조정
    text(`남은 시간: ${document.getElementById('timerDisplay').innerText}`, 40, 90);


    // 승리 조건 체크
    if (score >= 200) {
        gameEnded = true;
        gameWin = true;
    }
}

function drawChickenRestaurant() {
    // 배경 디테일 추가 (고퀄리티 느낌!)
    // 벽
    fill(240, 230, 215); // 연한 베이지색 벽
    rect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 바닥
    fill(100, 50, 10); // 진한 갈색 마루 바닥
    rect(0, CANVAS_HEIGHT * 0.8, CANVAS_WIDTH, CANVAS_HEIGHT * 0.2); // 바닥 면적 줄임
    for(let i = 0; i < CANVAS_WIDTH; i += 80) { // 나무 바닥 줄무늬 (더 촘촘하게)
        stroke(70, 30, 0);
        line(i, CANVAS_HEIGHT * 0.8, i, CANVAS_HEIGHT);
    }
    noStroke();

    // 주방 카운터 (왼쪽에 배치, 더 넓고 복잡하게)
    fill(190, 190, 200); // 회색
    rect(0, CANVAS_HEIGHT * 0.3, 400, CANVAS_HEIGHT * 0.5); // 더 넓고 높게
    fill(150); // 카운터 상단
    rect(0, CANVAS_HEIGHT * 0.3 - 25, 400, 25);

    // 조리 도구들 (더 구체적인 모양으로, 더 많이!)
    fill(220, 220, 220);
    ellipse(80, CANVAS_HEIGHT * 0.35, 60, 40); // 큰 냄비
    rect(180, CANVAS_HEIGHT * 0.35, 20, 55); // 칼
    fill(255, 120, 0);
    triangle(250, CANVAS_HEIGHT * 0.38, 280, CANVAS_HEIGHT * 0.42, 250, CANVAS_HEIGHT * 0.46); // 불꽃 모양
    fill(200); rect(320, CANVAS_HEIGHT * 0.35, 35, 35); // 후라이팬
    
    // 테이블 (중앙에 크게!)
    fill(180, 120, 60); // 나무색
    rect(CANVAS_WIDTH/2 - 600, CANVAS_HEIGHT - 500, 1200, 100, 20); // 테이블 상판 모서리 둥글게, 엄청 크게
    fill(100, 50, 0); // 테이블 다리
    rect(CANVAS_WIDTH/2 - 580, CANVAS_HEIGHT - 400, 50, 200);
    rect(CANVAS_WIDTH/2 + 530, CANVAS_HEIGHT - 400, 50, 200);
    
    // 의자 (테이블에 맞게, 여러 개)
    fill(150, 90, 40);
    rect(CANVAS_WIDTH/2 - 450, CANVAS_HEIGHT - 480, 100, 150, 12); // 왼쪽 의자1
    rect(CANVAS_WIDTH/2 - 250, CANVAS_HEIGHT - 480, 100, 150, 12); // 왼쪽 의자2
    rect(CANVAS_WIDTH/2 + 50, CANVAS_HEIGHT - 480, 100, 150, 12); // 오른쪽 의자1
    rect(CANVAS_WIDTH/2 + 250, CANVAS_HEIGHT - 480, 100, 150, 12); // 오른쪽 의자2

    // 창문 (고퀄리티)
    fill(173, 216, 230, 220); // 하늘색, 투명도 추가
    rect(CANVAS_WIDTH - 400, 100, 250, 200);
    fill(100, 100, 100);
    rect(CANVAS_WIDTH - 400, 190, 250, 20); // 창틀 가로
    rect(CANVAS_WIDTH - 280, 100, 20, 200); // 창틀 세로

    // 벽 선반 (점수 숨기기 좋게!)
    fill(150, 90, 40);
    rect(500, 200, 400, 30); // 왼쪽 선반
    rect(CANVAS_WIDTH - 900, 200, 400, 30); // 오른쪽 선반
    rect(CANVAS_WIDTH/2 - 250, 500, 500, 30); // 중앙 선반 (새로운 곳)

    // 소파 (새로운 디테일)
    fill(100, 50, 0);
    rect(80, CANVAS_HEIGHT - 300, 500, 150, 15); // 왼쪽 아래 소파
    rect(CANVAS_WIDTH - 580, CANVAS_HEIGHT - 300, 500, 150, 15); // 오른쪽 아래 소파
    
    // 포스터 (재미 요소)
    fill(255);
    rect(600, 300, 150, 180);
    fill(0);
    textSize(22);
    textAlign(CENTER, CENTER);
    text("NEW!\n황금 치킨\n탈출 세트", 675, 390); // "황금 치킨" 포스터

    // 문 (입구)
    fill(120, 60, 0);
    rect(CANVAS_WIDTH/2 - 150, CANVAS_HEIGHT * 0.1, 300, CANVAS_HEIGHT * 0.7);
    fill(200, 150, 100);
    ellipse(CANVAS_WIDTH/2 + 120, CANVAS_HEIGHT * 0.45, 15); // 손잡이

    // 아기새의 비밀 통로 (닭의 전용 통로!)
    fill(70, 70, 70, 250); // 어둡고 진하게
    rect(secretPassage.x, secretPassage.y, secretPassage.width, secretPassage.height, 10); // 둥근 모서리
    fill(255, 255, 0);
    textSize(20);
    textAlign(CENTER, CENTER);
    text("비밀\n통로", secretPassage.x + secretPassage.width/2, secretPassage.y + secretPassage.height/2);
}

function drawChick() {
    let currentChickSize = chick.crouching ? chick.size * 0.7 : chick.size;
    
    fill(255, 255, 0); // 노란색
    // 아기새 몸통
    ellipse(chick.x, chick.y, currentChickSize, currentChickSize);
    // 아기새 머리
    ellipse(chick.x, chick.y - currentChickSize * 0.6, currentChickSize * 0.8, currentChickSize * 0.8);
    
    // 눈 그리기
    fill(0);
    ellipse(chick.x - currentChickSize * 0.2, chick.y - currentChickSize * 0.7, currentChickSize * 0.15, currentChickSize * 0.15);
    ellipse(chick.x + currentChickSize * 0.2, chick.y - currentChickSize * 0.7, currentChickSize * 0.15, currentChickSize * 0.15);
    // 부리 그리기
    fill(255, 150, 0);
    triangle(chick.x, chick.y - currentChickSize * 0.5, 
             chick.x - currentChickSize * 0.15, chick.y - currentChickSize * 0.6, 
             chick.x + currentChickSize * 0.15, chick.y + currentChickSize * 0.6);

    // 이미지 사용 시:
    // if (chickImage) image(chickImage, chick.x - chick.size/2, chick.y - chick.size/2, chick.size, chick.size);
    // else { /* 현재 도형 그리기 코드 */ }
}

function moveChick() {
    // 딜레이를 주어서 부드럽게 움직이도록
    if (millis() - lastMoveTime > moveDelay) {
        if (chick.moveLeft) chick.x -= chick.speed;
        if (chick.moveRight) chick.x += chick.speed;
        if (chick.moveUp) chick.y -= chick.speed;
        if (chick.moveDown) chick.y += chick.speed;
        lastMoveTime = millis();
    }
    
    // 화면 밖으로 나가지 못하게
    chick.x = constrain(chick.x, chick.size / 2, CANVAS_WIDTH - chick.size / 2);
    chick.y = constrain(chick.y, chick.size / 2, CANVAS_HEIGHT - chick.size / 2);
}

function drawChef() {
    fill(150, 150, 160); // 회색 요리사 복장 몸통
    rect(chef.x - chef.size/2, chef.y - chef.size/2, chef.size, chef.size * 1.5, 10); // 몸통 약간 길게, 둥글게
    fill(255); // 흰색 요리사 모자
    rect(chef.x - chef.size/2, chef.y - chef.size/2 - 30, chef.size, 40, 15); // 모자 둥글게, 높게
    
    fill(200, 150, 100); // 얼굴색
    ellipse(chef.x, chef.y - chef.size/2 - 20, chef.size * 1, chef.size * 1);
    
    fill(0); // 무서운 눈!
    ellipse(chef.x - chef.size/4, chef.y - chef.size/2 - 25, chef.size/7, chef.size/7);
    ellipse(chef.x + chef.size/4, chef.y - chef.size/2 - 25, chef.size/7, chef.size/7);
    
    // 이미지 사용 시:
    // if (chefImage) image(chefImage, chef.x - chef.size/2, chef.y - chef.size/2, chef.size, chef.size);
    // else { /* 현재 도형 그리기 코드 */ }
}

function moveChef() {
    // 새로운 목표 지점에 도달했거나 시간이 경과하면 새로운 목표 설정
    let distanceToTarget = dist(chef.x, chef.y, chef.targetX, chef.targetY);
    if (distanceToTarget < 10 || millis() - chef.newTargetTimer > chef.newTargetInterval) {
        chef.targetX = random(chef.patrolMinX, chef.patrolMaxX);
        chef.targetY = random(chef.patrolMinY, chef.patrolMaxY);
        chef.newTargetTimer = millis();
    }

    // 목표 지점으로 이동
    let angle = atan2(chef.targetY - chef.y, chef.targetX - chef.x);
    chef.x += cos(angle) * chef.speed;
    chef.y += sin(angle) * chef.speed;

    // 요리사가 순찰 구역을 벗어나지 않도록 강제
    chef.x = constrain(chef.x, chef.patrolMinX, chef.patrolMaxX);
    chef.y = constrain(chef.y, chef.patrolMinY, chef.patrolMaxY);
}

function drawTool(tool) {
    // 점수를 숨기기 위해 배경색과 비슷하게, 작고 옅게 그려요!
    // 벽 색상과 비슷한 회색조에 투명도 높게 설정
    fill(220, 210, 190, 80); // 벽 색상에 더 가깝게, 높은 투명도
    rect(tool.x, tool.y, tool.size, tool.size, 3); // 작고 둥근 사각형
    fill(80, 80, 80, 120); // 글씨도 살짝 흐리게
    textSize(tool.size * 0.7);
    textAlign(CENTER, CENTER);
    text("★", tool.x + tool.size/2, tool.y + tool.size/2 + tool.size*0.1); // 작은 별 표시, 위치 미세 조정
    
    // 이미지 사용 시:
    // if (toolImage) image(toolImage, tool.x, tool.y, tool.size, tool.size);
    // else { /* 현재 도형 그리기 코드 */ }
}

function checkCollision(obj1, obj2) {
    // 오브젝트 중심점 사이 거리
    let d = dist(obj1.x, obj1.y, obj2.x, obj2.y);
    
    // 충돌 허용 거리 (크기에 따라 조정)
    // 아기새가 웅크리면 충돌 범위가 좀 줄어드는 효과
    let collisionThreshold = (obj1.crouching ? obj1.size * 0.4 : obj1.size * 0.6) + obj2.size * 0.3; // 더 정교한 충돌 처리
    
    return d < collisionThreshold;
}


function keyPressed() {
    if (keyCode === LEFT_ARROW) {
        chick.moveLeft = true;
    } else if (keyCode === RIGHT_ARROW) {
        chick.moveRight = true;
    } else if (keyCode === UP_ARROW) {
        chick.moveUp = true;
    } else if (keyCode === DOWN_ARROW) {
        chick.moveDown = true;
    } else if (key === ' ') { // 스페이스바
        chick.crouching = true;
    }
}

function keyReleased() {
    if (keyCode === LEFT_ARROW) {
        chick.moveLeft = false;
    } else if (keyCode === RIGHT_ARROW) {
        chick.moveRight = false;
    } else if (keyCode === UP_ARROW) {
        chick.moveUp = false;
    } else if (keyCode === DOWN_ARROW) {
        chick.moveDown = false;
    } else if (key === ' ') { // 스페이스바
        chick.crouching = false;
    }
}

function countdown() {
    if (gameTime > 0 && !gameEnded) {
        gameTime--;
        updateTimerDisplay();
    } else if (gameTime <= 0 && !gameEnded) {
        gameEnded = true;
        gameWin = false; // 시간 초과시 패배
        clearInterval(timerId);
    }
}

function updateScoreDisplay() {
    document.getElementById('scoreDisplay').innerText = score;
}

function updateTimerDisplay() {
    let minutes = floor(gameTime / 60);
    let seconds = gameTime % 60;
    let timeString = nf(minutes, 2) + ':' + nf(seconds, 2); // 00:00 형식으로
    document.getElementById('timerDisplay').innerText = timeString;
}

function displayEndScreen() {
    background(0, 0, 0, 230); // 더 어둡게 처리
    textAlign(CENTER, CENTER);
    textSize(80); // 글씨 크기 더 크게
    fill(255);
    noStroke(); // 외곽선 없애기

    if (gameWin) {
        text("✨ 보물찾기 완벽 성공! 아기새 탈출! ✨", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80);
        textSize(45);
        fill(255, 255, 120);
        text(`야호! 모든 보물을 찾아 자유를 얻었어! 만세! 🎉`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 0);
        text(`최종 점수: ${score}점`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100);
    } else {
        text("💔 게임 오버! 💔", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80);
        textSize(45);
        fill(255, 100, 100);
        text("시간이 부족했거나 요리사에게 잡혔어... 🍗", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 0);
        text(`얻은 점수: ${score}점`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100);
    }
    textSize(35);
    fill(200);
    text("새로고침(F5)을 눌러 다시 보물찾기에 도전하세요!", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 180);
}