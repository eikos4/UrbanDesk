import { Font } from '@react-pdf/renderer'

let registered = false

export function registerReportFonts() {
  if (registered) return
  Font.register({
    family: 'Inter',
    fonts: [
      {
        src: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@5.2.5/latin-400-normal.ttf',
        fontWeight: 400,
        fontStyle: 'normal',
      },
      {
        src: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@5.2.5/latin-400-italic.ttf',
        fontWeight: 400,
        fontStyle: 'italic',
      },
      {
        src: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@5.2.5/latin-500-normal.ttf',
        fontWeight: 500,
        fontStyle: 'normal',
      },
      {
        src: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@5.2.5/latin-600-normal.ttf',
        fontWeight: 600,
        fontStyle: 'normal',
      },
      {
        src: 'https://cdn.jsdelivr.net/fontsource/fonts/inter@5.2.5/latin-700-normal.ttf',
        fontWeight: 700,
        fontStyle: 'normal',
      },
    ],
  })
  Font.register({
    family: 'JetBrainsMono',
    src: 'https://cdn.jsdelivr.net/fontsource/fonts/jetbrains-mono@5.2.5/latin-400-normal.ttf',
  })
  registered = true
}
