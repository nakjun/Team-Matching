// 학생 데이터
const students = [
    "박하진", "노현민", "강병현", "육현빈", "최유나", "백서현", "손아엘", "양예린",
    "이예은", "공준배", "김태민", "노경수", "조승민", "이한", "곽건우", "현승민",
    "박세은", "이수연", "이정우", "김준서", "김가민", "강주원", "조현재", "김정찬",
    "이준호", "KieuNgocLong", "임주혁", "박장혁", "장예원", "곽도은", "사공린", "노지형",
    "박세준", "구윤지", "김다경", "김서연", "이소민", "이산하", "이동관", "서승현",
    "조성호", "신유림", "이현빈", "강창훈"
];

// 히스토리 저장
let history = [];

// 시드 기반 난수 생성기 (Mulberry32)
function mulberry32(seed) {
    return function() {
        let t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// 문자열을 숫자 시드로 변환
function stringToSeed(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

// 배열 섞기 (Fisher-Yates with seeded random)
function shuffleArray(array, randomFn) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(randomFn() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// 조 편성 인원 조절
function adjustTeamSize(delta) {
    const input = document.getElementById('teamSize');
    let value = parseInt(input.value) + delta;
    value = Math.max(2, Math.min(10, value));
    input.value = value;
}

// 랜덤 시드 생성
function generateRandomSeed() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let seed = '';
    for (let i = 0; i < 8; i++) {
        seed += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    document.getElementById('seed').value = seed;
    showToast('새로운 시드가 생성되었습니다!');
}

// 토스트 메시지 표시
function showToast(message) {
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// 아바타 색상 가져오기
function getAvatarColor(index) {
    return `avatar-color-${(index % 8) + 1}`;
}

// 이름의 첫 글자 가져오기
function getInitial(name) {
    return name.charAt(0).toUpperCase();
}

// 팀 생성
function generateTeams() {
    const teamSize = parseInt(document.getElementById('teamSize').value);
    let seedValue = document.getElementById('seed').value.trim();
    
    // 시드가 없으면 현재 시간 기반으로 생성
    if (!seedValue) {
        seedValue = Date.now().toString(36).toUpperCase();
        document.getElementById('seed').value = seedValue;
    }

    const numericSeed = stringToSeed(seedValue);
    const random = mulberry32(numericSeed);
    
    // 학생 섞기
    const shuffledStudents = shuffleArray(students, random);
    
    // 팀으로 나누기
    const teams = [];
    for (let i = 0; i < shuffledStudents.length; i += teamSize) {
        teams.push(shuffledStudents.slice(i, i + teamSize));
    }

    // UI 업데이트
    renderTeams(teams, seedValue);
    updateStats(teams.length, seedValue);
    saveToHistory(seedValue, teamSize, teams);
    
    showToast(`${teams.length}개의 조가 편성되었습니다!`);
}

// 팀 렌더링
function renderTeams(teams, seedValue) {
    const container = document.getElementById('teamsContainer');
    container.innerHTML = '';
    container.classList.add('shuffling');
    
    teams.forEach((team, teamIndex) => {
        const card = document.createElement('div');
        card.className = 'team-card';
        card.style.animationDelay = `${teamIndex * 0.1}s`;
        
        const membersHTML = team.map((member, memberIndex) => {
            const avatarColor = getAvatarColor(teamIndex * 10 + memberIndex);
            const initial = getInitial(member);
            const globalIndex = students.indexOf(member) + 1;
            
            return `
                <li class="member-item" style="animation-delay: ${(teamIndex * 0.1) + (memberIndex * 0.05)}s">
                    <div class="member-avatar ${avatarColor}">${initial}</div>
                    <span class="member-name">${member}</span>
                    <span class="member-index">#${globalIndex}</span>
                </li>
            `;
        }).join('');

        card.innerHTML = `
            <div class="team-header">
                <div class="team-number">${teamIndex + 1}</div>
                <span class="team-title">${teamIndex + 1}조</span>
                <span class="team-count">${team.length}명</span>
            </div>
            <ul class="member-list">
                ${membersHTML}
            </ul>
        `;
        
        container.appendChild(card);
    });

    setTimeout(() => container.classList.remove('shuffling'), 1000);
}

// 통계 업데이트
function updateStats(totalTeams, seed) {
    document.getElementById('stats').style.display = 'flex';
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalTeams').textContent = totalTeams;
    document.getElementById('currentSeed').textContent = seed;
}

// 히스토리에 저장
function saveToHistory(seed, teamSize, teams) {
    const entry = {
        time: new Date().toLocaleTimeString('ko-KR'),
        seed: seed,
        teamSize: teamSize,
        teamCount: teams.length,
        teams: teams
    };
    
    history.unshift(entry);
    if (history.length > 10) {
        history.pop();
    }
    
    renderHistory();
}

// 히스토리 렌더링
function renderHistory() {
    const section = document.getElementById('historySection');
    const list = document.getElementById('historyList');
    
    if (history.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    list.innerHTML = history.map((entry, index) => `
        <div class="history-item" onclick="loadFromHistory(${index})">
            <div class="history-info">
                <span class="history-time">${entry.time}</span>
                <span class="history-seed">${entry.seed}</span>
                <span class="history-details">${entry.teamSize}명씩 · ${entry.teamCount}조</span>
            </div>
            <button class="btn-load" onclick="event.stopPropagation(); loadFromHistory(${index})">불러오기</button>
        </div>
    `).join('');
}

// 히스토리에서 불러오기
function loadFromHistory(index) {
    const entry = history[index];
    document.getElementById('teamSize').value = entry.teamSize;
    document.getElementById('seed').value = entry.seed;
    generateTeams();
    showToast('이전 편성을 불러왔습니다!');
}

// 초기화
function resetAll() {
    document.getElementById('teamSize').value = 4;
    document.getElementById('seed').value = '';
    document.getElementById('teamsContainer').innerHTML = '';
    document.getElementById('stats').style.display = 'none';
    showToast('초기화되었습니다!');
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    // 입력 필드에서 Enter 키 처리
    document.getElementById('seed').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateTeams();
        }
    });
    
    document.getElementById('teamSize').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateTeams();
        }
    });
});
