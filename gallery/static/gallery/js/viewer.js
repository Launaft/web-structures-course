import * as THREE from 'three';

export function mountSimpleCube(containerId) {
	const container = document.getElementById(containerId);

	if (!container) {
		console.error("Контейнер не найден: ", containerId);
		return;
	}

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xf0f0f0);

	const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
	camera.position.z = 2;

	const renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setSize(container.clientWidth, container.clientHeight);

	container.innerHTML = '';
	container.appendChild(renderer.domElement);

	const geometry = new THREE.BoxGeometry(1, 1, 1);
	const material = new THREE.MeshStandardMaterial({ color: 0x007bff });
	const model = new THREE.Mesh(geometry, material);
	scene.add(model);

	const light = new THREE.DirectionalLight(0xffffff, 2);
	light.position.set(5, 5, 5);
	scene.add(light);

	function animate() {
		requestAnimationFrame(animate);
		model.rotation.x += 0.1;
		model.rotation.y += 0.1;

		renderer.render(scene, camera);
	}

	animate();
	console.log("3D запущена в ", containerId);

	window.addEventListener('resize', () => {
		camera.aspect = container.clientWidth / container.clientHeight;
		camera.updateProjectMatrix();

		renderer.setSize(container.clientWidth, container.clientHeight)
	});
}