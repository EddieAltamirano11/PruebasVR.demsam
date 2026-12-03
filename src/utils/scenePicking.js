import { Raycaster, Vector2 } from 'three';

export function isVisibleInHierarchy(object) {
  for (let node = object; node; node = node.parent) {
    if (node.visible === false) return false;
  }
  return true;
}

// Con el cursor libre se comprueba el píxel pulsado, que puede estar lejos del punto central.
export function pointerHitsInteractiveObject(event, canvas, camera, objects) {
  const { left, top, width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return false;
  const pointer = new Vector2(
    ((event.clientX - left) / width) * 2 - 1,
    1 - ((event.clientY - top) / height) * 2
  );
  const ray = new Raycaster();
  camera.updateWorldMatrix(true, false);
  ray.setFromCamera(pointer, camera);
  return ray.intersectObjects(objects, true).some(({ object }) => isVisibleInHierarchy(object));
}
