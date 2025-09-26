/**
 * 待办事项核心功能模块
 * 负责待办事项的数据管理和业务逻辑
 */

class TodoManager {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.init();
    }
    
    /**
     * 初始化，从本地存储加载数据
     */
    init() {
        this.todos = Storage.getTodos();
        this.ensureValidIds();
    }
    
    /**
     * 确保所有待办事项都有有效的ID
     */
    ensureValidIds() {
        let hasChanges = false;
        this.todos.forEach((todo, index) => {
            if (!todo.id) {
                todo.id = this.generateId();
                hasChanges = true;
            }
        });
        
        if (hasChanges) {
            this.saveTodos();
        }
    }
    
    /**
     * 生成唯一ID
     * @returns {string} 唯一标识符
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    /**
     * 添加新的待办事项
     * @param {string} text 待办事项文本
     * @returns {Object} 新创建的待办事项
     */
    addTodo(text) {
        const todo = {
            id: this.generateId(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.todos.unshift(todo); // 新项目添加到顶部
        this.saveTodos();
        return todo;
    }
    
    /**
     * 删除待办事项
     * @param {string} id 待办事项ID
     * @returns {boolean} 是否删除成功
     */
    deleteTodo(id) {
        const index = this.todos.findIndex(todo => todo.id === id);
        if (index !== -1) {
            this.todos.splice(index, 1);
            this.saveTodos();
            return true;
        }
        return false;
    }
    
    /**
     * 切换待办事项完成状态
     * @param {string} id 待办事项ID
     * @returns {boolean} 是否切换成功
     */
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            todo.updatedAt = new Date().toISOString();
            this.saveTodos();
            return true;
        }
        return false;
    }
    
    /**
     * 编辑待办事项文本
     * @param {string} id 待办事项ID
     * @param {string} newText 新的文本内容
     * @returns {boolean} 是否编辑成功
     */
    editTodo(id, newText) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo && newText.trim()) {
            todo.text = newText.trim();
            todo.updatedAt = new Date().toISOString();
            this.saveTodos();
            return true;
        }
        return false;
    }
    
    /**
     * 获取过滤后的待办事项
     * @param {string} filter 过滤条件 ('all', 'active', 'completed')
     * @returns {Array} 过滤后的待办事项数组
     */
    getFilteredTodos(filter = 'all') {
        switch (filter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }
    
    /**
     * 清除所有已完成的待办事项
     * @returns {number} 清除的数量
     */
    clearCompleted() {
        const completedCount = this.todos.filter(todo => todo.completed).length;
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveTodos();
        return completedCount;
    }
    
    /**
     * 获取统计信息
     * @returns {Object} 包含各种统计数据的对象
     */
    getStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const active = total - completed;
        
        return {
            total,
            active,
            completed
        };
    }
    
    /**
     * 保存到本地存储
     */
    saveTodos() {
        Storage.saveTodos(this.todos);
    }
    
    /**
     * 清空所有待办事项
     */
    clearAll() {
        this.todos = [];
        this.saveTodos();
    }
    
    /**
     * 检查文本是否有效
     * @param {string} text 要检查的文本
     * @returns {boolean} 文本是否有效
     */
    isValidText(text) {
        return text && text.trim().length > 0;
    }
    
    /**
     * 获取待办事项by ID
     * @param {string} id 待办事项ID
     * @returns {Object|null} 找到的待办事项或null
     */
    getTodoById(id) {
        return this.todos.find(todo => todo.id === id) || null;
    }
}
