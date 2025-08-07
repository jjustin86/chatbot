(function() {
    'use strict';

    // Global configuration
    let config = {
        botId: null,
        position: 'bottom-right',
        primaryColor: '#2563eb',
        language: 'auto',
        showTimestamp: true,
        enableTyping: true,
        customCSS: '',
        baseURL: window.location.origin
    };

    // State management
    let isOpen = false;
    let messages = [];
    let sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    let eventListeners = {};

    // Language detection
    const detectLanguage = () => {
        if (config.language !== 'auto') return config.language;
        
        const browserLang = navigator.language || navigator.userLanguage;
        if (browserLang.startsWith('ms') || browserLang.startsWith('may')) return 'ms';
        if (browserLang.startsWith('zh') || browserLang.startsWith('cn')) return 'zh';
        return 'en';
    };

    // Utility functions
    const createElement = (tag, attributes = {}, children = []) => {
        const element = document.createElement(tag);
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'innerHTML') {
                element.innerHTML = value;
            } else if (key.startsWith('on')) {
                element.addEventListener(key.substring(2).toLowerCase(), value);
            } else {
                element.setAttribute(key, value);
            }
        });
        children.forEach(child => {
            if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child));
            } else {
                element.appendChild(child);
            }
        });
        return element;
    };

    const addMessage = (content, sender, timestamp = new Date()) => {
        const message = {
            id: Date.now().toString() + Math.random(),
            content,
            sender,
            timestamp
        };
        messages.push(message);
        renderMessages();
        scrollToBottom();
        
        // Emit event
        emitEvent(sender === 'user' ? 'message' : 'response', {
            message: content,
            response: content,
            timestamp,
            sessionId
        });
    };

    const scrollToBottom = () => {
        const messagesContainer = document.querySelector('#chatbot-messages');
        if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    };

    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // API communication
    const sendChatMessage = async (message) => {
        try {
            const response = await fetch(`${config.baseURL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    botId: config.botId,
                    message,
                    language: detectLanguage(),
                    sessionId
                })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            return data.response;
        } catch (error) {
            console.error('Chat API error:', error);
            return getErrorMessage();
        }
    };

    const getErrorMessage = () => {
        const lang = detectLanguage();
        const errorMessages = {
            en: "I'm sorry, I'm having trouble responding right now. Please try again later.",
            ms: "Maaf, saya menghadapi masalah untuk membalas sekarang. Sila cuba lagi kemudian.",
            zh: "抱歉，我现在无法回复。请稍后再试。"
        };
        return errorMessages[lang] || errorMessages.en;
    };

    // Event system
    const emitEvent = (eventName, data) => {
        if (eventListeners[eventName]) {
            eventListeners[eventName].forEach(callback => callback(data));
        }
    };

    // UI rendering
    const createStyles = () => {
        const styles = `
            #chatbot-widget {
                position: fixed;
                z-index: 9999;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
                ${getPositionStyles()}
            }

            #chatbot-trigger {
                width: 56px;
                height: 56px;
                border-radius: 50%;
                background-color: ${config.primaryColor};
                border: none;
                cursor: pointer;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
                position: relative;
            }

            #chatbot-trigger:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            }

            #chatbot-trigger svg {
                width: 24px;
                height: 24px;
                fill: white;
            }

            #chatbot-notification {
                position: absolute;
                top: -4px;
                right: -4px;
                background-color: #ef4444;
                color: white;
                border-radius: 50%;
                width: 20px;
                height: 20px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                font-weight: bold;
            }

            #chatbot-window {
                position: absolute;
                ${getWindowPositionStyles()}
                width: 320px;
                height: 400px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
                border: 1px solid #e5e7eb;
                display: flex;
                flex-direction: column;
                overflow: hidden;
                transform-origin: ${getTransformOrigin()};
                transition: opacity 0.2s ease, transform 0.2s ease;
            }

            #chatbot-window.hidden {
                opacity: 0;
                transform: scale(0.95);
                pointer-events: none;
            }

            #chatbot-header {
                background-color: ${config.primaryColor};
                color: white;
                padding: 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            #chatbot-header-info {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            #chatbot-avatar {
                width: 32px;
                height: 32px;
                background-color: rgba(255, 255, 255, 0.2);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            #chatbot-avatar svg {
                width: 18px;
                height: 18px;
                fill: white;
            }

            #chatbot-title {
                font-weight: 600;
                font-size: 14px;
                margin: 0;
            }

            #chatbot-subtitle {
                font-size: 12px;
                opacity: 0.8;
                margin: 0;
            }

            #chatbot-close {
                background: none;
                border: none;
                color: rgba(255, 255, 255, 0.8);
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                transition: color 0.2s ease, background-color 0.2s ease;
            }

            #chatbot-close:hover {
                color: white;
                background-color: rgba(255, 255, 255, 0.1);
            }

            #chatbot-close svg {
                width: 16px;
                height: 16px;
                fill: currentColor;
            }

            #chatbot-language-selector {
                background-color: #f9fafb;
                padding: 8px 16px;
                border-bottom: 1px solid #e5e7eb;
            }

            #chatbot-language-select {
                background: transparent;
                border: none;
                font-size: 12px;
                color: #6b7280;
                outline: none;
                cursor: pointer;
            }

            #chatbot-messages {
                flex: 1;
                padding: 16px;
                overflow-y: auto;
                background-color: #f9fafb;
                display: flex;
                flex-direction: column;
                gap: 16px;
            }

            .chatbot-message {
                display: flex;
                align-items: flex-start;
                gap: 8px;
            }

            .chatbot-message.user {
                justify-content: flex-end;
            }

            .chatbot-message-avatar {
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }

            .chatbot-message.bot .chatbot-message-avatar {
                background-color: ${config.primaryColor};
            }

            .chatbot-message.user .chatbot-message-avatar {
                background-color: #6b7280;
            }

            .chatbot-message-avatar svg {
                width: 12px;
                height: 12px;
                fill: white;
            }

            .chatbot-message-content {
                background: white;
                border-radius: 12px;
                padding: 12px;
                max-width: 240px;
                box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
            }

            .chatbot-message.user .chatbot-message-content {
                background-color: ${config.primaryColor};
                color: white;
            }

            .chatbot-message-text {
                font-size: 14px;
                line-height: 1.4;
                margin: 0;
            }

            .chatbot-message-time {
                font-size: 11px;
                opacity: 0.7;
                margin-top: 4px;
                margin-bottom: 0;
            }

            .chatbot-typing {
                display: flex;
                align-items: flex-start;
                gap: 8px;
            }

            .chatbot-typing-content {
                background: white;
                border-radius: 12px;
                padding: 12px;
                box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
            }

            .chatbot-typing-dots {
                display: flex;
                gap: 4px;
            }

            .chatbot-typing-dot {
                width: 8px;
                height: 8px;
                background-color: #9ca3af;
                border-radius: 50%;
                animation: chatbot-typing-pulse 1.4s infinite;
            }

            .chatbot-typing-dot:nth-child(2) {
                animation-delay: 0.2s;
            }

            .chatbot-typing-dot:nth-child(3) {
                animation-delay: 0.4s;
            }

            @keyframes chatbot-typing-pulse {
                0%, 60%, 100% {
                    opacity: 0.4;
                    transform: scale(1);
                }
                30% {
                    opacity: 1;
                    transform: scale(1.1);
                }
            }

            #chatbot-input-container {
                padding: 16px;
                border-top: 1px solid #e5e7eb;
                background: white;
                display: flex;
                gap: 8px;
                align-items: flex-end;
            }

            #chatbot-input {
                flex: 1;
                border: 1px solid #d1d5db;
                border-radius: 20px;
                padding: 8px 16px;
                font-size: 14px;
                outline: none;
                resize: none;
                min-height: 36px;
                max-height: 100px;
                font-family: inherit;
                transition: border-color 0.2s ease;
            }

            #chatbot-input:focus {
                border-color: ${config.primaryColor};
                box-shadow: 0 0 0 2px ${config.primaryColor}20;
            }

            #chatbot-send {
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background-color: ${config.primaryColor};
                border: none;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s ease, transform 0.1s ease;
                flex-shrink: 0;
            }

            #chatbot-send:hover {
                background-color: ${config.primaryColor}dd;
            }

            #chatbot-send:active {
                transform: scale(0.95);
            }

            #chatbot-send:disabled {
                background-color: #9ca3af;
                cursor: not-allowed;
                transform: none;
            }

            #chatbot-send svg {
                width: 16px;
                height: 16px;
                fill: white;
            }

            @media (max-width: 480px) {
                #chatbot-window {
                    width: 100vw;
                    height: 100vh;
                    border-radius: 0;
                    top: 0 !important;
                    right: 0 !important;
                    bottom: 0 !important;
                    left: 0 !important;
                }
            }

            ${config.customCSS}
        `;

        let styleElement = document.getElementById('chatbot-styles');
        if (!styleElement) {
            styleElement = createElement('style', { id: 'chatbot-styles' });
            document.head.appendChild(styleElement);
        }
        styleElement.textContent = styles;
    };

    const getPositionStyles = () => {
        const positions = {
            'bottom-right': 'bottom: 24px; right: 24px;',
            'bottom-left': 'bottom: 24px; left: 24px;',
            'top-right': 'top: 24px; right: 24px;',
            'top-left': 'top: 24px; left: 24px;'
        };
        return positions[config.position] || positions['bottom-right'];
    };

    const getWindowPositionStyles = () => {
        const positions = {
            'bottom-right': 'bottom: 70px; right: 0;',
            'bottom-left': 'bottom: 70px; left: 0;',
            'top-right': 'top: 70px; right: 0;',
            'top-left': 'top: 70px; left: 0;'
        };
        return positions[config.position] || positions['bottom-right'];
    };

    const getTransformOrigin = () => {
        const origins = {
            'bottom-right': 'bottom right',
            'bottom-left': 'bottom left',
            'top-right': 'top right',
            'top-left': 'top left'
        };
        return origins[config.position] || origins['bottom-right'];
    };

    const createWidget = () => {
        const widget = createElement('div', { id: 'chatbot-widget' }, [
            createElement('button', {
                id: 'chatbot-trigger',
                onClick: toggleChat
            }, [
                createElement('div', { innerHTML: getMessageIcon() }),
                createElement('div', {
                    id: 'chatbot-notification',
                    innerHTML: '1',
                    style: 'display: none;'
                })
            ]),
            createElement('div', {
                id: 'chatbot-window',
                className: 'hidden'
            }, [
                createElement('div', { id: 'chatbot-header' }, [
                    createElement('div', { id: 'chatbot-header-info' }, [
                        createElement('div', { id: 'chatbot-avatar' }, [
                            createElement('div', { innerHTML: getBotIcon() })
                        ]),
                        createElement('div', {}, [
                            createElement('div', {
                                id: 'chatbot-title',
                                innerHTML: 'Customer Support'
                            }),
                            createElement('div', {
                                id: 'chatbot-subtitle',
                                innerHTML: 'Usually replies instantly'
                            })
                        ])
                    ]),
                    createElement('button', {
                        id: 'chatbot-close',
                        onClick: closeChat
                    }, [
                        createElement('div', { innerHTML: getCloseIcon() })
                    ])
                ]),
                createElement('div', { id: 'chatbot-language-selector' }, [
                    createElement('select', {
                        id: 'chatbot-language-select',
                        onChange: handleLanguageChange
                    }, [
                        createElement('option', { value: 'en', innerHTML: 'English' }),
                        createElement('option', { value: 'ms', innerHTML: 'Bahasa Melayu' }),
                        createElement('option', { value: 'zh', innerHTML: '中文' })
                    ])
                ]),
                createElement('div', { id: 'chatbot-messages' }),
                createElement('div', { id: 'chatbot-input-container' }, [
                    createElement('textarea', {
                        id: 'chatbot-input',
                        placeholder: 'Type your message...',
                        rows: '1',
                        onKeyPress: handleInputKeyPress,
                        onInput: handleInputResize
                    }),
                    createElement('button', {
                        id: 'chatbot-send',
                        onClick: sendMessage
                    }, [
                        createElement('div', { innerHTML: getSendIcon() })
                    ])
                ])
            ])
        ]);

        return widget;
    };

    const renderMessages = () => {
        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        messagesContainer.innerHTML = '';

        messages.forEach(message => {
            const messageElement = createElement('div', {
                className: `chatbot-message ${message.sender}`
            }, [
                ...(message.sender === 'bot' ? [
                    createElement('div', { className: 'chatbot-message-avatar' }, [
                        createElement('div', { innerHTML: getBotIcon() })
                    ])
                ] : []),
                createElement('div', { className: 'chatbot-message-content' }, [
                    createElement('p', {
                        className: 'chatbot-message-text',
                        innerHTML: message.content
                    }),
                    ...(config.showTimestamp ? [
                        createElement('p', {
                            className: 'chatbot-message-time',
                            innerHTML: formatTime(message.timestamp)
                        })
                    ] : [])
                ]),
                ...(message.sender === 'user' ? [
                    createElement('div', { className: 'chatbot-message-avatar' }, [
                        createElement('div', { innerHTML: getUserIcon() })
                    ])
                ] : [])
            ]);

            messagesContainer.appendChild(messageElement);
        });
    };

    const showTypingIndicator = () => {
        if (!config.enableTyping) return;

        const messagesContainer = document.getElementById('chatbot-messages');
        if (!messagesContainer) return;

        const typingElement = createElement('div', {
            id: 'chatbot-typing-indicator',
            className: 'chatbot-typing'
        }, [
            createElement('div', { className: 'chatbot-message-avatar' }, [
                createElement('div', { innerHTML: getBotIcon() })
            ]),
            createElement('div', { className: 'chatbot-typing-content' }, [
                createElement('div', { className: 'chatbot-typing-dots' }, [
                    createElement('div', { className: 'chatbot-typing-dot' }),
                    createElement('div', { className: 'chatbot-typing-dot' }),
                    createElement('div', { className: 'chatbot-typing-dot' })
                ])
            ])
        ]);

        messagesContainer.appendChild(typingElement);
        scrollToBottom();
    };

    const hideTypingIndicator = () => {
        const typingElement = document.getElementById('chatbot-typing-indicator');
        if (typingElement) {
            typingElement.remove();
        }
    };

    // Event handlers
    const toggleChat = () => {
        if (isOpen) {
            closeChat();
        } else {
            openChat();
        }
    };

    const openChat = () => {
        isOpen = true;
        const window = document.getElementById('chatbot-window');
        const trigger = document.getElementById('chatbot-trigger');
        const notification = document.getElementById('chatbot-notification');
        
        if (window) {
            window.classList.remove('hidden');
        }
        if (trigger) {
            trigger.innerHTML = `<div>${getCloseIcon()}</div>`;
        }
        if (notification) {
            notification.style.display = 'none';
        }

        // Focus input
        setTimeout(() => {
            const input = document.getElementById('chatbot-input');
            if (input) input.focus();
        }, 100);
    };

    const closeChat = () => {
        isOpen = false;
        const window = document.getElementById('chatbot-window');
        const trigger = document.getElementById('chatbot-trigger');
        
        if (window) {
            window.classList.add('hidden');
        }
        if (trigger) {
            trigger.innerHTML = `<div>${getMessageIcon()}</div>`;
        }
    };

    const handleLanguageChange = (event) => {
        config.language = event.target.value;
        // Update placeholder text
        const input = document.getElementById('chatbot-input');
        if (input) {
            const placeholders = {
                en: 'Type your message...',
                ms: 'Taip mesej anda...',
                zh: '输入您的消息...'
            };
            input.placeholder = placeholders[config.language] || placeholders.en;
        }
    };

    const handleInputKeyPress = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    };

    const handleInputResize = (event) => {
        const input = event.target;
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 100) + 'px';
    };

    const sendMessage = async () => {
        const input = document.getElementById('chatbot-input');
        const sendButton = document.getElementById('chatbot-send');
        
        if (!input || !input.value.trim()) return;

        const message = input.value.trim();
        input.value = '';
        input.style.height = 'auto';

        // Disable input and button
        input.disabled = true;
        sendButton.disabled = true;

        // Add user message
        addMessage(message, 'user');

        // Show typing indicator
        showTypingIndicator();

        try {
            // Send to API
            const response = await sendChatMessage(message);
            
            // Hide typing indicator
            hideTypingIndicator();
            
            // Add bot response
            addMessage(response, 'bot');
        } catch (error) {
            hideTypingIndicator();
            addMessage(getErrorMessage(), 'bot');
        } finally {
            // Re-enable input and button
            input.disabled = false;
            sendButton.disabled = false;
            input.focus();
        }
    };

    // Icons
    const getMessageIcon = () => {
        return `<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`;
    };

    const getBotIcon = () => {
        return `<svg viewBox="0 0 24 24"><path d="M12 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 14c-2.7 0-5.8 1.29-6 2.01h12c-.22-.72-3.31-2.01-6-2.01z"/><circle cx="12" cy="8" r="4"/></svg>`;
    };

    const getUserIcon = () => {
        return `<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;
    };

    const getCloseIcon = () => {
        return `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
    };

    const getSendIcon = () => {
        return `<svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;
    };

    // Public API
    const ChatBotWidget = {
        init: (userConfig = {}) => {
            // Merge user config with defaults
            config = { ...config, ...userConfig };

            if (!config.botId) {
                console.error('ChatBotWidget: botId is required');
                return;
            }

            // Create and inject widget
            const existingWidget = document.getElementById('chatbot-widget');
            if (existingWidget) {
                existingWidget.remove();
            }

            createStyles();
            const widget = createWidget();
            document.body.appendChild(widget);

            // Set initial language
            const languageSelect = document.getElementById('chatbot-language-select');
            if (languageSelect) {
                languageSelect.value = detectLanguage();
            }

            // Add welcome message
            const welcomeMessages = {
                en: "Hello! How can I help you today?",
                ms: "Halo! Bagaimana saya boleh membantu anda hari ini?",
                zh: "您好！我今天可以为您做些什么？"
            };
            const lang = detectLanguage();
            addMessage(welcomeMessages[lang] || welcomeMessages.en, 'bot');

            console.log('ChatBotWidget initialized successfully');
        },

        open: () => {
            openChat();
        },

        close: () => {
            closeChat();
        },

        on: (event, callback) => {
            if (!eventListeners[event]) {
                eventListeners[event] = [];
            }
            eventListeners[event].push(callback);
        },

        off: (event, callback) => {
            if (eventListeners[event]) {
                eventListeners[event] = eventListeners[event].filter(cb => cb !== callback);
            }
        },

        sendMessage: (message) => {
            if (typeof message === 'string' && message.trim()) {
                addMessage(message.trim(), 'user');
                sendChatMessage(message.trim()).then(response => {
                    addMessage(response, 'bot');
                });
            }
        },

        destroy: () => {
            const widget = document.getElementById('chatbot-widget');
            const styles = document.getElementById('chatbot-styles');
            if (widget) widget.remove();
            if (styles) styles.remove();
            messages = [];
            eventListeners = {};
            isOpen = false;
        }
    };

    // Expose to global scope
    window.ChatBotWidget = ChatBotWidget;

    // Auto-initialize if config is provided in script tag
    const script = document.currentScript;
    if (script && script.dataset.config) {
        try {
            const autoConfig = JSON.parse(script.dataset.config);
            ChatBotWidget.init(autoConfig);
        } catch (error) {
            console.error('ChatBotWidget: Invalid auto-config JSON');
        }
    }

})();
