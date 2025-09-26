/**
 * 应用主控制器
 * 负责DOM操作和用户交互
 */

class TodoApp {
    constructor() {
        this.todoManager = new TodoManager();
        this.currentFilter = 'all';
        
        // DOM 元素引用
        this.elements = {};
        
        this.init();
    }
    
    /**
     * 初始化应用
     */
    init() {
        this.bindElements();
        this.bindEvents();
        this.render();
        
        // 检查本地存储支持
        if (!Storage.isStorageAvailable()) {
            this.showNotification('警告：浏览器不支持本地存储，数据将不会被保存！', 'warning');
        }
    }
    
    /**
     * 绑定DOM元素
     */
    bindElements() {
        this.elements = {
            todoForm: document.getElementById('todo-form'),
            todoInput: document.getElementById('todo-input'),
            todoList: document.getElementById('todo-list'),
            emptyState: document.getElementById('empty-state'),
            filterButtons: document.querySelectorAll('.filter-btn'),
            totalCount: document.getElementById('total-count'),
            activeCount: document.getElementById('active-count'),
            completedCount: document.getElementById('completed-count'),
            clearCompleted: document.getElementById('clear-completed')
        };
    }
    
    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 表单提交
        this.elements.todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });
        
        // 过滤按钮
        this.elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // 清除已完成按钮
        this.elements.clearCompleted.addEventListener('click', () => {
            this.clearCompleted();
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }
    
    /**
     * 添加新的待办事项
     */
    addTodo() {
        const text = this.elements.todoInput.value.trim();
        
        if (!this.todoManager.isValidText(text)) {
            this.showNotification('请输入有效的待办事项内容！', 'error');
            return;
        }
        
        try {
            const todo = this.todoManager.addTodo(text);
            this.elements.todoInput.value = '';
            this.render();
            this.showNotification('待办事项添加成功！', 'success');
            
            // 聚焦到输入框
            this.elements.todoInput.focus();
        } catch (error) {
            console.error('添加待办事项失败:', error);
            this.showNotification('添加失败，请重试！', 'error');
        }
    }
    
    /**
     * 删除待办事项
     * @param {string} id 待办事项ID
     */
    deleteTodo(id) {
        if (!confirm('确定要删除这个待办事项吗？')) {
            return;
        }
        
        try {
            const success = this.todoManager.deleteTodo(id);
            if (success) {
                this.render();
                this.showNotification('待办事项已删除！', 'success');
            } else {
                this.showNotification('删除失败，请重试！', 'error');
            }
        } catch (error) {
            console.error('删除待办事项失败:', error);
            this.showNotification('删除失败，请重试！', 'error');
        }
    }
    
    /**
     * 切换待办事项完成状态
     * @param {string} id 待办事项ID
     */
    toggleTodo(id) {
        try {
            const success = this.todoManager.toggleTodo(id);
            if (success) {
                this.render();
            } else {
                this.showNotification('操作失败，请重试！', 'error');
            }
        } catch (error) {
            console.error('切换状态失败:', error);
            this.showNotification('操作失败，请重试！', 'error');
        }
    }
    
    /**
     * 设置过滤器
     * @param {string} filter 过滤条件
     */
    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新按钮状态
        this.elements.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }
    
    /**
     * 清除已完成的待办事项
     */
    clearCompleted() {
        const stats = this.todoManager.getStats();
        
        if (stats.completed === 0) {
            this.showNotification('没有已完成的待办事项！', 'info');
            return;
        }
        
        if (!confirm(`确定要清除所有 ${stats.completed} 个已完成的待办事项吗？`)) {
            return;
        }
        
        try {
            const clearedCount = this.todoManager.clearCompleted();
            this.render();
            this.showNotification(`已清除 ${clearedCount} 个已完成的待办事项！`, 'success');
        } catch (error) {
            console.error('清除已完成项失败:', error);
            this.showNotification('清除失败，请重试！', 'error');
        }
    }
    
    /**
     * 渲染待办事项列表
     */
    renderTodos() {
        const filteredTodos = this.todoManager.getFilteredTodos(this.currentFilter);
        const todoList = this.elements.todoList;
        
        // 清空列表
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            this.elements.emptyState.classList.remove('hidden');
            return;
        }
        
        this.elements.emptyState.classList.add('hidden');
        
        // 渲染每个待办事项
        filteredTodos.forEach(todo => {
            const todoElement = this.createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }
    
    /**
     * 创建待办事项DOM元素
     * @param {Object} todo 待办事项对象
     * @returns {HTMLElement} 待办事项DOM元素
     */
    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                 onclick="app.toggleTodo('${todo.id}')">
            </div>
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <button class="delete-btn" onclick="app.deleteTodo('${todo.id}')" title="删除">
                ×
            </button>
        `;
        
        return li;
    }
    
    /**
     * 渲染统计信息
     */
    renderStats() {
        const stats = this.todoManager.getStats();
        
        this.elements.totalCount.textContent = `总计: ${stats.total}`;
        this.elements.activeCount.textContent = `待完成: ${stats.active}`;
        this.elements.completedCount.textContent = `已完成: ${stats.completed}`;
        
        // 更新清除按钮状态
        this.elements.clearCompleted.disabled = stats.completed === 0;
    }
    
    /**
     * 渲染整个应用
     */
    render() {
        this.renderTodos();
        this.renderStats();
    }
    
    /**
     * 处理键盘事件
     * @param {KeyboardEvent} e 键盘事件
     */
    handleKeyboard(e) {
        // Ctrl/Cmd + Enter: 快速添加
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            if (document.activeElement !== this.elements.todoInput) {
                this.elements.todoInput.focus();
            }
        }
        
        // Escape: 清空输入框
        if (e.key === 'Escape' && document.activeElement === this.elements.todoInput) {
            this.elements.todoInput.value = '';
        }
    }
    
    /**
     * 转义HTML字符
     * @param {string} text 要转义的文本
     * @returns {string} 转义后的文本
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * 显示通知消息
     * @param {string} message 消息内容
     * @param {string} type 消息类型 ('success', 'error', 'warning', 'info')
     */
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // 添加样式
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '6px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            opacity: '0',
            transform: 'translateY(-10px)',
            transition: 'all 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });
        
        // 根据类型设置背景色
        const colors = {
            success: '#4caf50',
            error: '#f44336',
            warning: '#ff9800',
            info: '#2196f3'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
        }, 10);
        
        // 自动移除
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// 初始化应用
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});
