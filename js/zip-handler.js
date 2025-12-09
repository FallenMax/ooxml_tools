/** @type {JSZip | null} */
let currentZip = null
let currentFileName = ''

/** Load PPTX file into memory */
export async function loadPptx(file) {
  const arrayBuffer = await file.arrayBuffer()
  currentZip = await JSZip.loadAsync(arrayBuffer)
  currentFileName = file.name
  return currentZip
}

/** Get current zip instance */
export function getZip() {
  return currentZip
}

/** Get current file name */
export function getFileName() {
  return currentFileName
}

/** Find all files matching a pattern */
export function findFiles(pattern) {
  if (!currentZip) return []
  return Object.keys(currentZip.files).filter((path) => pattern.test(path))
}

/** Read file content as text */
export async function readFileAsText(path) {
  if (!currentZip) return null
  const file = currentZip.file(path)
  if (!file) return null
  return file.async('text')
}

/** Write file content */
export function writeFile(path, content) {
  if (!currentZip) return
  currentZip.file(path, content)
}

/** Generate modified PPTX blob */
export async function generateBlob() {
  if (!currentZip) return null
  return currentZip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })
}

/** Reset zip state */
export function resetZip() {
  currentZip = null
  currentFileName = ''
}

