// VRChat World ID Copier - Content Script

(function() {
    'use strict';
    
    // ワールドIDを抽出する関数
    function extractWorldId(url = window.location.href) {
        const match = url.match(/\/world\/(wrld_[a-f0-9\-]+)/);
        return match ? match[1] : null;
    }
    
    // ワールド名を抽出する関数
    function extractWorldName() {
        // div[role="region"]の前にあるh2タグのtitle属性を探す
        const regionDivs = document.querySelectorAll('div[role="region"]');
        
        for (const regionDiv of regionDivs) {
            // 前の兄弟要素を遡ってh2タグを探す
            let currentElement = regionDiv.previousElementSibling;
            while (currentElement) {
                if (currentElement.tagName === 'H2' && currentElement.title) {
                    return currentElement.title;
                }
                currentElement = currentElement.previousElementSibling;
            }
            
            // 親要素の前の兄弟要素も確認
            let parentElement = regionDiv.parentElement;
            while (parentElement) {
                let siblingElement = parentElement.previousElementSibling;
                while (siblingElement) {
                    if (siblingElement.tagName === 'H2' && siblingElement.title) {
                        return siblingElement.title;
                    }
                    // h2タグが子要素にある場合も確認
                    const h2InSibling = siblingElement.querySelector('h2[title]');
                    if (h2InSibling) {
                        return h2InSibling.title;
                    }
                    siblingElement = siblingElement.previousElementSibling;
                }
                parentElement = parentElement.parentElement;
            }
        }
        
        // フォールバック: ページ内のh2[title]を検索
        const h2Elements = document.querySelectorAll('h2[title]');
        if (h2Elements.length > 0) {
            return h2Elements[0].title;
        }
        
        return null;
    }
    
    // クリップボードにテキストをコピーする関数
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('クリップボードへのコピーに失敗しました:', err);
            // フォールバック: 古いブラウザ対応
            try {
                const textArea = document.createElement('textarea');
                textArea.value = text;
                textArea.style.position = 'fixed';
                textArea.style.left = '-999999px';
                textArea.style.top = '-999999px';
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                const result = document.execCommand('copy');
                document.body.removeChild(textArea);
                return result;
            } catch (fallbackErr) {
                console.error('フォールバックコピーも失敗しました:', fallbackErr);
                return false;
            }
        }
    }
    
    // ワールドIDコピーボタンを作成する関数
    function createCopyIdButton() {
        const worldId = extractWorldId();
        if (!worldId) {
            console.log('ワールドIDが見つかりませんでした');
            return null;
        }
        
        const button = document.createElement('button');
        button.textContent = 'ID📋';
        button.title = `ワールドID: ${worldId}`;
        button.style.cssText = `
            margin-left: 8px;
            padding: 6px 10px;
            background-color: #1976d2;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: background-color 0.2s ease;
        `;
        
        // クリックイベント
        button.addEventListener('click', async () => {
            const success = await copyToClipboard(worldId);
            
            if (success) {
                // 成功フィードバック
                const originalText = button.textContent;
                const originalColor = button.style.backgroundColor;
                
                button.style.backgroundColor = '#4caf50';
                
                setTimeout(() => {
                    button.style.backgroundColor = originalColor;
                }, 2000);
            } else {
                // エラーフィードバック
                const originalText = button.textContent;
                const originalColor = button.style.backgroundColor;
                
                button.textContent = 'Error!';
                button.style.backgroundColor = '#f44336';
                
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.backgroundColor = originalColor;
                }, 2000);
            }
        });
        
        return button;
    }
    
    // ワールド名コピーボタンを作成する関数
    function createCopyNameButton() {
        const worldName = extractWorldName();
        if (!worldName) {
            console.log('ワールド名が見つかりませんでした');
            return null;
        }
        
        const button = document.createElement('button');
        button.textContent = 'Name📋';
        button.title = `ワールド名: ${worldName}`;
        button.style.cssText = `
            margin-left: 8px;
            padding: 6px 16px;
            background-color: #9c27b0;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
            transition: background-color 0.2s ease;
        `;
        
        // クリックイベント
        button.addEventListener('click', async () => {
            const success = await copyToClipboard(worldName);
            
            if (success) {
                // 成功フィードバック
                const originalText = button.textContent;
                const originalColor = button.style.backgroundColor;
                
                button.style.backgroundColor = '#4caf50';
                
                setTimeout(() => {
                    button.style.backgroundColor = originalColor;
                }, 2000);
            } else {
                // エラーフィードバック
                const originalText = button.textContent;
                const originalColor = button.style.backgroundColor;
                
                button.textContent = 'Error!';
                button.style.backgroundColor = '#f44336';
                
                setTimeout(() => {
                    button.textContent = originalText;
                    button.style.backgroundColor = originalColor;
                }, 2000);
            }
        });
        
        return button;
    }
    
    // 「Share This World」ボタンを探してその後ろにボタンを追加する関数
    function addCopyButtons() {
        // 既存のボタンがあるかチェック
        if (document.querySelector('#vrchat-world-id-copy-btn') || 
            document.querySelector('#vrchat-world-name-copy-btn')) {
            return;
        }
        
        // Share This Worldボタンを探す
        let shareButton = document.querySelector('button[title="Share This World"]');
        
        // フォールバック: テキスト内容で検索
        if (!shareButton) {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                if (btn.textContent?.includes('Share This World') || 
                    btn.title?.includes('Share This World') ||
                    btn.getAttribute('aria-label')?.includes('Share This World')) {
                    shareButton = btn;
                    break;
                }
            }
        }
        
        if (shareButton) {
            // ワールドIDコピーボタンを作成・追加
            const copyIdButton = createCopyIdButton();
            if (copyIdButton) {
                copyIdButton.id = 'vrchat-world-id-copy-btn';
                
                // ボタンを「Share This World」ボタンの後ろに挿入
                if (shareButton.parentNode) {
                    shareButton.parentNode.insertBefore(copyIdButton, shareButton.nextSibling);
                    //console.log('ワールドIDコピーボタンを追加しました');
                    
                    // ワールド名コピーボタンを作成・追加
                    const copyNameButton = createCopyNameButton();
                    if (copyNameButton) {
                        copyNameButton.id = 'vrchat-world-name-copy-btn';
                        
                        // IDコピーボタンの後ろに挿入
                        shareButton.parentNode.insertBefore(copyNameButton, copyIdButton.nextSibling);
                        //console.log('ワールド名コピーボタンを追加しました');
                    }
                }
            }
        } else {
            //console.log('Share This Worldボタンが見つかりませんでした');
/*
            // フォールバック: ページの適当な場所にボタンを追加
            const worldId = extractWorldId();
            const worldName = extractWorldName();
            
            if (worldId || worldName) {
                let topPosition = 20;
                
                // ワールドIDボタン
                if (worldId) {
                    const copyIdButton = createCopyIdButton();
                    if (copyIdButton) {
                        copyIdButton.id = 'vrchat-world-id-copy-btn';
                        copyIdButton.style.cssText += `
                            position: fixed;
                            top: ${topPosition}px;
                            right: 20px;
                            z-index: 9999;
                            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                        `;
                        document.body.appendChild(copyIdButton);
                        //console.log('フォールバック位置にワールドIDコピーボタンを追加しました');
                        topPosition += 50;
                    }
                }
                
                // ワールド名ボタン
                if (worldName) {
                    const copyNameButton = createCopyNameButton();
                    if (copyNameButton) {
                        copyNameButton.id = 'vrchat-world-name-copy-btn';
                        copyNameButton.style.cssText += `
                            position: fixed;
                            top: ${topPosition}px;
                            right: 20px;
                            z-index: 9999;
                            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                        `;
                        document.body.appendChild(copyNameButton);
                        //console.log('フォールバック位置にワールド名コピーボタンを追加しました');
                    }
                }
            }
*/
        }
    }
    

    // 要素が現れるまで待機する関数
    function waitForElement(selector, timeout = 10000) {
        return new Promise((resolve) => {
            const existing = document.querySelector(selector);
            if (existing) {
                resolve(existing);
                return;
            }
            
            const observer = new MutationObserver(() => {
                const el = document.querySelector(selector);
                if (el) {
                    observer.disconnect();
                    resolve(el);
                }
            });
            
            observer.observe(document.body, { childList: true, subtree: true });
            
            setTimeout(() => {
                observer.disconnect();
                resolve(null);
            }, timeout);
        });
    }

    // 初期化
    async function init() {
        // ワールドページなら処理実行
        if (window.location.href.includes('vrchat.com/home/world/')) {
            await waitForElement('button[title="Share This World"]');
            addCopyButtons();
        }
        
        // ブラウザの戻る/進むボタン対応
        window.addEventListener('popstate', onUrlChange);
                
        // ワールドリンクのクリックを監視
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href*="/home/world/"]');
            if (link) {
                // ページ遷移後に処理
                setTimeout(onUrlChange, 100);
            }
        }, true);
    }
    
    // URL変更時の処理
    async function onUrlChange() {
        const currentUrl = window.location.href;
        
        // 既存のボタンを削除
        document.querySelector('#vrchat-world-id-copy-btn')?.remove();
        document.querySelector('#vrchat-world-name-copy-btn')?.remove();
        
        if (currentUrl.includes('vrchat.com/home/world/')) {
            await waitForElement('button[title="Share This World"]');
            addCopyButtons();
        }
    }
    
    // 拡張機能の初期化
    init();
    
    // ポップアップからのメッセージに応答
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'getWorldInfo') {
            sendResponse({
                worldId: extractWorldId(),
                worldName: extractWorldName()
            });
        }
        return true;
    });
    
})();
