import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export function loadModel(containerId, modelURL) {
	const container = document.getElementById(containerId);

	if (!container) {
		console.error("Контейнер не найден: ", containerId);
		return;
	}

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xf5f5f5);

	const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
	camera.position.z = 2;

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setSize(container.clientWidth, container.clientHeight);

	container.innerHTML = '';
	container.appendChild(renderer.domElement);

	const ambientLight = new THREE.AmbientLight(0xffffff, 1);
	scene.add(ambientLight);

	const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
	directionalLight.position.set(5, 10, 7);
	scene.add(directionalLight);

	const loader = new GLTFLoader();
	loader.load(
		modelURL,
		(gltf) => {
			console.log('Загружен ', gltf);
			
			const model = gltf.scene;

			fitCameraToObject(camera, model, 1.5);

			scene.add(model);
		},
		undefined,
		(error) => {
			console.error('Ошибка загрузки: ', error);

			container.innerHTML = 'Error';
		}
	);

	function fitCameraToObject(camera, object, offset = 1.25) {
		const boundingBox = new THREE.Box3();
		boundingBox.setFromObject(object);

		const center = boundingBox.getCenter(new THREE.Vector3());
		const size = boundingBox.getSize(new THREE.Vector3());
		const maxDimention = Math.max(size.x, size.y, size.z);

		object.position.x = center.x;
		object.position.y = center.y;
		object.position.z = center.z;

		const fov = camera.fov * (Math.PI / 180);
		let cameraZ = Math.abs(maxDimention / 2 / Math.tan(fov / 2));
		cameraZ *= offset;

		camera.position.set(0, maxDimention * 0.5, cameraZ);
		camera.lookAt(0, 0, 0);
		camera.updateProjectionMatrix();
	}

	function animate() {
		requestAnimationFrame(animate);

		renderer.render(scene, camera);
		scene.rotation.y += 0.005;
	}

	animate();
	console.log("3D запущена в ", containerId);

	window.addEventListener('resize', () => {
		camera.aspect = container.clientWidth / container.clientHeight;
		camera.updateProjectMatrix();

		renderer.setSize(container.clientWidth, container.clientHeight)
	});
}