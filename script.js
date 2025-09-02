class DiscordRPCManager {
    constructor() {
        this.config = {
            name: 'Mon Application Custom',
            details: 'En cours de développement...',
            state: 'Travaille sur un projet',
            type: 'PLAYING',
            platform: 'desktop',
            partySize: null,
            partyMax: null,
            largeImageUrl: '',
            largeImageText: '',
            smallImageUrl: '',
            smallImageText: '',
            button1Text: '',
            button1Url: '',
            button2Text: '',
            button2Url: '',
            timeValue: '',
            twitchUrl: '',
            token: ''
        };

        this.platformIcons = {
            desktop: '💻',
            xbox: '🎮',
            ps5: '🎯'
        };

        this.activityTypes = {
            PLAYING: '🎮 Joue à',
            STREAMING: '📺 Stream',
            LISTENING: '🎵 Écoute',
            WATCHING: '👀 Regarde',
            COMPETING: '🏆 En compétition'
        };

        this.initializeEventListeners();
        this.updatePreview();
    }

    initializeEventListeners() {
        const inputs = [
            'discordToken', 'appName', 'details', 'state', 'activityType',
            'platform', 'partySize', 'partyMax', 'largeImageUrl', 'largeImageText',
            'smallImageUrl', 'smallImageText', 'button1Text', 'button1Url',
            'button2Text', 'button2Url', 'timeValue', 'twitchUrl'
        ];

        inputs.forEach(inputId => {
            const element = document.getElementById(inputId);
            if (element) {
                element.addEventListener('input', (e) => this.handleInputChange(inputId, e.target.value));
                element.addEventListener('change', (e) => this.handleInputChange(inputId, e.target.value));
            }
        });

        document.getElementById('saveConfig')?.addEventListener('click', () => this.saveConfiguration());
        document.getElementById('resetConfig')?.addEventListener('click', () => this.resetConfiguration());
        document.getElementById('applyRpc')?.addEventListener('click', () => this.applyRPC());

        this.loadConfiguration();
    }

    handleInputChange(field, value) {
        const fieldMapping = {
            discordToken: 'token',
            appName: 'name',
            details: 'details',
            state: 'state',
            activityType: 'type',
            platform: 'platform',
            partySize: 'partySize',
            partyMax: 'partyMax',
            largeImageUrl: 'largeImageUrl',
            largeImageText: 'largeImageText',
            smallImageUrl: 'smallImageUrl',
            smallImageText: 'smallImageText',
            button1Text: 'button1Text',
            button1Url: 'button1Url',
            button2Text: 'button2Text',
            button2Url: 'button2Url',
            timeValue: 'timeValue',
            twitchUrl: 'twitchUrl'
        };

        const configField = fieldMapping[field];
        if (configField) {
            if (['partySize', 'partyMax'].includes(configField)) {
                this.config[configField] = value ? parseInt(value) : null;
            } else {
                this.config[configField] = value;
            }

            this.updatePreview();
            this.validateConfiguration();
        }
    }

    updatePreview() {
        const activityTypeEl = document.getElementById('activityTypePreview');
        if (activityTypeEl) {
            activityTypeEl.textContent = this.activityTypes[this.config.type] || '🎮 Joue à';
        }

        const activityNameEl = document.getElementById('activityNamePreview');
        if (activityNameEl) {
            activityNameEl.textContent = this.config.name || 'Mon Application Custom';
            activityNameEl.style.display = this.config.name ? 'block' : 'none';
        }

        const activityDetailsEl = document.getElementById('activityDetailsPreview');
        if (activityDetailsEl) {
            activityDetailsEl.textContent = this.config.details || '';
            activityDetailsEl.style.display = this.config.details ? 'block' : 'none';
        }

        const activityStateEl = document.getElementById('activityStatePreview');
        if (activityStateEl) {
            activityStateEl.textContent = this.config.state || '';
            activityStateEl.style.display = this.config.state ? 'block' : 'none';
        }

        const platformIconEl = document.getElementById('platformIcon');
        if (platformIconEl) {
            platformIconEl.textContent = this.platformIcons[this.config.platform] || '💻';
        }

        this.updateImages();

        this.updatePartyInfo();

        this.updateButtons();

        this.updateTimeInfo();
    }

    updateImages() {
        const largeImageEl = document.getElementById('largeImagePreview');
        const largeImageContainer = document.getElementById('largeImageContainer');
        const smallImageEl = document.getElementById('smallImagePreview');
        const smallImageContainer = document.getElementById('smallImageContainer');
        const activityImagesEl = document.getElementById('activityImages');

        if (this.config.largeImageUrl) {
            largeImageEl.src = this.config.largeImageUrl;
            largeImageEl.alt = this.config.largeImageText || '';
            largeImageEl.title = this.config.largeImageText || '';
            largeImageContainer.style.display = 'block';
            activityImagesEl.style.display = 'block';

            largeImageEl.onerror = () => {
                largeImageContainer.style.display = 'none';
            };
        } else {
            largeImageContainer.style.display = 'none';
        }

        if (this.config.smallImageUrl && this.config.largeImageUrl) {
            smallImageEl.src = this.config.smallImageUrl;
            smallImageEl.alt = this.config.smallImageText || '';
            smallImageEl.title = this.config.smallImageText || '';
            smallImageContainer.style.display = 'block';

            smallImageEl.onerror = () => {
                smallImageContainer.style.display = 'none';
            };
        } else {
            smallImageContainer.style.display = 'none';
        }

        if (!this.config.largeImageUrl) {
            activityImagesEl.style.display = 'none';
        }
    }

    updatePartyInfo() {
        const activityPartyEl = document.getElementById('activityParty');
        const partyInfoEl = document.getElementById('partyInfo');

        if (this.config.partySize && this.config.partyMax) {
            partyInfoEl.textContent = `${this.config.partySize} de ${this.config.partyMax}`;
            activityPartyEl.style.display = 'block';
        } else {
            activityPartyEl.style.display = 'none';
        }
    }

    updateButtons() {
        const activityButtonsEl = document.getElementById('activityButtons');
        const button1El = document.getElementById('button1Preview');
        const button2El = document.getElementById('button2Preview');

        let hasButtons = false;

        if (this.config.button1Text && this.config.button1Url) {
            button1El.textContent = this.config.button1Text;
            button1El.style.display = 'inline-block';
            hasButtons = true;
        } else {
            button1El.style.display = 'none';
        }

        if (this.config.button2Text && this.config.button2Url) {
            button2El.textContent = this.config.button2Text;
            button2El.style.display = 'inline-block';
            hasButtons = true;
        } else {
            button2El.style.display = 'none';
        }

        activityButtonsEl.style.display = hasButtons ? 'flex' : 'none';
    }

    updateTimeInfo() {
        const activityTimeEl = document.getElementById('activityTime');
        const timeInfoEl = document.getElementById('timeInfo');

        if (this.config.timeValue) {
            const parsedTime = this.parseTimeValue(this.config.timeValue);
            if (parsedTime > 0) {
                timeInfoEl.textContent = this.formatTime(parsedTime) + ' écoulé';
                activityTimeEl.style.display = 'block';
            } else {
                activityTimeEl.style.display = 'none';
            }
        } else {
            activityTimeEl.style.display = 'none';
        }
    }

    parseTimeValue(timeStr) {
        const regex = /(\d+)([jdhms])/g;
        let totalSeconds = 0;
        let match;

        while ((match = regex.exec(timeStr.toLowerCase())) !== null) {
            const value = parseInt(match[1]);
            const unit = match[2];

            switch (unit) {
                case 'j':
                case 'd':
                    totalSeconds += value * 24 * 60 * 60;
                    break;
                case 'h':
                    totalSeconds += value * 60 * 60;
                    break;
                case 'm':
                    totalSeconds += value * 60;
                    break;
                case 's':
                    totalSeconds += value;
                    break;
            }
        }

        return totalSeconds;
    }

    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;

        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    validateConfiguration() {
        const statusEl = document.getElementById('previewStatus');
        const statusSpan = statusEl?.querySelector('span');
        const indicator = statusEl?.querySelector('.status-indicator');

        if (!this.config.token) {
            if (statusSpan) statusSpan.textContent = 'Token Discord requis';
            if (indicator) {
                indicator.style.background = '#faa61a';
                indicator.style.animation = 'none';
            }
            return false;
        }

        if (!this.config.name) {
            if (statusSpan) statusSpan.textContent = 'Nom d\'application requis';
            if (indicator) {
                indicator.style.background = '#f04747';
                indicator.style.animation = 'none';
            }
            return false;
        }

        if (statusSpan) statusSpan.textContent = 'Prêt à appliquer';
        if (indicator) {
            indicator.style.background = '#43b581';
            indicator.style.animation = 'pulse 2s infinite';
        }
        return true;
    }

    async saveConfiguration() {
        try {
            localStorage.setItem('discordRpcConfig', JSON.stringify(this.config));
            this.showNotification('Configuration sauvegardée', 'success');
        } catch (error) {
            this.showNotification('Erreur lors de la sauvegarde', 'error');
        }
    }

    loadConfiguration() {
        try {
            const saved = localStorage.getItem('discordRpcConfig');
            if (saved) {
                const config = JSON.parse(saved);
                this.config = { ...this.config, ...config };

                Object.entries(config).forEach(([key, value]) => {
                    const fieldMapping = {
                        token: 'discordToken',
                        name: 'appName',
                        details: 'details',
                        state: 'state',
                        type: 'activityType',
                        platform: 'platform',
                        partySize: 'partySize',
                        partyMax: 'partyMax',
                        largeImageUrl: 'largeImageUrl',
                        largeImageText: 'largeImageText',
                        smallImageUrl: 'smallImageUrl',
                        smallImageText: 'smallImageText',
                        button1Text: 'button1Text',
                        button1Url: 'button1Url',
                        button2Text: 'button2Text',
                        button2Url: 'button2Url',
                        timeValue: 'timeValue',
                        twitchUrl: 'twitchUrl'
                    };

                    const fieldId = fieldMapping[key];
                    if (fieldId) {
                        const element = document.getElementById(fieldId);
                        if (element && value !== null && value !== undefined) {
                            element.value = value;
                        }
                    }
                });

                this.updatePreview();
                this.showNotification('Configuration chargée', 'success');
            }
        } catch (error) {
            this.showNotification('Erreur lors du chargement', 'error');
        }
    }

    resetConfiguration() {
        if (confirm('Êtes-vous sûr de vouloir réinitialiser toute la configuration ?')) {
            this.config = {
                name: 'Mon Application Custom',
                details: 'En cours de développement...',
                state: 'Travaille sur un projet',
                type: 'PLAYING',
                platform: 'desktop',
                partySize: null,
                partyMax: null,
                largeImageUrl: '',
                largeImageText: '',
                smallImageUrl: '',
                smallImageText: '',
                button1Text: '',
                button1Url: '',
                button2Text: '',
                button2Url: '',
                timeValue: '',
                twitchUrl: '',
                token: ''
            };

            const inputs = document.querySelectorAll('input, select');
            inputs.forEach(input => {
                input.value = '';
            });

            document.getElementById('appName').value = this.config.name;
            document.getElementById('details').value = this.config.details;
            document.getElementById('state').value = this.config.state;
            document.getElementById('activityType').value = this.config.type;
            document.getElementById('platform').value = this.config.platform;

            this.updatePreview();
            this.showNotification('Configuration réinitialisée', 'success');
        }
    }

    async applyRPC() {
        if (!this.validateConfiguration()) {
            this.showNotification('Configuration invalide', 'error');
            return;
        }

        const applyButton = document.getElementById('applyRpc');
        const originalText = applyButton.innerHTML;
        applyButton.innerHTML = '<svg width="16" height="16" class="loading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> Application...';
        applyButton.disabled = true;

        try {
            const response = await fetch('api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'apply_rpc',
                    config: this.config
                })
            });

            const result = await response.json();

            if (result.success) {
                this.showNotification('RPC appliquée avec succès !', 'success');
            } else {
                this.showNotification(result.message || 'Erreur lors de l\'application', 'error');
            }
        } catch (error) {
            console.error('Erreur:', error);
            this.showNotification('Erreur de communication avec le serveur', 'error');
        } finally {
            applyButton.innerHTML = originalText;
            applyButton.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span>${message}</span>
                <button class="notification-close">&times;</button>
            </div>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#43b581' : type === 'error' ? '#f04747' : '#5865f2'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;

        notification.querySelector('.notification-content').style.cssText = `
            display: flex;
            align-items: center;
            gap: 1rem;
        `;

        notification.querySelector('.notification-close').style.cssText = `
            background: none;
            border: none;
            color: white;
            font-size: 1.2rem;
            cursor: pointer;
            padding: 0;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        const closeNotification = () => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        };

        notification.querySelector('.notification-close').addEventListener('click', closeNotification);
        setTimeout(closeNotification, 5000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new DiscordRPCManager();
});