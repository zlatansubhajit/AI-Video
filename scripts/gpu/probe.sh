#!/usr/bin/env bash
# Which browser + EGL setup gives WebGL on the GTX 1650 inside this container?
#   docker compose --profile gpu run --rm remotion-gpu npm run gpu:check      (GPU service)
#   docker compose run --rm remotion bash scripts/gpu/probe.sh                (control: CPU service)
# RESULT: "D3D12 (NVIDIA GeForce GTX 1650)" = GPU, "D3D12 (Intel/AMD...)" = wrong adapter,
# "llvmpipe" = Mesa on the CPU, "SwiftShader" = Chrome's CPU fallback, "UNAVAILABLE"/"none" = no WebGL.
set -u
PAGE="file:///app/scripts/gpu/probe.html"
XVFB_ARGS="-screen 0 1920x1080x24"
SHELL_REMOTION=$(find /app/node_modules/.remotion -type f \( -name headless_shell -o -name chrome-headless-shell \) 2>/dev/null | head -n1)
CFT_SHELL=/opt/cft149/chrome-headless-shell-linux64/chrome-headless-shell
CFT_CHROME=/opt/cft149/chrome-linux64/chrome

echo "=== facts"
/usr/bin/chromium --version 2>/dev/null || echo "no /usr/bin/chromium"
echo "remotion shell: ${SHELL_REMOTION:-not downloaded}"
if [ -x "$CFT_CHROME" ]; then "$CFT_CHROME" --version 2>/dev/null; else echo "cft-149: not installed"; fi
dpkg-query -W -f='mesa (libgl1-mesa-dri): ${Version}\n' libgl1-mesa-dri 2>/dev/null
ls -l /dev/dxg 2>&1 | head -n1
echo "wsl libs: $(ls /usr/lib/wsl/lib 2>/dev/null | grep -E '^lib(d3d12|d3d12core|dxcore)\.so$|^libcuda\.so\.1$|^libnvidia-encode\.so\.1$' | tr '\n' ' ')"
echo "env: GALLIUM_DRIVER=${GALLIUM_DRIVER-unset} EGL_PLATFORM=${EGL_PLATFORM-unset} MESA_D3D12_DEFAULT_ADAPTER_NAME=${MESA_D3D12_DEFAULT_ADAPTER_NAME-unset} DISPLAY=${DISPLAY-unset} WAYLAND_DISPLAY=${WAYLAND_DISPLAY-unset}"
echo "cpus=$(nproc) mem=$(free -g | awk '/^Mem:/{print $2}')GB shm=$(df -h /dev/shm | awk 'NR==2{print $2}')"
if [ -x /usr/lib/wsl/lib/nvidia-smi ]; then /usr/lib/wsl/lib/nvidia-smi -L; else echo "nvidia-smi: not visible"; fi

echo "=== Mesa alone (no Chrome)"
if command -v eglinfo >/dev/null; then eglinfo -B 2>&1 | grep -iE 'platform|renderer' | head -n 12; else echo "eglinfo: not installed"; fi
if command -v xvfb-run >/dev/null; then printf 'glxinfo on Xvfb: '; xvfb-run -a -s "$XVFB_ARGS" glxinfo -B 2>&1 | grep -m1 'OpenGL renderer' || echo "failed"; fi

probe() { # probe LABEL BINARY HEADLESS_FLAG ANGLE_BACKEND EGL_MODE(inherit|unset|x11)
  local label=$1 bin=$2 hl=$3 angle=$4 mode=$5 log out rc res
  if [ -z "$bin" ] || [ ! -x "$bin" ]; then printf '%-44s SKIP (not installed)\n' "$label"; return; fi
  if [ "$mode" = x11 ] && ! command -v xvfb-run >/dev/null; then printf '%-44s SKIP (no xvfb-run)\n' "$label"; return; fi
  local args=(--no-sandbox --no-zygote --use-gl=angle "--use-angle=$angle" --ignore-gpu-blocklist --disable-software-rasterizer --enable-logging=stderr --v=0)
  if [ -n "$hl" ]; then args+=("$hl"); fi
  args+=(--dump-dom "$PAGE")
  log=$(mktemp)
  case $mode in
    inherit) out=$(timeout 60 "$bin" "${args[@]}" 2>"$log"); rc=$? ;;
    unset)   out=$(env -u EGL_PLATFORM timeout 60 "$bin" "${args[@]}" 2>"$log"); rc=$? ;;
    x11)     out=$(env -u EGL_PLATFORM timeout 90 xvfb-run -a -s "$XVFB_ARGS" "$bin" "${args[@]}" 2>"$log"); rc=$? ;;
  esac
  res=$(printf '%s' "$out" | grep -o 'RESULT:[^<]*' | head -n1)
  printf '%-44s rc=%-3s %s\n' "$label" "$rc" "${res:-RESULT: none}"
  grep -E 'No suitable EGL|exit_code=|GPU process|Goodbye|Old Headless|eglInitialize|CreateOffscreenGLSurface|shared libraries' "$log" | head -n 3 | cut -c1-200 | sed 's/^/      /'
  rm -f "$log"
}

echo "=== Chrome WebGL (label | exit code | RESULT)"
for m in inherit unset x11; do
  probe "debian-chromium new-headless  egl=$m" /usr/bin/chromium --headless=new gl-egl "$m"
  probe "remotion-shell                egl=$m" "$SHELL_REMOTION" "" gl-egl "$m"
  probe "cft-149 headless-shell        egl=$m" "$CFT_SHELL" "" gl-egl "$m"
  probe "cft-149 chrome new-headless   egl=$m" "$CFT_CHROME" --headless=new gl-egl "$m"
done
probe "debian-chromium headless=old  egl=inherit" /usr/bin/chromium --headless=old gl-egl inherit
probe "debian-chromium gles-egl      egl=inherit" /usr/bin/chromium --headless=new gles-egl inherit
probe "remotion-shell gles-egl       egl=inherit" "$SHELL_REMOTION" "" gles-egl inherit
echo "=== done"
