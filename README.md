# JARVIS Desktop Assistant

Asistente de voz siempre activo — isla flotante en top-center (posición de cámara), con bigote clásico tatuado, wake word "JARVIS", y siempre visible sobre todas las ventanas.

## Características

- **Isla flotante always-on-top** — Posición fija en top-center (y=0), ancho 400px
- **Wake word "JARVIS"** — Escucha continua en segundo plano
- **Síntesis de voz (TTS)** — Respuestas habladas con voz del sistema seleccionable
- **Bigote clásico tatuado** — Estilo handlebar tradicional en el anillo central
- **Panel desplegable** — Conversación, input texto, micrófono, sugerencias
- **Configuración persistente** — Guardada en `%APPDATA%\JARVIS\`
- **Tray icon** — Acceso rápido, doble-click para mostrar
- **Hotkey global** — `Ctrl+Shift+J` para toggle panel
- **Build .exe + portable** — NSIS installer y standalone

## Estructura del proyecto

```
jarvis-desktop/
├── main.js              # Electron main process
├── preload.js           # Secure IPC bridge
├── package.json         # Dependencies & build config
├── assets/
│   ├── icon.svg         # App icon (SVG)
│   ├── icon.ico         # Windows icon (needs conversion)
│   ├── license.txt      # EULA
│   └── installer.nsh    # NSIS customizations
└── renderer/
    └── index.html       # UI (self-contained, no build step)
```

## Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo con hot reload (requiere Vite)
npm run dev

# Solo Electron (sin Vite)
npm start
```

## Build para Windows (.exe)

### Opción 1: Instalador NSIS (recomendado)
```bash
npm run build
# Genera: dist/JARVIS Setup 1.0.0.exe
```

### Opción 2: Portable (sin instalación)
```bash
npm run build:portable
# Genera: dist/JARVIS-1.0.0-portable.exe
```

### Opción 3: Ambos
```bash
npm run dist
```

## Requisitos para build

- Node.js 18+
- Windows 10/11 (para compilar .exe nativo)
- **Para icon.ico**: Convierte `assets/icon.svg` a `.ico` con múltiples tamaños (16, 32, 48, 64, 128, 256)
  - Online: https://convertio.co/svg-ico/
  - O CLI: `magick convert icon.svg -define icon:auto-resize=256,128,64,48,32,16 icon.ico` (ImageMagick)

## Configuración de micrófono (IMPORTANTE)

**El micrófono no funcionará sin permisos.** Al abrir por primera vez:

1. Aparece banner inferior: *"JARVIS necesita permiso de micrófono"*
2. Click **"Conceder micrófono"** → Windows pide permiso → **Permitir**
3. Si falla: Settings → Privacy → Microphone → "Let apps access your microphone" → ON
4. También: "Let desktop apps access your microphone" → ON (para Electron)

## Uso

| Acción | Método |
|--------|--------|
| Abrir/cerrar panel | Click en anillo / `Ctrl+Shift+J` |
| Hablar (push-to-talk) | Click micrófono / Espacio en anillo |
| Wake word | Di **"JARVIS"** + comando |
| Configuración | Click ⚙ en panel |
| Ocultar a tray | Click ✕ en panel / `Esc` |
| Salir | Tray → Salir |

### Comandos de voz

- **"JARVIS, qué hora es"** — Hora actual
- **"JARVIS, fecha"** — Fecha completa
- **"JARVIS, abre configuración"** — Abre settings
- **"JARVIS, modo foco"** — Toast 25 min
- **"JARVIS, cuéntame un chiste"** — Chiste dev
- **"JARVIS, para de hablar"** — Cancela TTS
- **"JARVIS, repítelo"** — Repite última respuesta
- **"JARVIS, borra historial"** — Limpia conversación
- **"JARVIS, exportar conversación"** — Guarda JSON

## Arquitectura técnica

- **Main process** (`main.js`): Ventana frameless transparente, always-on-top, click-through, tray, global shortcuts, config persistence
- **Preload** (`preload.js`): Context bridge seguro (IPC)
- **Renderer** (`renderer/index.html`): UI autocontenida (HTML+CSS+JS módulo), SpeechRecognition + SpeechSynthesis nativas, Web Audio API para tono de activación
- **Persistencia**: `%APPDATA%\JARVIS\jarvis-config.json` + `jarvis-conversation.json` + localStorage fallback

## Solución de problemas

### Micrófono no funciona
```bash
# Verificar en DevTools (F12):
navigator.mediaDevices.getUserMedia({audio: true})
  .then(s => { s.getTracks().forEach(t => t.stop()); console.log('OK') })
  .catch(e => console.error(e.name, e.message));
```
- `NotAllowedError` → Permisos de Windows
- `NotFoundError` → Sin micrófono conectado
- `NotReadableError` → Micrófono en uso por otra app

### Ventana no hace click-through
- Verificar `mainWindow.setIgnoreMouseEvents(true, {forward: true})` en main.js
- Panel abierto → `setIgnoreMouseEvents(false)`

### Wake word no detecta
- Hablar claro: "JARVIS" (no "Jarvis" ni "JARVI")
- Verificar `config.wakeWordEnabled = true`
- Verificar permiso micrófono concedido
- Ruido de fondo alto puede interferir

## Licencia

MIT — Ver `assets/license.txt`