import { escapeHtml } from './utils.js'
import { findFiles, readFileAsText, writeFile } from './zip-handler.js'

// -------------- Theme State --------------
/** @type {Array<{path: string, xmlDoc: Document, modified: boolean}>} */
let themeFiles = []

/** Load all theme files from PPTX */
export async function loadThemes() {
  themeFiles = []

  const themePattern = /^ppt\/theme\/theme\d+\.xml$/
  const themePaths = findFiles(themePattern)

  for (const path of themePaths) {
    const xmlText = await readFileAsText(path)
    if (!xmlText) continue

    const parser = new DOMParser()
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml')
    themeFiles.push({ path, xmlDoc, modified: false })
  }

  return themeFiles
}

/** Get loaded theme files */
export function getThemeFiles() {
  return themeFiles
}

/** Extract font info from a font element (majorFont/minorFont) */
function extractFonts(fontEl) {
  if (!fontEl) return { latin: '', ea: '', cs: '' }

  const latin = fontEl.getElementsByTagNameNS('*', 'latin')[0]
  const ea = fontEl.getElementsByTagNameNS('*', 'ea')[0]
  const cs = fontEl.getElementsByTagNameNS('*', 'cs')[0]

  return {
    latin: latin?.getAttribute('typeface') || '',
    ea: ea?.getAttribute('typeface') || '',
    cs: cs?.getAttribute('typeface') || '',
  }
}

/** Parse theme data for UI display */
export function parseThemeForDisplay(themeData, index) {
  const { xmlDoc } = themeData

  // Extract theme name
  const themeEl = xmlDoc.querySelector('theme')
  const themeName = themeEl?.getAttribute('name') || `Theme ${index + 1}`

  // Extract font scheme
  const fontScheme = xmlDoc.getElementsByTagNameNS('*', 'fontScheme')[0]
  const fontSchemeName = fontScheme?.getAttribute('name') || ''

  // Extract fonts
  const majorFont = xmlDoc.getElementsByTagNameNS('*', 'majorFont')[0]
  const minorFont = xmlDoc.getElementsByTagNameNS('*', 'minorFont')[0]

  return {
    themeName,
    fontSchemeName,
    fonts: {
      major: extractFonts(majorFont),
      minor: extractFonts(minorFont),
    },
  }
}

/** Update font value in theme XML */
export function updateFont(themeIndex, fontType, fontCategory, value) {
  const themeData = themeFiles[themeIndex]
  if (!themeData) return

  const { xmlDoc } = themeData
  const fontGroupTag = fontType === 'major' ? 'majorFont' : 'minorFont'
  const fontGroup = xmlDoc.getElementsByTagNameNS('*', fontGroupTag)[0]

  if (!fontGroup) return

  const fontEl = fontGroup.getElementsByTagNameNS('*', fontCategory)[0]
  if (fontEl) {
    fontEl.setAttribute('typeface', value)
    themeData.modified = true
  }
}

/** Save modified themes back to zip */
export function saveModifiedThemes() {
  const serializer = new XMLSerializer()

  for (const themeData of themeFiles) {
    if (themeData.modified) {
      const newXml = serializer.serializeToString(themeData.xmlDoc)
      writeFile(themeData.path, newXml)
    }
  }
}

/** Reset theme state */
export function resetThemes() {
  themeFiles = []
}

// -------------- UI Rendering --------------

/** Create font input rows HTML */
function createFontInputs(themeIndex, fontType, fonts) {
  return `
    <div class="font-row">
      <span class="font-label">Latin (西文)</span>
      <input type="text" class="font-input" 
        data-theme="${themeIndex}" 
        data-font-type="${fontType}" 
        data-font-category="latin"
        value="${escapeHtml(fonts.latin)}"
        placeholder="如: Calibri">
    </div>
    <div class="font-row">
      <span class="font-label">EA (东亚)</span>
      <input type="text" class="font-input"
        data-theme="${themeIndex}"
        data-font-type="${fontType}"
        data-font-category="ea"
        value="${escapeHtml(fonts.ea)}"
        placeholder="如: 微软雅黑">
    </div>
    <div class="font-row">
      <span class="font-label">CS (复杂脚本)</span>
      <input type="text" class="font-input"
        data-theme="${themeIndex}"
        data-font-type="${fontType}"
        data-font-category="cs"
        value="${escapeHtml(fonts.cs)}"
        placeholder="如: Arial">
    </div>
  `
}

/** Create theme card element */
export function createThemeCard(themeData, index) {
  const { themeName, fontSchemeName, fonts } = parseThemeForDisplay(themeData, index)

  const card = document.createElement('div')
  card.className = 'theme-card'
  card.innerHTML = `
    <div class="theme-card-title">${themeName} ${fontSchemeName ? `(${fontSchemeName})` : ''}</div>
    <div class="font-group">
      <div class="font-group-label">标题字体 (Major Font)</div>
      ${createFontInputs(index, 'major', fonts.major)}
    </div>
    <div class="font-group">
      <div class="font-group-label">正文字体 (Minor Font)</div>
      ${createFontInputs(index, 'minor', fonts.minor)}
    </div>
  `

  // Bind input events
  card.querySelectorAll('.font-input').forEach((input) => {
    input.addEventListener('input', (e) => {
      const target = e.target
      updateFont(parseInt(target.dataset.theme), target.dataset.fontType, target.dataset.fontCategory, target.value)
    })
  })

  return card
}
