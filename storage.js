/**
 * 本地存储管理模块
 * 负责待办事项数据的持久化存储
 */

const Storage = {
    // 存储键名
    STORAGE_KEY: 'todoapp_todos',
    
    /**
     * 获取所有待办事项
     * @returns {Array} 待办事项数组
     */
    getTodos() {
        try {
            const todos = localStorage.getItem(this.STORAGE_KEY);
            return todos ? JSON.parse(todos) : [];
        } catch (error) {
            console.error('获取待办事项失败:', error);
            return [];
        }
    },
    
    /**
     * 保存所有待办事项
     * @param {Array} todos 待办事项数组
     */
    saveTodos(todos) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(todos));
        } catch (error) {
            console.error('保存待办事项失败:', error);
        }
    },
    
    /**
     * 清空所有待办事项
     */
    clearTodos() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (error) {
            console.error('清空待办事项失败:', error);
        }
    },
    
    /**
     * 检查本地存储是否可用
     * @returns {boolean} 是否支持本地存储
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (error) {
            return false;
        }
    }
};
