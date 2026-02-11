class PixelUniverse {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { willReadFrequently: true });
        this.pixelSize = 4;
        this.width = 800;
        this.height = 600;
        this.gridWidth = Math.floor(this.width / this.pixelSize);
        this.gridHeight = Math.floor(this.height / this.pixelSize);
        
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        
        this.stars = [];
        this.particles = [];
        this.isPaused = false;
        this.lastFrameTime = 0;
        this.fps = 0;
        this.zoom = 1;
        
        this.colors = {
            stars: ['#ffffff', '#ffe9c4', '#d4f1f4', '#ffd4d4', '#e8d4ff'],
            nebula: ['#ff6b9d40', '#c44569', '#4834df', '#30336b'],
            background: '#0a0a1a'
        };
        
        this.setupEventListeners();
        this.generateInitialUniverse();
        this.animate();
    }
    
    setupEventListeners() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('wheel', (e) => this.handleZoom(e));
        
        document.getElementById('resetBtn').addEventListener('click', () => this.reset());
        document.getElementById('pauseBtn').addEventListener('click', () => this.togglePause());
    }
    
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.pixelSize);
        const y = Math.floor((e.clientY - rect.top) / this.pixelSize);
        
        this.addStar(x, y, Math.random() * 3 + 1);
        this.createExplosion(x, y);
    }
    
    handleZoom(e) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        this.zoom = Math.max(0.5, Math.min(2, this.zoom * delta));
    }
    
    generateInitialUniverse() {
        // Generate background nebula
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * this.gridWidth;
            const y = Math.random() * this.gridHeight;
            const size = Math.random() * 20 + 10;
            this.addNebula(x, y, size);
        }
        
        // Generate stars
        for (let i = 0; i < 200; i++) {
            const x = Math.random() * this.gridWidth;
            const y = Math.random() * this.gridHeight;
            const brightness = Math.random() * 2 + 1;
            this.addStar(x, y, brightness);
        }
    }
    
    addStar(x, y, brightness) {
        this.stars.push({
            x: x,
            y: y,
            brightness: brightness,
            twinkleSpeed: Math.random() * 0.05 + 0.01,
            twinklePhase: Math.random() * Math.PI * 2,
            color: this.colors.stars[Math.floor(Math.random() * this.colors.stars.length)],
            vx: (Math.random() - 0.5) * 0.02,
            vy: (Math.random() - 0.5) * 0.02
        });
        this.updateStarCount();
    }
    
    addNebula(x, y, size) {
        for (let i = 0; i < size; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * size;
            this.particles.push({
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                color: this.colors.nebula[Math.floor(Math.random() * this.colors.nebula.length)],
                alpha: Math.random() * 0.3 + 0.1,
                vx: 0,
                vy: 0,
                life: 1
            });
        }
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 30; i++) {
            const angle = (Math.PI * 2 * i) / 30;
            const speed = Math.random() * 2 + 1;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                color: this.colors.stars[Math.floor(Math.random() * this.colors.stars.length)],
                alpha: 1,
                life: 1
            });
        }
    }
    
    update() {
        // Update stars
        this.stars.forEach(star => {
            star.twinklePhase += star.twinkleSpeed;
            star.x += star.vx;
            star.y += star.vy;
            
            // Wrap around edges
            if (star.x < 0) star.x = this.gridWidth;
            if (star.x > this.gridWidth) star.x = 0;
            if (star.y < 0) star.y = this.gridHeight;
            if (star.y > this.gridHeight) star.y = 0;
        });
        
        // Update particles
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            particle.life -= 0.01;
            return particle.life > 0;
        });
    }
    
    draw() {
        // Clear with background color
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw nebula particles
        this.particles.forEach(particle => {
            const alpha = particle.alpha * particle.life;
            this.ctx.fillStyle = particle.color.slice(0, -2) + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            this.drawPixel(particle.x, particle.y, 2);
        });
        
        // Draw stars
        this.stars.forEach(star => {
            const twinkle = Math.sin(star.twinklePhase) * 0.3 + 0.7;
            const brightness = star.brightness * twinkle;
            
            this.ctx.fillStyle = star.color;
            this.ctx.globalAlpha = brightness;
            
            if (brightness > 1.5) {
                this.drawPixel(star.x, star.y, 2);
                this.ctx.globalAlpha = brightness * 0.5;
                this.drawPixel(star.x - 1, star.y, 1);
                this.drawPixel(star.x + 1, star.y, 1);
                this.drawPixel(star.x, star.y - 1, 1);
                this.drawPixel(star.x, star.y + 1, 1);
            } else {
                this.drawPixel(star.x, star.y, 1);
            }
            
            this.ctx.globalAlpha = 1;
        });
    }
    
    drawPixel(x, y, size = 1) {
        const pixelX = Math.floor(x) * this.pixelSize;
        const pixelY = Math.floor(y) * this.pixelSize;
        this.ctx.fillRect(pixelX, pixelY, this.pixelSize * size, this.pixelSize * size);
    }
    
    animate(timestamp = 0) {
        if (!this.isPaused) {
            this.update();
            this.draw();
            
            // Calculate FPS
            const deltaTime = timestamp - this.lastFrameTime;
            if (deltaTime > 0) {
                this.fps = Math.round(1000 / deltaTime);
                this.updateFPS();
            }
            this.lastFrameTime = timestamp;
        }
        
        requestAnimationFrame((t) => this.animate(t));
    }
    
    reset() {
        this.stars = [];
        this.particles = [];
        this.generateInitialUniverse();
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        document.getElementById('pauseBtn').textContent = this.isPaused ? 'Resume' : 'Pause';
    }
    
    updateStarCount() {
        document.getElementById('starCount').textContent = this.stars.length;
    }
    
    updateFPS() {
        document.getElementById('fps').textContent = this.fps;
    }
}

// Initialize the pixel universe when the page loads
window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('universeCanvas');
    const universe = new PixelUniverse(canvas);
});
