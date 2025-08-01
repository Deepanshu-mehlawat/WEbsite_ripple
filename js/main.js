// FINAL JAVASCRIPT CODE
class WebGL {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.width = this.container.offsetWidth;
        this.height = this.container.offsetHeight;
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        
        this.renderer = new THREE.WebGLRenderer({ alpha: true });
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);
        
        this.mouse = new THREE.Vector2();
        this.clock = new THREE.Clock();

        this.init().then(() => {
            this.addEventListeners();
            this.update();
            console.log("Final effect initialized.");
        });
    }

    async init() {
        const [vertexShader, fragmentShader, waterTexture] = await Promise.all([
            fetch('../shaders/vertex.glsl').then(res => res.text()),
            fetch('../shaders/fragment.glsl').then(res => res.text()),
            new THREE.TextureLoader().loadAsync('../img/water.png') // Your filename
        ]);
        
        waterTexture.wrapS = waterTexture.wrapT = THREE.RepeatWrapping;

        const webContent = document.getElementById('website-content');
        
        const contentCanvas = await html2canvas(webContent, {
            backgroundColor: null,
            scale: window.devicePixelRatio
        });
        
        webContent.classList.add('content-is-hidden');

        const contentTexture = new THREE.CanvasTexture(contentCanvas);
        contentTexture.needsUpdate = true;

        this.geometry = new THREE.PlaneGeometry(2, 2);
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector2(0, 0) },
                uResolution: { value: new THREE.Vector2(this.width, this.height) },
                uContentTexture: { value: contentTexture },
                uWaterTexture: { value: waterTexture },
                uContentResolution: { value: new THREE.Vector2(contentCanvas.width, contentCanvas.height) }
            },
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            transparent: true,
        });

        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.mesh);
    }

    addEventListeners() {
        window.addEventListener('resize', this.onResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
    }

    onResize() {
        this.width = this.container.offsetWidth;
        this.height = this.container.offsetHeight;
        this.renderer.setSize(this.width, this.height);
        this.material.uniforms.uResolution.value.set(this.width, this.height);
    }
    
    onMouseMove(event) {
        this.mouse.x = (event.clientX / this.width);
        this.mouse.y = 1.0 - (event.clientY / this.height); // Y is inverted in shaders
        this.material.uniforms.uMouse.value.copy(this.mouse);
    }

    update() {
        const elapsedTime = this.clock.getElapsedTime();
        this.material.uniforms.uTime.value = elapsedTime;

        this.renderer.render(this.scene, this.camera);
        requestAnimationFrame(this.update.bind(this));
    }
}

window.onload = () => {
    new WebGL();
};