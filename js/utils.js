/**
 * Módulo de Utilitários
 * Funções auxiliares gerais
 */

class Utils {
    /**
     * Formata valor monetário
     * @param {number} value
     * @param {string} currency
     * @returns {string}
     */
    static formatCurrency(value, currency = 'BRL') {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: currency
        }).format(value);
    }

    /**
     * Formata data
     * @param {string|Date} date
     * @param {string} format
     * @returns {string}
     */
    static formatDate(date, format = 'DD/MM/YYYY HH:mm') {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');

        return format
            .replace('DD', day)
            .replace('MM', month)
            .replace('YYYY', year)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    }

    /**
     * Formata hora
     * @param {string|Date} date
     * @returns {string}
     */
    static formatTime(date) {
        return this.formatDate(date, 'HH:mm:ss');
    }

    /**
     * Formata telefone
     * @param {string} phone
     * @returns {string}
     */
    static formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        if (cleaned.length === 11) {
            return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
        }
        return phone;
    }

    /**
     * Formata CNPJ
     * @param {string} cnpj
     * @returns {string}
     */
    static formatCNPJ(cnpj) {
        const cleaned = cnpj.replace(/\D/g, '');
        return `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8, 12)}-${cleaned.slice(12)}`;
    }

    /**
     * Gera ID único
     * @returns {string}
     */
    static generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Valida email
     * @param {string} email
     * @returns {boolean}
     */
    static validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    /**
     * Valida telefone
     * @param {string} phone
     * @returns {boolean}
     */
    static validatePhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length >= 10;
    }

    /**
     * Valida CNPJ
     * @param {string} cnpj
     * @returns {boolean}
     */
    static validateCNPJ(cnpj) {
        const cleaned = cnpj.replace(/\D/g, '');
        if (cleaned.length !== 14) return false;

        let sum = 0;
        let remainder;

        // Valida primeiro dígito verificador
        for (let i = 0; i < 12; i++) {
            sum += parseInt(cleaned[i]) * (i === 0 ? 5 : i === 1 ? 4 : 12 - (i + 1));
        }
        remainder = sum % 11;
        if (remainder < 2) {
            remainder = 0;
        } else {
            remainder = 11 - remainder;
        }
        if (remainder !== parseInt(cleaned[12])) return false;

        // Valida segundo dígito verificador
        sum = 0;
        for (let i = 0; i < 13; i++) {
            sum += parseInt(cleaned[i]) * (i === 0 ? 6 : i === 1 ? 5 : 13 - (i + 1));
        }
        remainder = sum % 11;
        if (remainder < 2) {
            remainder = 0;
        } else {
            remainder = 11 - remainder;
        }
        if (remainder !== parseInt(cleaned[13])) return false;

        return true;
    }

    /**
     * Copia texto para clipboard
     * @param {string} text
     * @returns {Promise<boolean>}
     */
    static async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (error) {
            console.error('Erro ao copiar:', error);
            return false;
        }
    }

    /**
     * Faz download de arquivo
     * @param {string} data
     * @param {string} filename
     * @param {string} type
     */
    static downloadFile(data, filename, type = 'text/plain') {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Faz download de imagem
     * @param {string} dataUrl
     * @param {string} filename
     */
    static downloadImage(dataUrl, filename) {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * Mostra notificação
     * @param {string} message
     * @param {string} type - 'success', 'error', 'info'
     * @param {number} duration
     */
    static showNotification(message, type = 'info', duration = 3000) {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} active`;
        alertDiv.textContent = message;

        const container = document.querySelector('.alerts-container') || document.body;
        container.appendChild(alertDiv);

        setTimeout(() => {
            alertDiv.remove();
        }, duration);
    }

    /**
     * Aguarda tempo especificado
     * @param {number} ms
     * @returns {Promise}
     */
    static sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Calcula diferença entre datas em horas
     * @param {Date} date1
     * @param {Date} date2
     * @returns {number}
     */
    static getHoursDifference(date1, date2) {
        const ms = Math.abs(new Date(date2) - new Date(date1));
        return ms / (1000 * 60 * 60);
    }

    /**
     * Calcula diferença entre datas em minutos
     * @param {Date} date1
     * @param {Date} date2
     * @returns {number}
     */
    static getMinutesDifference(date1, date2) {
        const ms = Math.abs(new Date(date2) - new Date(date1));
        return ms / (1000 * 60);
    }

    /**
     * Obtém dia da semana
     * @param {Date} date
     * @returns {string}
     */
    static getDayOfWeek(date) {
        const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        return days[new Date(date).getDay()];
    }

    /**
     * Valida se é data válida
     * @param {string|Date} date
     * @returns {boolean}
     */
    static isValidDate(date) {
        return date instanceof Date && !isNaN(date) || !isNaN(Date.parse(date));
    }

    /**
     * Converte para maiúsculas primeira letra
     * @param {string} str
     * @returns {string}
     */
    static capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    /**
     * Remove acentos
     * @param {string} str
     * @returns {string}
     */
    static removeAccents(str) {
        return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    /**
     * Gera cor aleatória
     * @returns {string}
     */
    static getRandomColor() {
        return '#' + Math.floor(Math.random() * 16777215).toString(16);
    }

    /**
     * Valida força de senha
     * @param {string} password
     * @returns {Object}
     */
    static validatePasswordStrength(password) {
        const strength = {
            score: 0,
            level: 'Fraca',
            feedback: []
        };

        if (password.length >= 8) strength.score++;
        else strength.feedback.push('Mínimo 8 caracteres');

        if (/[a-z]/.test(password)) strength.score++;
        else strength.feedback.push('Adicione letras minúsculas');

        if (/[A-Z]/.test(password)) strength.score++;
        else strength.feedback.push('Adicione letras maiúsculas');

        if (/\d/.test(password)) strength.score++;
        else strength.feedback.push('Adicione números');

        if (/[!@#$%^&*]/.test(password)) strength.score++;
        else strength.feedback.push('Adicione caracteres especiais');

        if (strength.score <= 2) strength.level = 'Fraca';
        else if (strength.score <= 3) strength.level = 'Média';
        else if (strength.score <= 4) strength.level = 'Forte';
        else strength.level = 'Muito Forte';

        return strength;
    }

    /**
     * Debounce para funções
     * @param {Function} func
     * @param {number} delay
     * @returns {Function}
     */
    static debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(this, args), delay);
        };
    }

    /**
     * Throttle para funções
     * @param {Function} func
     * @param {number} limit
     * @returns {Function}
     */
    static throttle(func, limit) {
        let inThrottle;
        return function (...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
}

// Alias global
const utils = Utils;
