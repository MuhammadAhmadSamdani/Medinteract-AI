// Renders a fictional sample prescription to a PNG File so the demo can show
// a realistic upload without using any real patient document.
import { findSampleById } from '../data/samplePrescriptions'

export async function renderSamplePrescription(id) {
  const s = findSampleById(id)
  const c = document.createElement('canvas')
  c.width = 900
  c.height = 1100
  const g = c.getContext('2d')
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = '#171717'
  g.fillRect(0, 0, c.width, 10)
  g.fillStyle = '#111'
  g.font = '600 30px Georgia, serif'
  g.fillText(s.clinic, 60, 80)
  g.font = '20px Georgia, serif'
  g.fillStyle = '#444'
  g.fillText(s.doctor, 60, 115)
  g.fillText(new Date().toLocaleDateString(), 680, 115)
  g.strokeStyle = '#ccc'
  g.beginPath()
  g.moveTo(60, 140)
  g.lineTo(840, 140)
  g.stroke()
  g.fillStyle = '#222'
  g.fillText(s.patient, 60, 180)
  g.font = 'italic 600 46px Georgia, serif'
  g.fillText('Rx', 60, 260)
  g.font = '21px "Segoe Print", "Bradley Hand", cursive'
  let y = 320
  s.lines.forEach((line, i) => {
    const words = `${i + 1}. ${line}`.split(' ')
    let row = ''
    for (const w of words) {
      if (g.measureText(row + w).width > 760) {
        g.fillText(row, 70, y)
        y += 34
        row = '    '
      }
      row += w + ' '
    }
    g.fillText(row, 70, y)
    y += 56
  })
  g.font = '16px Georgia, serif'
  g.fillStyle = '#999'
  g.fillText('FICTIONAL SAMPLE PRESCRIPTION — FOR DEMONSTRATION ONLY', 60, 1060)
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'))
  return new File([blob], `medinteract-${id}.png`, { type: 'image/png' })
}
