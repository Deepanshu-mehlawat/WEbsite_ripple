varying vec2 vUv;

void main() {
  // Pass the UV coordinates
  vUv = uv;

  // Set the final position of the vertex
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}