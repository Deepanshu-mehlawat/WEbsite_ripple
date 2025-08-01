// FINAL FRAGMENT SHADER CODE
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uResolution;
uniform vec2 uContentResolution;
uniform sampler2D uContentTexture;
uniform sampler2D uWaterTexture;

varying vec2 vUv;

void main() {
    // --- 1. Aspect Ratio Correction ---
    // Start with the default screen coordinates
    vec2 uv = vUv;
    
    // Calculate aspect ratios
    float screenRatio = uResolution.x / uResolution.y;
    float textureRatio = uContentResolution.x / uContentResolution.y;

    // This logic ensures the texture is scaled to fit without stretching
    if (screenRatio > textureRatio) {
        uv.y = (uv.y - 0.5) * (1.0 / screenRatio * textureRatio) + 0.5;
    } else {
        uv.x = (uv.x - 0.5) * (screenRatio / textureRatio) + 0.5;
    }

    // --- 2. Boundary Check ---
    // If the corrected 'uv' is outside the [0,1] range, this pixel is
    // in the "black bar" area, so we make it transparent and stop.
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
        return;
    }

    // --- 3. Water and Mouse Effects ---
    // Animate the water caustics texture
    vec2 waterUv1 = uv * 0.4 + vec2(uTime * 0.025, uTime * 0.03);
    vec2 waterUv2 = uv * 0.5 + vec2(uTime * -0.015, uTime * 0.04);
    
    float causticValue1 = texture2D(uWaterTexture, waterUv1).r;
    float causticValue2 = texture2D(uWaterTexture, waterUv2).r;
    float combinedCaustics = (causticValue1 + causticValue2) * 0.5;

    // Create a gentle mouse ripple
    float mouseDist = distance(vUv, uMouse); // Use original vUv for mouse distance
    float rippleFalloff = smoothstep(0.1, 0.0, mouseDist);
    float rippleStrength = 0.01;
    vec2 directionToMouse = normalize(vUv - uMouse);
    vec2 mouseDistortion = directionToMouse * rippleFalloff * rippleStrength;

    // Create the main water distortion from the caustics
    float distortionStrength = 0.03;
    vec2 waterDistortion = vec2(causticValue1 - 0.5, causticValue2 - 0.5) * distortionStrength;
    
    // Combine distortions and apply them to the corrected UVs
    vec2 distortedUv = uv + waterDistortion + mouseDistortion;
    
    // Sample the website content with the final distorted coordinates
    vec4 contentColor = texture2D(uContentTexture, distortedUv);

    // --- 4. Final Color Calculation ---
    // Add the caustics as bright highlights
    float causticBrightness = 0.9;
    vec3 finalColor = contentColor.rgb + (combinedCaustics * causticBrightness);

    gl_FragColor = vec4(finalColor, contentColor.a);
}