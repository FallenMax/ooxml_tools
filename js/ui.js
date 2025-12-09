// -------------- UI State --------------
let statusTimer = null

// -------------- DOM Elements --------------
export const elements = {
  dropZone: null,
  fileInput: null,
  fileInfo: null,
  fileName: null,
  fileSize: null,
  clearBtn: null,
  themesSection: null,
  themesContainer: null,
  downloadBtn: null,
  statusEl: null,
}

/** Initialize DOM element references */
export function initElements() {
  elements.dropZone = document.getElementById('dropZone')
  elements.fileInput = document.getElementById('fileInput')
  elements.fileInfo = document.getElementById('fileInfo')
  elements.fileName = document.getElementById('fileName')
  elements.fileSize = document.getElementById('fileSize')
  elements.clearBtn = document.getElementById('clearBtn')
  elements.themesSection = document.getElementById('themesSection')
  elements.themesContainer = document.getElementById('themesContainer')
  elements.downloadBtn = document.getElementById('downloadBtn')
  elements.statusEl = document.getElementById('status')
}

/** Show status message */
export function showStatus(message, type) {
  if (statusTimer) clearTimeout(statusTimer)
  
  elements.statusEl.textContent = message
  elements.statusEl.className = 'status visible ' + type
  
  statusTimer = setTimeout(() => {
    elements.statusEl.classList.remove('visible')
  }, 3000)
}

/** Update file info display */
export function showFileInfo(name, size) {
  elements.fileName.textContent = name
  elements.fileSize.textContent = size
  elements.fileInfo.classList.add('visible')
}

/** Show themes section */
export function showThemesSection() {
  elements.themesSection.classList.add('visible')
}

/** Reset UI to initial state */
export function resetUI() {
  elements.fileInput.value = ''
  elements.fileInfo.classList.remove('visible')
  elements.themesSection.classList.remove('visible')
  elements.themesContainer.innerHTML = ''
  elements.statusEl.classList.remove('visible')
}

