import * as THREE from "three";

/**
 * Safely creates a WebGLRenderer, falling back to a lighter context configuration
 * if high-performance AA fails, and invoking onUnavailable when WebGL cannot initialize.
 */
export function createSafeWebGLRenderer(mount, options = {}, onUnavailable) {
  if (!mount || typeof window === "undefined") return null;

  const attempt = (opts) => {
    const renderer = new THREE.WebGLRenderer(opts);
    const gl = renderer.getContext?.();
    if (!gl || gl.isContextLost?.()) {
      renderer.dispose();
      throw new Error("WebGL context unavailable");
    }
    return renderer;
  };

  try {
    return attempt(options);
  } catch {
    try {
      return attempt({
        ...options,
        antialias: false,
        powerPreference: "default",
      });
    } catch {
      onUnavailable?.();
      return null;
    }
  }
}

/**
 * Disposes Three.js renderer resources and releases the browser WebGL context slot
 * so navigating across multiple 3D scenes never exhausts Chromium's context cap.
 */
export function disposeSafeRenderer(renderer) {
  if (!renderer) return;
  try {
    renderer.dispose();
    if (typeof renderer.forceContextLoss === "function") {
      renderer.forceContextLoss();
    }
  } catch {
    // Ignore context teardown errors during route unmount.
  }
  renderer.domElement?.remove();
}
