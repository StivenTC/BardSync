# BardSync

**Tablero audiovisual sincronizado en tiempo real para D&D y otros TTRPGs.**

BardSync permite a un Game Master controlar de forma remota la atmósfera de la sesión —escena visual, música y efectos de sonido— y que todo se refleje al instante en la pantalla de los jugadores. Pensado para mesas presenciales (proyector / segunda pantalla) o remotas.

## Características

- **Consola del GM** (`/gm`): control de escena (imagen + título), música de YouTube (play/pausa, volumen local) y soundboard de efectos.
- **Vista del Jugador** (`/player`): pantalla inmersiva que se actualiza en tiempo real con lo que controla el GM, con su propio control de volumen.
- **Sincronización en tiempo real** mediante Firebase Realtime Database (un solo nodo de sesión compartido).
- **Historial local** de escenas y pistas recientes (localStorage).
- **Soundboard polifónico**: los efectos pueden solaparse sin cortarse.

## Stack

- **Next.js 16** (App Router) + **React 19**
- **TypeScript** y **SCSS Modules**
- **Firebase Realtime Database** para el estado compartido
- **react-player** para la reproducción de YouTube
- **lucide-react** para iconografía

## Arquitectura

- El estado de la sesión vive en un único `SessionProvider` (React Context) por pantalla, que suscribe a `session/current/scene` y `session/current/music` en Firebase y expone `updateScene` / `updateMusic`.
- Los efectos de sonido se disparan vía `session/current/sfx` con un timestamp; cada cliente reproduce solo los eventos posteriores a su entrada.
- GM y Player comparten los reproductores (`MusicPlayer`, `SoundboardPlayer`) para una experiencia consistente.

## Configuración local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Crear `.env.local` con tu configuración de Firebase:
   ```bash
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   NEXT_PUBLIC_FIREBASE_DATABASE_URL=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

3. Configurar las **reglas de Realtime Database** para permitir acceso al nodo de sesión.
   Para una demo sin autenticación:
   ```json
   {
     "rules": {
       "session": {
         ".read": true,
         ".write": true
       }
     }
   }
   ```
   > ⚠️ Estas reglas dejan el nodo `session` abierto. Para uso real, añade autenticación y restringe con `auth != null`.

4. Arrancar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

5. Abre la **Consola del GM** en [http://localhost:3000/gm](http://localhost:3000/gm) y la **Vista del Jugador** en [http://localhost:3000/player](http://localhost:3000/player).

## Estructura

```
src/
├─ app/                 # Rutas (App Router): /, /gm, /player
├─ features/            # Pantallas por dominio (home, gm, player)
├─ shared/
│  ├─ components/       # MusicPlayer, SoundboardPlayer
│  ├─ context/          # SessionContext (estado en tiempo real)
│  ├─ lib/              # Inicialización de Firebase
│  └─ types/            # Tipos compartidos
```

---

Crafted by Tcla for Game Masters.
