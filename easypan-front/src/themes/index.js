import { ref, reactive, watch } from 'vue'

// 定义主题变量
const themes = {
  default: {
    '--primary-color': '#409EFF',
    '--success-color': '#67C23A',
    '--warning-color': '#E6A23C',
    '--danger-color': '#F56C6C',
    '--info-color': '#909399',
    '--text-primary': '#303133',
    '--text-secondary': '#606266',
    '--text-placeholder': '#909399',
    '--border-color': '#DCDFE6',
    '--background-color': '#FFFFFF',
    '--sidebar-color': '#304156',
    '--menu-text-color': '#BFCBD9',
    '--menu-active-text-color': '#409EFF',
    '--menu-active-background-color': '#263445',
  },
  dark: {
    '--primary-color': '#409EFF',
    '--success-color': '#67C23A',
    '--warning-color': '#E6A23C',
    '--danger-color': '#F56C6C',
    '--info-color': '#909399',
    '--text-primary': '#E4E7ED',
    '--text-secondary': '#C0C4CC',
    '--text-placeholder': '#A8ABB2',
    '--border-color': '#4E5969',
    '--background-color': '#1D2129',
    '--sidebar-color': '#191A20',
    '--menu-text-color': '#BFCBD9',
    '--menu-active-text-color': '#409EFF',
    '--menu-active-background-color': '#263445',
  },
  blue: {
    '--primary-color': '#1890FF',
    '--success-color': '#52C41A',
    '--warning-color': '#FAAD14',
    '--danger-color': '#F5222D',
    '--info-color': '#1890FF',
    '--text-primary': '#262626',
    '--text-secondary': '#8C8C8C',
    '--text-placeholder': '#BFBFBF',
    '--border-color': '#D9D9D9',
    '--background-color': '#FFFFFF',
    '--sidebar-color': '#001529',
    '--menu-text-color': '#FFFFFF',
    '--menu-active-text-color': '#1890FF',
    '--menu-active-background-color': '#002140',
  },
  green: {
    '--primary-color': '#52C41A',
    '--success-color': '#52C41A',
    '--warning-color': '#FAAD14',
    '--danger-color': '#F5222D',
    '--info-color': '#52C41A',
    '--text-primary': '#262626',
    '--text-secondary': '#8C8C8C',
    '--text-placeholder': '#BFBFBF',
    '--border-color': '#D9D9D9',
    '--background-color': '#FFFFFF',
    '--sidebar-color': '#001529',
    '--menu-text-color': '#FFFFFF',
    '--menu-active-text-color': '#52C41A',
    '--menu-active-background-color': '#002140',
  }
}

// 获取当前主题
const currentTheme = ref(localStorage.getItem('currentTheme') || 'default')

// 响应式主题变量
const themeVariables = reactive(Object.assign({}, themes[currentTheme.value]))

// 切换主题
const switchTheme = (themeName) => {
  if (themes[themeName]) {
    currentTheme.value = themeName
    localStorage.setItem('currentTheme', themeName)
    Object.assign(themeVariables, themes[themeName])
  }
}

// 初始化主题
const initTheme = () => {
  const root = document.documentElement
  for (const key in themeVariables) {
    root.style.setProperty(key, themeVariables[key])
  }
}

// 监听主题变化
watch(themeVariables, (newValue) => {
  const root = document.documentElement
  for (const key in newValue) {
    root.style.setProperty(key, newValue[key])
  }
}, { deep: true })

// 导出

export {
  themes,
  currentTheme,
  themeVariables,
  switchTheme,
  initTheme
}