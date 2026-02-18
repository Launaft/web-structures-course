import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const fileInput = document.querySelector('input[type="file"]');
const previewContainer = document.getElementById('preview-container');
const hiddenInput = document.getElementById('image-data-id');
const submitBtn = document.getElementById('submit-btn');

if (fileInput) {
	fileInput.addEventListener('change', function(e) {
		const file = e.target.files[0];
		if (file) {
			const url = URL.createObjectURL(file);
			generateThumbnail(url);
		}
		else {
			console.error("Не удалось получить файл");
		}
	});
}
else {
	console.error("Строка ввода не найдена!");
}

function generateThumbnail(modelURL) {
	previewContainer.innerHTML = 'Генерация изображения...';

	const width = 300;
	const height = 200;

	const scene = new THREE.Scene();
	scene.background = new THREE.Color(0xffffff);

	const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);

	const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
	renderer.setSize(width, height);
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	previewContainer.innerHTML = '';
	previewContainer.appendChild(renderer.domElement);

	const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
	scene.add(ambientLight);

	const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
	directionalLight.position.set(5, 10, 7);
	scene.add(directionalLight);

	const loader = new GLTFLoader();
	loader.load(modelURL,
		(gltf) => {
			const model = gltf.scene;
			const box = new THREE.Box3().setFromObject(model);
			const center = box.getCenter(new THREE.Vector3());
			const size = box.getSize(new THREE.Vector3());
			const maxDimension = Math.max(size.x, size.y, size.z);

			model.position.sub(center);
			scene.add(model);

			const fov = camera.fov * (Math.PI / 180);
			let cameraZ = Math.abs(maxDimension / 2 / Math.tan(fov / 2)) * 1.5;
			camera.position.set(cameraZ * 0.5, cameraZ * 0.5, cameraZ);
			camera.lookAt(0, 0, 0);

			renderer.render(scene, camera);

			const dataURL = renderer.domElement.toDataURL('image/jpeg', 0.8);

			hiddenInput.value = dataURL;

			submitBtn.disabled = false;

			console.log("Генерация превью завершена");

			URL.revokeObjectURL(modelURL);
		},
		undefined,
		(error) => {
			container.innerHTML = "Ошибка генерации превью";

			console.error('Ошибка генерации: ', error);
		}
	);
}