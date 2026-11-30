FROM node:22-trixie-slim

# Mesa 25.x in Debian trixie can drive WSL2's D3D12 device (/dev/dxg).
# Bookworm's Mesa 22.3 silently falls back to swrast.
# xvfb/xauth: X11 EGL path for the GPU probe (docs/gpu/RUNBOOK.md).
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    python3 \
    python3-pip \
    python3-numpy \
    python3-scipy \
    python3-pil \
    chromium \
    fonts-liberation \
    ca-certificates \
    libgl1 \
    libegl1 \
    libgles2 \
    libgl1-mesa-dri \
    libglx-mesa0 \
    libvulkan1 \
    mesa-utils \
    mesa-vulkan-drivers \
    vulkan-tools \
    xvfb \
    xauth \
    && rm -rf /var/lib/apt/lists/* \
    && pip3 install --no-cache-dir --break-system-packages edge-tts


# Remotion does not read these; kept for other Puppeteer-based tools.
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app

# Cache dependencies
COPY package.json .npmrc* ./
RUN npm install --legacy-peer-deps
# Remotion's own Chrome Headless Shell (shared-memory frame capture). Baked in because
# /app/node_modules is an anonymous volume seeded from this image on each `docker compose run`.
RUN npx remotion browser ensure

# Copy application source
COPY . .

EXPOSE 3000

# Default: start Remotion Studio preview server bound to all interfaces
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
