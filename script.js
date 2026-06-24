// ==========================================
// ⚙️ streech 7 動作システム（音排除・安定版）
// ==========================================
(function() {
    // 🎬 読み込み完了時点で100%安全にタイマーを起動（フリーズ対策）
    document.addEventListener('DOMContentLoaded', () => {
        const loader = document.getElementById('loading-screen');
        setTimeout(() => {
            if (loader) {
                loader.classList.add('fade-out');
                setTimeout(() => {
                    loader.style.display = 'none';
                }, 400);
            }
        }, 2400); 
    });

    // ⚡ ターボ & FPS コントロール
    let isTurbo = false;
    const turboBtn = document.getElementById('turbo-btn');
    if (turboBtn) {
        turboBtn.addEventListener('click', () => {
            isTurbo = !isTurbo;
            turboBtn.classList.toggle('active', isTurbo);
        });
    }
    const fpsSlider = document.getElementById('fps-slider');
    const fpsDisplay = document.getElementById('fps-display');
    if (fpsSlider && fpsDisplay) {
        fpsSlider.addEventListener('input', (e) => { fpsDisplay.textContent = e.target.value + 'FPS'; });
    }

    // タブ開閉
    const closePaletteBtn = document.getElementById('close-palette-btn');
    const blockPalette = document.getElementById('block-palette');
    if (closePaletteBtn && blockPalette) {
        closePaletteBtn.addEventListener('click', () => {
            if (blockPalette.style.visibility === 'hidden') {
                blockPalette.style.visibility = 'visible'; blockPalette.style.opacity = '1'; closePaletteBtn.textContent = '✖';
            } else {
                blockPalette.style.visibility = 'hidden'; blockPalette.style.opacity = '0'; closePaletteBtn.textContent = '👁';
            }
        });
    }

    // キャラクター（tomeey）のステータス初期値
    let currentX = 0;
    let currentStretch = 55; 
    const actor = document.getElementById('stage-actor');
    const tomeeyBody = document.getElementById('tomeey-body-target');

    // 🧱 ブロック複製システム
    const workspace = document.getElementById('workspace');
    function bindBlockEvents(blockElement) {
        blockElement.addEventListener('click', () => {
            if (!workspace) return;
            const newBlock = blockElement.cloneNode(true);
            newBlock.addEventListener('click', (e) => { 
                e.stopPropagation(); 
                newBlock.remove(); 
            });
            workspace.appendChild(newBlock);
        });
    }
    document.querySelectorAll('#block-palette .streech-block').forEach(bindBlockEvents);

    // 🟩 実行ボタン連動（「ずっと」ループ対応）
    let foreverInterval = null;

    document.getElementById('green-flag').addEventListener('click', () => {
        clearInterval(foreverInterval); 

        const activeBlocks = workspace.querySelectorAll('.streech-block');
        if(activeBlocks.length === 0) {
            alert('ブロックを組み立てエリアに並べてから実行してね！');
            return;
        }

        let hasForever = false;
        activeBlocks.forEach(block => {
            if (block.getAttribute('data-type') === 'forever') hasForever = true;
        });

        function runCommands() {
            activeBlocks.forEach((block, index) => {
                setTimeout(() => {
                    const type = block.getAttribute('data-type');
                    
                    if (type === 'move') {
                        currentX += 20;
                        if(actor) actor.style.transform = `translateX(${currentX}px)`;
                    } else if (type === 'turn-angle') {
                        if(actor) actor.style.transform = `translateX(${currentX}px) rotate(90deg)`;
                    } else if (type === 'move-reset') {
                        currentX = 0;
                        if(actor) actor.style.transform = `translateX(0px) rotate(0deg)`;
                    } else if (type === 'stretch-change') {
                        currentStretch += 25;
                        if(tomeeyBody) tomeeyBody.style.height = currentStretch + 'px';
                    } else if (type === 'stretch-reset') {
                        currentStretch = 55;
                        if(tomeeyBody) tomeeyBody.style.height = currentStretch + 'px';
                    } else if (type === 'food-spawn') {
                        const foodArea = document.getElementById('food-stage-area');
                        if (foodArea) foodArea.innerHTML = '<div class="stage-apple"></div>';
                    } else if (type === 'food-freshness') {
                        const apple = document.querySelector('.stage-apple');
                        if (apple) {
                            alert('🍎【food First 診断】\nこのリンゴはとっても新鮮です！早く残さず食べよう！');
                        } else {
                            alert('❓ ステージに食べ物がありません。');
                        }
                    } else if (type === 'food-eat') {
                        const apple = document.querySelector('.stage-apple');
                        if (apple) {
                            currentX = 60; 
                            if(actor) actor.style.transform = `translateX(${currentX}px)`;
                            
                            setTimeout(() => {
                                currentStretch = 95; 
                                if(tomeeyBody) tomeeyBody.style.height = currentStretch + 'px';
                                
                                setTimeout(() => {
                                    if(apple) apple.remove();
                                    currentStretch = 55;
                                    if(tomeeyBody) tomeeyBody.style.height = currentStretch + 'px';
                                    alert('✨【SDGs達成！】\ntomeeyは首を伸ばして残さずキレイに食べました！フードロスゼロ！');
                                }, 300);
                            }, 250);
                        } else {
                            alert('❓ 食べるものがありません。まずは食べ物をだそう！');
                        }
                    }
                }, index * (isTurbo ? 50 : 200));
            });
        }

        if (hasForever) {
            const intervalSpeed = isTurbo ? 100 : (1000 / parseInt(fpsSlider.value));
            foreverInterval = setInterval(runCommands, activeBlocks.length * intervalSpeed);
        } else {
            runCommands();
        }
    });

    // 🛑 停止ボタンでリセット
    document.getElementById('stop-all').addEventListener('click', () => {
        clearInterval(foreverInterval);
        currentX = 0;
        currentStretch = 55;
        if(actor) actor.style.transform = 'translateX(0px) rotate(0deg)';
        if(tomeeyBody) tomeeyBody.style.height = '55px';
        const foodArea = document.getElementById('food-stage-area');
        if (foodArea) foodArea.innerHTML = '';
    });

    // 🍎 拡張機能「food First」
    const extBtn = document.getElementById('add-extension-btn');
    const palette = document.getElementById('block-palette');
    let isExtLoaded = false;

    if (extBtn && palette) {
        extBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (isExtLoaded) return;
            
            alert('🔋 拡張機能【food First】がロードされました！\n食べ物を大切にするためのシステムです。');

            const extHeader = document.createElement('p');
            extHeader.className = 'section-hint';
            extHeader.style.marginTop = '20px';
            extHeader.style.color = '#e67e22';
            extHeader.innerHTML = '🍎 拡張機能: food First';
            palette.appendChild(extHeader);

            const foodBlocks = [
                { type: 'food-spawn', text: 'ランダムに食べ物をだす' },
                { type: 'food-freshness', text: '食べ物の「新鮮さ」を調べる' },
                { type: 'food-eat', text: '残さずキレイに食べる' }
            ];

            foodBlocks.forEach(item => {
                const newBlock = document.createElement('div');
                newBlock.className = 'streech-block block-food-style';
                newBlock.setAttribute('data-type', item.type);
                newBlock.textContent = item.text;
                bindBlockEvents(newBlock);
                palette.appendChild(newBlock);
            });

            extBtn.textContent = '✅ food First 導入済み';
            extBtn.style.backgroundColor = '#27ae60';
            isExtLoaded = true;
        });
    }

    // 💾 データ保存 (.json)
    const saveBtn = document.getElementById('save-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const username = document.getElementById('username-input')?.value || 'streech';
            const currentBlocks = [];
            workspace.querySelectorAll('.streech-block').forEach(b => {
                currentBlocks.push({ type: b.getAttribute('data-type'), text: b.textContent.replace(' ✖', '') });
            });
            const streechData = { appName: "streech5", author: username, blocks: currentBlocks };
            const blob = new Blob([JSON.stringify(streechData, null, 2)], { type: 'application/json' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${username}_v7_project.json`;
            link.click();
        });
    }

    // 📁 データ読み込み (.json)
    const fileLoad = document.getElementById('file-load');
    if (fileLoad) {
        fileLoad.addEventListener('change', (event) => {
            const file = event.target.files; 
            if (!file || file.length === 0) return;

            const reader = new FileReader();
            reader.onload = (e) => {
                try {const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const loadedData = JSON.parse(e.target.result);
                    if (loadedData.appName === "streech5" && workspace) {
                        workspace.innerHTML = '';
                        document.getElementById('username-input').value = loadedData.author;
                        
                        // ⚡ 縦に見やすく、綺麗に繋がった復元ループ
                        loadedData.blocks.forEach(blockInfo => {
                            let colorClass = 'block-blue-style';
                            if (blockInfo.type.startsWith('stretch')) {
                                colorClass = 'block-purple-style';
                            }
                            if (blockInfo.type.startsWith('food')) {
                                colorClass = 'block-food-style';
                            }
                            if (blockInfo.type === 'forever') {
                                colorClass = 'block-orange-style';
                            }

                            const restoredBlock = document.createElement('div');
                            restoredBlock.className = 'streech-block ' + colorClass;
                            restoredBlock.setAttribute('data-type', blockInfo.type);
                            restoredBlock.textContent = blockInfo.text;
                            
                            restoredBlock.addEventListener('click', (ev) => { 
                                ev.stopPropagation(); 
                                restoredBlock.remove(); 
                            });
                            workspace.appendChild(restoredBlock);
                        });
                        alert('streech 7 プロジェクトを復元しました！');
                    }
                } catch (err) { 
                    alert('読み込みに失敗しました。'); 
                }
            };
            reader.readAsText(file);
            fileLoad.value = ''; 
        });
    }
})();

                    
