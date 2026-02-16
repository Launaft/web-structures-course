import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function loadModel(containerId, modelURL) {
	const container = document.getElementById(containerId);

	if (!container) {
		console.error("Контейнер не найден: ", containerId);
		return;
	}

	const scene = new THREE.Scene();
	//scene.background = new THREE.Color(0xf5f5f5);

	const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
	camera.position.z = 2;

	const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
	renderer.setSize(container.clientWidth, container.clientHeight);
	renderer.setPixelRatio(window.devicePixelRatio);
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	container.innerHTML = '';
	container.appendChild(renderer.domElement);

	const controls = new OrbitControls(camera, renderer.domElement);
	controls.enableDamping = true;
	controls.dampingFactor = 0.05;
	controls.minDistance = 0.1;
	controls.maxDistance = 50;

	//const ambientLight = new THREE.AmbientLight(0xffffff, 1);
	//scene.add(ambientLight);

	//const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
	//directionalLight.position.set(5, 10, 7);
	//scene.add(directionalLight);

	const pmremGenerator = new THREE.PMREMGenerator(renderer);
	pmremGenerator.compileEquirectangularShader();

	const roomEnvironment = new RoomEnvironment(renderer);
	scene.environment = pmremGenerator.fromScene(roomEnvironment).texture;

	const loader = new GLTFLoader();
	loader.load(modelURL, (gltf) => {
			const model = gltf.scene;

			fitCameraToObject(camera, model, controls);

			scene.add(model);

			console.log("3D модель загружена в", containerId);
		},
		undefined,
		(error) => {
			container.innerHTML = 'Error';

			console.error('Ошибка загрузки: ', error, "/n в", containerId);
		}
	);

	function animate() {
		requestAnimationFrame(animate);

		controls.update();
		//scene.rotation.y += 0.005;

		renderer.render(scene, camera);
	}

	animate();

	window.addEventListener('resize', () => {
		camera.aspect = container.clientWidth / container.clientHeight;
		camera.updateProjectMatrix();

		renderer.setSize(container.clientWidth, container.clientHeight)
	});

	function fitCameraToObject(camera, object, controls) {
		const boundingBox = new THREE.Box3();
		boundingBox.setFromObject(object);

		const center = boundingBox.getCenter(new THREE.Vector3());
		const size = boundingBox.getSize(new THREE.Vector3());
		const maxDimention = Math.max(size.x, size.y, size.z);

		object.position.x = center.x;
		object.position.y = center.y;
		object.position.z = center.z;

		const fov = camera.fov * (Math.PI / 180);
		let cameraZ = Math.abs(maxDimention / 2 / Math.tan(fov / 2)) * 1.5;

		camera.position.set(0, cameraZ * 0.5, cameraZ);
		camera.lookAt(0, 0, 0);
		camera.updateProjectionMatrix();

		controls.target.set(0, 0, 0);
		controls.update();
	}
}