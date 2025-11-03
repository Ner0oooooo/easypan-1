import { ref, reactive } from 'vue'

// 定义主题颜色
const themes = {
  default: {
    primary: '#409EFF',
    success: '#67C23A',
    warning: '#E6A23C',
    danger: '#F56C6C',
    info: '#909399',
    textPrimary: '#303133',
    textSecondary: '#606266',
    textPlaceholder: '#909399',
    borderColor: '#DCDFE6',
    backgroundColor: '#FFFFFF',
    sidebarColor: '#304156',
    menuTextColor: '#BFCBD9',
    menuActiveTextColor: '#409EFF',
    menuActiveBackgroundColor: '#263445'
  },
  dark: {
    primary: '#409EFF',
    success: '#67C23A',
    warning: '#E6A23C',
    danger: '#F56C6C',
    info: '#909399',
    textPrimary: '#E4E7ED',
    textSecondary: '#C0C4CC',
    textPlaceholder: '#909399',
    borderColor: '#4E5969',
    backgroundColor: '#1A1A1A',
    sidebarColor: '#1D2129',
    menuTextColor: '#C0C4CC',
    menuActiveTextColor: '#409EFF',
    menuActiveBackgroundColor: '#263445'
  },
  blue: {
    primary: '#2D8CF0',
    success: '#67C23A',
    warning: '#E6A23C',
    danger: '#F56C6C',
    info: '#909399',
    textPrimary: '#303133',
    textSecondary: '#606266',
    textPlaceholder: '#909399',
    borderColor: '#DCDFE6',
    backgroundColor: '#FFFFFF',
    sidebarColor: '#2C5282',
    menuTextColor: '#BFCBD9',
    menuActiveTextColor: '#2D8CF0',
    menuActiveBackgroundColor: '#2B6CB0'
  }
}

// 当前主题
const currentTheme = ref('default')

// 主题样式变量
const themeVariables = reactive(Object.assign({}, themes[currentTheme.value]))

// 切换主题
const switchTheme = (themeName) => {
  if (themes[themeName]) {
    currentTheme.value = themeName
    
    // 更新主题变量
    Object.assign(themeVariables, themes[themeName])
    
    // 更新Element Plus的主题
    document.documentElement.style.setProperty('--el-color-primary', themeVariables.primary)
    document.documentElement.style.setProperty('--el-color-success', themeVariables.success)
    document.documentElement.style.setProperty('--el-color-warning', themeVariables.warning)
    document.documentElement.style.setProperty('--el-color-danger', themeVariables.danger)
    document.documentElement.style.setProperty('--el-color-info', themeVariables.info)
    
    // 更新自定义CSS变量
    document.documentElement.style.setProperty('--primary-color', themeVariables.primary)
    document.documentElement.style.setProperty('--success-color', themeVariables.success)
    document.documentElement.style.setProperty('--warning-color', themeVariables.warning)
    document.documentElement.style.setProperty('--danger-color', themeVariables.danger)
    document.documentElement.style.setProperty('--info-color', themeVariables.info)
    document.documentElement.style.setProperty('--text-primary', themeVariables.textPrimary)
    document.documentElement.style.setProperty('--text-secondary', themeVariables.textSecondary)
    document.documentElement.style.setProperty('--text-placeholder', themeVariables.textPlaceholder)
    document.documentElement.style.setProperty('--border-color', themeVariables.borderColor)
    document.documentElement.style.setProperty('--background-color', themeVariables.backgroundColor)
    document.documentElement.style.setProperty('--sidebar-color', themeVariables.sidebarColor)
    document.documentElement.style.setProperty('--menu-text-color', themeVariables.menuTextColor)
    document.documentElement.style.setProperty('--menu-active-text-color', themeVariables.menuActiveTextColor)
    document.documentElement.style.setProperty('--menu-active-background-color', themeVariables.menuActiveBackgroundColor)
    
    // 保存到localStorage
    localStorage.setItem('theme', themeName)
  }
}

// 初始化主题
const initTheme = () => {
  const savedTheme = localStorage.getItem('theme') || 'default'
  switchTheme(savedTheme)
}

export {
  themes,
  currentTheme,
  themeVariables,
  switchTheme,
  initTheme
}