// Shared by the DSH host and the bundled client. Render only the self-contained
// SVG vocabulary produced by QuSpect. Never insert an SVG into the page DOM.
const byteLength = value => new TextEncoder().encode(value).byteLength
export function inlineCircuit(svg) {
  if (typeof svg !== 'string' || svg.length > 2_097_152 || byteLength(svg) > 2_097_152) return false
  if (!/^\s*<svg\s/.test(svg) || !/\bxmlns=["']http:\/\/www\.w3\.org\/2000\/svg["']/.test(svg)) return false
  if (/<(?!\/?(?:svg|g|defs|filter|feDropShadow|linearGradient|stop|text|path|line|rect|circle|ellipse|polygon|polyline|tspan|title|desc)(?:[\s/>]))/i.test(svg)) return false
  if (/\s(?:[^\s=]+:)?(?:on[\w.-]+|href|src|style|base|xmlns:[\w.-]+)\s*=|(?:javascript|data|file):|url\s*\((?!#[a-zA-Z0-9_-]+\))|&#|\\/i.test(svg)) return false
  return true
}

export function circuitFiles(values) {
  if (!inlineCircuit(values?.svg)) return null
  const files = { svg: values.svg }
  for (const name of ['source', 'qasm', 'qsal']) {
    const value = values[name]
    if (typeof value === 'string' && value && value.length <= 262144 && byteLength(value) <= 262144) files[name] = value
  }
  return files
}
