[English](#english) · [Español](#español)

---

# QR Forge ⚡

Generate QR codes from any URL — in **PNG or SVG**, with your **custom colors**, and optionally an **Instagram or Facebook icon** in the center. The QR codes **never expire** and always redirect to the same destination you set.

> The QR encodes your URL **directly** — there is no short-link service, no database, no expiry. It works forever, even offline.

## Features

- Input a URL → get a QR code
- **PNG or SVG** output
- Custom **foreground color** (presets + color picker) and **background color**
- Optional **Instagram or Facebook** icon in the center
- **High error-correction (H)** so the QR stays scannable even with the center icon
- Downloadable file, shareable via URL
- Open source · MIT License

## Try it

Run locally:

```bash
npm install
npm run dev
```

Open http://localhost:3000

## API

The QR generator is also available as an HTTP endpoint:

```
GET /api/qr?url=<url>&format=<png|svg>&fg=<hex>&bg=<hex>&icon=<none|instagram|facebook>&size=<px>
```

Example:

```
GET /api/qr?url=https://example.com&format=png&size=1024&fg=dc2626&bg=ffffff&icon=instagram
```

Returns the QR image (`image/png` or `image/svg+xml`) with `Cache-Control: public, max-age=31536000, immutable`.

## Deploy

Deploys to **Azure App Service** (Linux, Node 22) via GitHub Actions on every push to `main`.

1. Create an App Service (Linux, Node 22 LTS, plan B1+, startup command `npm start`).
2. Add the publish profile as the GitHub secret `AZURE_PUBLISH_PROFILE`.
3. Update `app-name` in `.github/workflows/deploy.yml` to match your App Service.
4. Push to `main`.

## License

MIT

---

# QR Forge ⚡

Generá códigos QR a partir de cualquier URL — en **PNG o SVG**, con tus **colores personalizados**, y opcionalmente un **icono de Instagram o Facebook** en el centro. Los QR **nunca expiran** y siempre redirigen al mismo destino que configuraste.

> El QR codifica tu URL **directamente** — sin servicio de acortado, sin base de datos, sin expiración. Funciona para siempre, incluso sin conexión.

## Funciones

- Ingresá una URL → obtené un código QR
- Salida en **PNG o SVG**
- **Color del código** personalizable (preajustes + selector de color) y **color de fondo**
- Icono opcional de **Instagram o Facebook** en el centro
- **Corrección de error alta (H)** para que el QR siga siendo escaneable con el icono central
- Archivo descargable y compartible por URL
- Open source · Licencia MIT

## Probálo

Ejecución local:

```bash
npm install
npm run dev
```

Abrí http://localhost:3000

## API

El generador de QR también está disponible como endpoint HTTP:

```
GET /api/qr?url=<url>&format=<png|svg>&fg=<hex>&bg=<hex>&icon=<none|instagram|facebook>&size=<px>
```

Ejemplo:

```
GET /api/qr?url=https://example.com&format=png&size=1024&fg=dc2626&bg=ffffff&icon=instagram
```

Devuelve la imagen del QR (`image/png` o `image/svg+xml`) con `Cache-Control: public, max-age=31536000, immutable`.

## Deployment

Se despliega a **Azure App Service** (Linux, Node 22) vía GitHub Actions en cada push a `main`.

1. Creá un App Service (Linux, Node 22 LTS, plan B1+, comando de inicio `npm start`).
2. Agregá el publish profile como secreto de GitHub `AZURE_PUBLISH_PROFILE`.
3. Actualizá `app-name` en `.github/workflows/deploy.yml` para que coincida con tu App Service.
4. Hacé push a `main`.

## Licencia

MIT