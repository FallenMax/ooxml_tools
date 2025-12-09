import { formatFileSize } from './utils.js'
import { elements, initElements, showStatus, showFileInfo, showThemesSection, resetUI } from './ui.js'
import { loadPptx, getFileName, generateBlob, resetZip } from './zip-handler.js'
import { loadThemes, getThemeFiles, createThemeCard, saveModifiedThemes, resetThemes } from './theme-parser.js'

// -------------- Core Functions --------------

async function handleFile(file) {
  try {
    showFileInfo(file.name, formatFileSize(file.size))

    await loadPptx(file)
    await renderThemes()

    showThemesSection()
    showStatus('文件加载成功', 'success')
  } catch (err) {
    console.error(err)
    showStatus('加载文件失败: ' + err.message, 'error')
  }
}

async function renderThemes() {
  elements.themesContainer.innerHTML = ''

  const themes = await loadThemes()

  if (themes.length === 0) {
    elements.themesContainer.innerHTML = '<p style="color: var(--text-muted);">未找到主题文件</p>'
    return
  }

  for (let i = 0; i < themes.length; i++) {
    const card = createThemeCard(themes[i], i)
    elements.themesContainer.appendChild(card)
  }
}

async function downloadModified() {
  try {
    saveModifiedThemes()

    const blob = await generateBlob()
    if (!blob) {
      showStatus('没有可下载的文件', 'error')
      return
    }

    // Trigger download
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = getFileName().replace('.pptx', '_modified.pptx')
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    showStatus('文件下载成功', 'success')
  } catch (err) {
    console.error(err)
    showStatus('下载失败: ' + err.message, 'error')
  }
}

function resetState() {
  resetZip()
  resetThemes()
  resetUI()
}

// -------------- Event Binding --------------

function bindEvents() {
  // Drop zone click
  elements.dropZone.addEventListener('click', () => elements.fileInput.click())

  // Drag and drop
  elements.dropZone.addEventListener('dragover', (e) => {
    e.preventDefault()
    elements.dropZone.classList.add('drag-over')
  })

  elements.dropZone.addEventListener('dragleave', () => {
    elements.dropZone.classList.remove('drag-over')
  })

  elements.dropZone.addEventListener('drop', (e) => {
    e.preventDefault()
    elements.dropZone.classList.remove('drag-over')
    const files = e.dataTransfer.files
    if (files.length > 0 && files[0].name.endsWith('.pptx')) {
      handleFile(files[0])
    }
  })

  // File input change
  elements.fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0])
    }
  })

  // Clear button
  elements.clearBtn.addEventListener('click', resetState)

  // Download button
  elements.downloadBtn.addEventListener('click', downloadModified)
}

// -------------- Init --------------

function init() {
  initElements()
  bindEvents()
}

// Run when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}

