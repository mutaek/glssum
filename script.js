// [1] 상수 및 설정값
const DEFAULTS = {
    title: "글로 만드는 썸네일",
    subtitle: "디자이너가 말아주는",
    author: "글썸_Glssum",
    width: 1200,
    height: 600
};

const LIMITS = {
    min: 100,
    max: 2000,
    defaultW: 1200,
    defaultH: 600
};

// [2] DOM 요소 선택
const els = {
    title: document.getElementById('inputTitle'),
    subtitle: document.getElementById('inputSubtitle'),
    author: document.getElementById('inputAuthor'),
    sizeSelect: document.getElementById('selectSize'),
    
    customInputArea: document.getElementById('customInputArea'),
    inputWidth: document.getElementById('inputWidth'),
    inputHeight: document.getElementById('inputHeight'),
    
    displayTitle: document.getElementById('displayTitle'),
    displaySubtitle: document.getElementById('displaySubtitle'),
    displayAuthor: document.getElementById('displayAuthor'),
    
    canvas: document.getElementById('captureArea'),
    themeList: document.getElementById('themeList'),
    
    mockupOverlay: document.getElementById('mockupOverlay'),
    chkMockup: document.getElementById('chkMockup'),
    guideText: document.getElementById('guideText'),
    
    decoIcon: document.getElementById('decoIcon'),
    btnRandomIcon: document.getElementById('btnRandomIcon'),
    btnRemoveIcon: document.getElementById('btnRemoveIcon'),
    btnReset: document.getElementById('btnReset'),
    
    btnDownload: document.getElementById('btnDownload'),
    loadingModal: document.getElementById('loadingModal'),
    saveStatus: document.getElementById('saveStatus'),

    noticeModal: document.getElementById('noticeModal'),
    noticeTitle: document.getElementById('noticeTitle'),
    noticeBody: document.getElementById('noticeBody')
};

// [3] 테마 및 아이콘 데이터
const themes = [
    { name: 'Neon', bg: 'linear-gradient(135deg, #111, #222)', text: '#00F2FE', sub: '#4FACFE' },
    { name: 'Deep Sea', bg: '#2C3E50', text: '#ECF0F1', sub: '#BDC3C7' },
    { name: 'Vivid Yellow', bg: '#F2C94C', text: '#222', sub: '#444' },
    { name: 'Rose', bg: '#E94057', text: '#FFF', sub: '#FFD1D1' },
    { name: 'Purple', bg: 'linear-gradient(to right, #8E2DE2, #4A00E0)', text: '#FFF', sub: '#E0C3FC' },
    { name: 'Minimal White', bg: '#FFF', text: '#111', sub: '#666' },
    { name: 'Forest', bg: '#1D4E36', text: '#D4EDDA', sub: '#8DB596' },
    { name: 'Sunset', bg: 'linear-gradient(to right, #FF512F, #DD2476)', text: '#FFF', sub: '#FFD3CA' }
];

const icons = ['🚀', '💻', '🎨', '💡', '🔥', '✨', '📝', '📚', '🎯', '✅', '❤️', '⭐', '💎', '🌈', '⚡', '👍', '👀'];

const noticeContent = {
    'basic': "글썸 사이트는 썸네일이 필요한데 간편하게 만들고 싶을 때 사용하는 사이트입니다.\n문의사항이 생긴다면 leej09@kakao.com로 보내주세요. 건강한 피드백은 항상 환영합니다.",
    'kakao': "카카오톡 썸네일 가이드 (2:1)\n\n카톡 채팅방에서는 이미지의 정중앙(1:1)만 잘려서 보입니다. 중요한 글자는 가운데 Safe Area 안에 배치하세요.",
    'custom': `직접 입력 모드 팁\n\n- 디자인은 고화질(1200px 기준)로 유지되면서, 파일 크기만 입력하신 사이즈로 줄여서 저장됩니다.\n- 즉, 400x200을 입력해도 글자가 깨지지 않고 예쁘게 축소됩니다.`,
    'update': "v3.6 긴급 수정\n\n- 저장 시 검은 테두리(그림자) 생기는 문제 해결\n- 작은 사이즈 저장 시 디자인 깨짐 해결 (자동 리사이징 적용)"
};

let currentConfig = {
    themeIndex: 0,
    icon: null 
};

// [4] 초기화 함수
function init() {
    renderThemes();
    loadConfig(); 
    addInputListeners();
}

function renderThemes() {
    themes.forEach((theme, idx) => {
        const btn = document.createElement('div');
        btn.className = 'theme-btn';
        btn.style.background = theme.bg;
        btn.onclick = () => applyTheme(idx);
        els.themeList.appendChild(btn);
    });
}

function applyTheme(index) {
    currentConfig.themeIndex = index;
    const theme = themes[index];
    
    els.canvas.style.background = theme.bg;
    els.displayTitle.style.color = theme.text;
    els.displaySubtitle.style.color = theme.sub;
    els.displayAuthor.style.color = theme.sub;
    els.decoIcon.style.color = theme.text; 

    document.querySelectorAll('.theme-btn').forEach((b, i) => {
        if(i === index) b.classList.add('active');
        else b.classList.remove('active');
    });

    saveConfig();
}

// [5] 이벤트 리스너
function addInputListeners() {
    ['title', 'subtitle', 'author'].forEach(key => {
        els[key].addEventListener('input', (e) => {
            const targetId = 'display' + key.charAt(0).toUpperCase() + key.slice(1);
            document.getElementById(targetId).innerText = e.target.value;
            saveConfig();
        });
    });

    els.sizeSelect.addEventListener('change', (e) => {
        handleSizeChange(e.target.value);
        saveConfig();
    });

    [els.inputWidth, els.inputHeight].forEach(input => {
        input.addEventListener('input', () => {
            if(els.sizeSelect.value === 'custom') {
                updateCustomRatio(); 
            }
        });
        
        input.addEventListener('blur', function() {
            let val = parseInt(this.value);
            if(isNaN(val) || val < LIMITS.min) {
                this.value = LIMITS.min;
            } else if(val > LIMITS.max) {
                this.value = LIMITS.max;
            }
            updateCustomRatio();
            saveConfig();
        });
    });

    els.chkMockup.addEventListener('change', (e) => {
        if(els.sizeSelect.value === 'custom') {
            alert('직접 입력 모드에서는 가이드를 제공하지 않습니다.');
            e.target.checked = false;
            return;
        }
        if(e.target.checked) els.mockupOverlay.classList.remove('hidden');
        else els.mockupOverlay.classList.add('hidden');
    });

    els.btnRandomIcon.addEventListener('click', () => {
        const newIcon = icons[Math.floor(Math.random() * icons.length)];
        currentConfig.icon = newIcon;
        renderIcon();
        saveConfig();
    });

    els.btnRemoveIcon.addEventListener('click', () => {
        currentConfig.icon = null;
        renderIcon();
        saveConfig();
    });

    els.btnReset.addEventListener('click', () => {
        if(confirm("초기화 하시겠습니까?")) {
            els.title.value = DEFAULTS.title; els.displayTitle.innerText = DEFAULTS.title;
            els.subtitle.value = DEFAULTS.subtitle; els.displaySubtitle.innerText = DEFAULTS.subtitle;
            els.author.value = DEFAULTS.author; els.displayAuthor.innerText = DEFAULTS.author;
            els.sizeSelect.value = 'blog';
            handleSizeChange('blog');
            saveConfig();
        }
    });
}

function handleSizeChange(value) {
    els.canvas.className = 'thumbnail-canvas'; 
    els.canvas.style.aspectRatio = ''; 
    
    if (value === 'custom') {
        els.customInputArea.classList.remove('hidden');
        updateCustomRatio();
        els.guideText.innerText = "직접 입력 (가이드 없음)";
        els.chkMockup.checked = false;
        els.chkMockup.disabled = true;
        els.mockupOverlay.classList.add('hidden');
    } else {
        els.customInputArea.classList.add('hidden');
        els.canvas.classList.add(value + '-size');
        updateGuideText(value);
        els.chkMockup.disabled = false;
    }
}

function updateCustomRatio() {
    const w = els.inputWidth.value || DEFAULTS.width;
    const h = els.inputHeight.value || DEFAULTS.height;
    els.canvas.style.aspectRatio = `${w} / ${h}`;
}

function updateGuideText(size) {
    let text = "플랫폼별 가이드 보기";
    if(size === 'blog') text = "카톡 채팅방 노출 영역 보기 (중앙 1:1)";
    if(size === 'wide') text = "유튜브 UI 안전영역 보기";
    if(size === 'square') text = "인스타 여백 가이드 보기";
    els.guideText.innerText = text;
}

function renderIcon() {
    if(currentConfig.icon) {
        els.decoIcon.innerText = currentConfig.icon;
        els.decoIcon.classList.remove('hidden');
    } else {
        els.decoIcon.classList.add('hidden');
    }
}

function saveConfig() {
    const data = {
        title: els.title.value,
        subtitle: els.subtitle.value,
        author: els.author.value,
        size: els.sizeSelect.value,
        customW: els.inputWidth.value,
        customH: els.inputHeight.value,
        themeIndex: currentConfig.themeIndex,
        icon: currentConfig.icon
    };
    localStorage.setItem('typecover_config', JSON.stringify(data));
    els.saveStatus.style.opacity = 1;
    setTimeout(() => els.saveStatus.style.opacity = 0, 1000);
}

function loadConfig() {
    const saved = localStorage.getItem('typecover_config');
    if(saved) {
        const data = JSON.parse(saved);
        els.title.value = data.title; els.displayTitle.innerText = data.title;
        els.subtitle.value = data.subtitle; els.displaySubtitle.innerText = data.subtitle;
        els.author.value = data.author; els.displayAuthor.innerText = data.author;
        
        els.inputWidth.value = data.customW || DEFAULTS.width;
        els.inputHeight.value = data.customH || DEFAULTS.height;
        
        els.sizeSelect.value = data.size;
        handleSizeChange(data.size);
        applyTheme(data.themeIndex || 0);
        currentConfig.icon = data.icon;
        renderIcon();
    } else {
        applyTheme(0);
    }
}

window.openNotice = function(key) {
    els.noticeTitle.innerText = 
    key === 'update' ? '📢 업데이트 안내' : 
    key === 'custom' ? '📏 직접 입력 모드' : 
    key === 'basic'  ? '📄 안내사항' :
    key === 'kakao'  ? '💡 카카오톡 가이드' : '🔔 알림';
    // els.noticeTitle.innerText = key === 'update' ? '📢 업데이트 안내' : (key === 'custom' ? '📏 직접 입력 모드' : '💡 카카오톡 가이드');
    els.noticeBody.innerText = noticeContent[key];
    els.noticeModal.classList.remove('hidden');
};

window.closeNotice = function() {
    els.noticeModal.classList.add('hidden');
};

// [6] 핵심 수정: 다운로드 로직 (그림자 제거 & 리샘플링)
els.btnDownload.addEventListener('click', () => {
    els.loadingModal.classList.remove('hidden');
    const wasMockupChecked = els.chkMockup.checked;
    els.mockupOverlay.classList.add('hidden');

    // [1] 그림자 임시 제거 (테두리 문제 해결)
    els.canvas.style.boxShadow = 'none';

    // [2] 목표 사이즈 계산
    let finalWidth = 1200; // 기본값
    let finalHeight = 600;

    if(els.sizeSelect.value === 'custom') {
        finalWidth = parseInt(els.inputWidth.value) || 1200;
        finalHeight = parseInt(els.inputHeight.value) || 600;
    } else if(els.sizeSelect.value === 'wide') {
        finalHeight = 675; // 16:9
    } else if(els.sizeSelect.value === 'square') {
        finalWidth = 1200; finalHeight = 1200;
    }

    // [3] 렌더링용 임시 고해상도 사이즈 설정 (비율 유지)
    // 화면에 보이는 요소의 크기를 강제로 '1200px' 너비 기준으로 맞춥니다.
    // 그래야 폰트 크기(58px)가 딱 맞게 보입니다.
    const originalWidthStyle = els.canvas.style.width;
    const renderWidth = 1200; 
    els.canvas.style.width = renderWidth + "px";

    setTimeout(() => {
        html2canvas(els.canvas, {
            scale: 2, // 고해상도 캡처
            backgroundColor: null,
            useCORS: true
        }).then(canvas => {
            // [4] 리사이징 (원하는 사이즈로 줄이기)
            const finalCanvas = document.createElement('canvas');
            finalCanvas.width = finalWidth;
            finalCanvas.height = finalHeight;
            const ctx = finalCanvas.getContext('2d');
            
            // 고해상도 이미지를 사용자 지정 사이즈로 그려넣기 (부드럽게 축소됨)
            ctx.drawImage(canvas, 0, 0, finalWidth, finalHeight);

            const link = document.createElement('a');
            const filename = els.title.value.trim().replace(/\s+/g, '_') || 'thumbnail';
            link.download = `${filename}.png`;
            link.href = finalCanvas.toDataURL('image/png');
            link.click();

            // [5] 원상복구
            els.canvas.style.width = originalWidthStyle;
            els.canvas.style.boxShadow = ''; // 그림자 복구
            els.loadingModal.classList.add('hidden');
            if(wasMockupChecked) els.mockupOverlay.classList.remove('hidden');
        });
    }, 3000); // 렌더링 안정화 대기
});


init();





