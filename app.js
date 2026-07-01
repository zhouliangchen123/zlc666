const API_KEY = 'sk-ws-H.RXHYLDX.iCkX.MEUCIBzcHXOsR84bO2ReS7WjM9G9QXkpfWQtdsJgsTSjU_1vAiEA7zXkuCmnESXAmqsE3RfvGyuR3-cMo3zM5dnBrtXNMS8';
const API_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const MODEL_NAME = 'qwen-turbo';

let chatHistory = [];
let isLoading = false;

const regions = [
    { name: '北京', timezone: 'Asia/Shanghai', flag: '🇨🇳' },
    { name: '上海', timezone: 'Asia/Shanghai', flag: '🇨🇳' },
    { name: '东京', timezone: 'Asia/Tokyo', flag: '🇯🇵' },
    { name: '纽约', timezone: 'America/New_York', flag: '🇺🇸' },
    { name: '伦敦', timezone: 'Europe/London', flag: '🇬🇧' },
    { name: '巴黎', timezone: 'Europe/Paris', flag: '🇫🇷' },
    { name: '悉尼', timezone: 'Australia/Sydney', flag: '🇦🇺' },
    { name: '迪拜', timezone: 'Asia/Dubai', flag: '🇦🇪' },
    { name: '新加坡', timezone: 'Asia/Singapore', flag: '🇸🇬' },
    { name: '莫斯科', timezone: 'Europe/Moscow', flag: '🇷🇺' },
    { name: '洛杉矶', timezone: 'America/Los_Angeles', flag: '🇺🇸' },
    { name: '香港', timezone: 'Asia/Hong_Kong', flag: '🇭🇰' },
];

function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

function handleKeydown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function scrollToBottom() {
    const container = document.getElementById('chatContainer');
    setTimeout(() => {
        container.scrollTop = container.scrollHeight;
    }, 100);
}

function formatTime(date) {
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function addMessage(text, isUser) {
    const container = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message-bubble message-${isUser ? 'user' : 'bot'}`;
    
    const time = formatTime(new Date());
    const contentHtml = isUser ? escapeHtml(text) : renderMarkdown(text);
    
    messageDiv.innerHTML = `
        <div class="message-content">${contentHtml}</div>
        <div class="message-time">${time}</div>
    `;
    
    container.appendChild(messageDiv);
    scrollToBottom();
    
    chatHistory.push({
        role: isUser ? 'user' : 'assistant',
        content: text,
        timestamp: new Date().toISOString()
    });
    
    saveChatHistory();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderMarkdown(text) {
    if (typeof marked === 'undefined') {
        return escapeHtml(text);
    }
    try {
        return marked.parse(text);
    } catch (e) {
        return escapeHtml(text);
    }
}

async function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();
    
    if (!text || isLoading) return;
    
    input.value = '';
    input.style.height = 'auto';
    
    addMessage(text, true);
    showLoading(true);
    
    try {
        const messages = [];
        
        const systemPrompt = `你是一个智能对话助手，由通义千问驱动。请遵循以下规则：
1. 回答问题时要准确、友好、有帮助
2. 当用户询问时间时，优先使用实时时间信息
3. 支持多轮对话，保持上下文连贯性
4. 回答要简洁明了，避免冗长
5. 如果不知道答案，要诚实告知，不要编造

当前时间：${new Date().toLocaleString('zh-CN')}`;
        
        messages.push({ role: 'system', content: systemPrompt });
        
        chatHistory.slice(-10).forEach(item => {
            messages.push({
                role: item.role,
                content: item.content
            });
        });
        
        messages.push({ role: 'user', content: text });

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: messages,
                temperature: 0.7,
                max_tokens: 2048,
                top_p: 0.9
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API请求失败，状态码: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.choices && data.choices.length > 0) {
            addMessage(data.choices[0].message.content, false);
        } else {
            addMessage('抱歉，我暂时无法回答这个问题。请稍后再试。', false);
            console.error('API Error:', data);
        }
    } catch (error) {
        console.error('Error:', error);
        let errorMsg = '网络连接出现问题，请检查网络。';
        if (error.message.includes('CORS') || error.message.includes('跨域')) {
            errorMsg = '跨域访问被阻止，请使用本地服务器打开（如 python -m http.server）';
        }
        addMessage(errorMsg, false);
    } finally {
        showLoading(false);
    }
}

function sendQuickMessage(message) {
    document.getElementById('messageInput').value = message;
    sendMessage();
}

function clearChat() {
    const container = document.getElementById('chatContainer');
    container.innerHTML = `
        <div class="welcome-message">
            <div class="welcome-icon">
                <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="32" cy="32" r="28" fill="#f0f0f0"/>
                    <path d="M20 40h24v-4H20v4zm0-8h24v-4H20v4z" fill="#6366f1"/>
                    <circle cx="24" cy="24" r="3" fill="#6366f1"/>
                    <circle cx="40" cy="24" r="3" fill="#6366f1"/>
                </svg>
            </div>
            <h2>你好！我是智能对话助手</h2>
            <p>我可以回答你的问题，还能查询各地区的当前时间</p>
            <div class="quick-actions">
                <button onclick="sendQuickMessage('今天天气怎么样？')">🌤️ 问天气</button>
                <button onclick="sendQuickMessage('当前北京时间')">⏰ 查时间</button>
                <button onclick="sendQuickMessage('给我讲个笑话')">😄 讲笑话</button>
            </div>
        </div>
    `;
    chatHistory = [];
    localStorage.removeItem('chatHistory');
}

function showLoading(show) {
    isLoading = show;
    const overlay = document.getElementById('loadingOverlay');
    const sendBtn = document.getElementById('sendBtn');
    
    if (show) {
        overlay.classList.add('active');
        sendBtn.disabled = true;
    } else {
        overlay.classList.remove('active');
        sendBtn.disabled = false;
    }
}

function showTimeInfo() {
    const modal = document.getElementById('timeModal');
    const timeList = document.getElementById('timeList');
    
    timeList.innerHTML = '';
    
    const now = new Date();
    
    regions.forEach(region => {
        const timeString = now.toLocaleString('zh-CN', {
            timeZone: region.timezone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });
        
        const dateString = now.toLocaleDateString('zh-CN', {
            timeZone: region.timezone,
            month: 'long',
            day: 'numeric',
            weekday: 'short'
        });
        
        const timeItem = document.createElement('div');
        timeItem.className = 'time-item';
        timeItem.innerHTML = `
            <div>
                <div class="time-location">${region.flag} ${region.name}</div>
                <div class="time-date">${dateString}</div>
            </div>
            <div class="time-value">${timeString}</div>
        `;
        timeList.appendChild(timeItem);
    });
    
    modal.classList.add('active');
    
    const updateTimes = setInterval(() => {
        if (!modal.classList.contains('active')) {
            clearInterval(updateTimes);
            return;
        }
        
        const now = new Date();
        const items = timeList.querySelectorAll('.time-item');
        
        regions.forEach((region, index) => {
            const timeString = now.toLocaleString('zh-CN', {
                timeZone: region.timezone,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            });
            
            const dateString = now.toLocaleDateString('zh-CN', {
                timeZone: region.timezone,
                month: 'long',
                day: 'numeric',
                weekday: 'short'
            });
            
            if (items[index]) {
                items[index].querySelector('.time-value').textContent = timeString;
                items[index].querySelector('.time-date').textContent = dateString;
            }
        });
    }, 1000);
}

function closeTimeModal() {
    const modal = document.getElementById('timeModal');
    modal.classList.remove('active');
}

function saveChatHistory() {
    try {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    } catch (e) {
        console.error('Failed to save chat history:', e);
    }
}

function loadChatHistory() {
    try {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            chatHistory = JSON.parse(saved);
            const container = document.getElementById('chatContainer');
            container.innerHTML = '';
            
            chatHistory.forEach(msg => {
                addMessage(msg.content, msg.role === 'user');
            });
        }
    } catch (e) {
        console.error('Failed to load chat history:', e);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    loadChatHistory();
    
    document.addEventListener('click', (e) => {
        const modal = document.getElementById('timeModal');
        if (!modal.contains(e.target) && !e.target.closest('.time-button')) {
            modal.classList.remove('active');
        }
    });
});