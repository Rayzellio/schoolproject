// main 

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DragControls } from 'three/addons/controls/DragControls.js';

// Graphics

import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Camera controls

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

//import {MeshLineGeometry, MeshLineMaterial} from 'lines';
import {MeshLineGeometry, MeshLineMaterial} from 'lines';
// Animations

import gsap from 'gsap';

// HTML -----------------------------------------



// ----------------------------------------------

// Scene ----------------------------------------

const scene = new THREE.Scene()

const cam = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
)

const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);

document.body.appendChild(renderer.domElement);

cam.position.z = 5;
cam.position.y = 5;

// ----------------------------------------------

// CamControls ----------------------------------

const controls = new OrbitControls(cam, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.screenSpacePanning = false
controls.minDistance = 2;
controls.maxDistance = 10;

// ----------------------------------------------

// Graphics -------------------------------------

const renderScene = new RenderPass(scene, cam);
const composer = new EffectComposer(renderer);

composer.addPass(renderScene);

const bloomPass= new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.25,
    0.525,
    0.525
)

composer.addPass(bloomPass)

// ----------------------------------------------

// Light ----------------------------------------

const ambientlight = new THREE.AmbientLight('white', 0.05);
const sunlight = new THREE.PointLight('#f8e29b', 50, 500000);
const pointLight1 = new THREE.PointLight('#fff78e', 50, 500);

pointLight1.position.y = 8
sunlight.position.set(0, 0, 0)

//scene.add(pointLight1)
scene.add(ambientlight);
scene.add(sunlight);

// ----------------------------------------------



const geo = new THREE.SphereGeometry(0.5, 32, 32)
const mat = new THREE.MeshBasicMaterial({color: 'red'})

const geo2 = new THREE.BoxGeometry()
const cube = new THREE.Mesh(geo2, mat)

const sphere = new THREE.Mesh(geo, mat)

sphere.name = "pis"

scene.add(cube)
scene.add(sphere)

sphere.position.x = 2
cube.position.x = 10


// Custom models --------------------------------

const loader = new GLTFLoader();
const texloader = new THREE.TextureLoader();

// Sun

const sunMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16),
    new THREE.MeshStandardMaterial({
        map: texloader.load('images/textures/SunColorMap.png'),
        emissive: new THREE.Color('rgba(253, 204, 165)'),
        emissiveIntensity: 1.05,
        emissiveMap: texloader.load('images/textures/SunEmissionMap.png'),
    })
)

sunMesh.scale.set(3, 3, 3)

sunMesh.userData.baseScale = new THREE.Vector3(sunMesh.scale.x, sunMesh.scale.y, sunMesh.scale.z)
sunMesh.userData.ToScale = new THREE.Vector3(sunMesh.scale.x * 1.1, sunMesh.scale.y * 1.1, sunMesh.scale.z * 1.1,)
sunMesh.userData.touchable = true

scene.add(sunMesh)

// Mercury

const mercuryMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16),
    new THREE.MeshStandardMaterial({
        map: texloader.load('images/textures/MercuryColorMap.png'),
        normalMap: texloader.load('images/textures/MercuryNormalMap.png')
    })
)

mercuryMesh.scale.set(0.25, 0.25, 0.25)

mercuryMesh.userData.baseScale = new THREE.Vector3(mercuryMesh.scale.x, mercuryMesh.scale.y, mercuryMesh.scale.z)
mercuryMesh.userData.ToScale = new THREE.Vector3(mercuryMesh.scale.x * 1.25, mercuryMesh.scale.y * 1.25, mercuryMesh.scale.z * 1.25,)

scene.add(mercuryMesh)

// Venus

const venusMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16),
    new THREE.MeshStandardMaterial({
        map: texloader.load('images/textures/VenusColorMap.jpg'),
    })
)

venusMesh.scale.set(0.25, 0.25, 0.25)

venusMesh.userData.baseScale = new THREE.Vector3(venusMesh.scale.x, venusMesh.scale.y, venusMesh.scale.z)
venusMesh.userData.ToScale = new THREE.Vector3(venusMesh.scale.x * 1.5, venusMesh.scale.y * 1.5, venusMesh.scale.z * 1.5,)

scene.add(venusMesh)

let earth;

loader.load(
    'models/earth.glb',
    (gltf) => {
        earth = gltf.scene
        earth.scale.set(0.5, 0.5, 0.5)
        earth.position.set(0, 0, 0)
        scene.add(earth)
    },
    (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + "% load")
    },
    (error) => {
        console.error(error)
    }
    )


// ---------------------------------------------

// Models --------------------------------------

// Grid
const grid = new THREE.GridHelper(50, 50);
grid.userData.isGrid = true
scene.add(grid);

// Orbit1
const geoOrbit1 = new MeshLineGeometry();
const matOrbit1 = new MeshLineMaterial({
    color: '#707070',
    lineWidth: 0.025
})

const geoPointsOrbit1 = [];
for (let t = 0; t <= 6.29 * 2; t+= 0.01) {
    const x = Math.cos(-t) * 5
    const z = Math.sin(-t) * 5
    geoPointsOrbit1.push(new THREE.Vector3(x, 0, z))
}
geoOrbit1.setPoints(geoPointsOrbit1);

const Orbit1 = new THREE.Mesh(geoOrbit1, matOrbit1)
//scene.add(Orbit1)

// ---------------------------------------------

const scenePlanets = [mercuryMesh, venusMesh]

// Raycast for mousepicking ---------------------

let planets = [sphere, cube];

let isDragging = false

const drag = new DragControls(planets, cam, renderer.domElement);

drag.addEventListener('dragstart', function(event) {
    controls.enabled = false
    isDragging = true
})

drag.addEventListener('dragend', function(event) {
    controls.enabled = true
    isDragging = false
})

// ----------------------------------------------

// Planet interaction ---------------------------

// Hover event

const mouse = new THREE.Vector2()
const raycast = new THREE.Raycaster()

let ishover = false

let selectedObjects = []
let touchable = [sunMesh, mercuryMesh, venusMesh]

window.addEventListener('mousemove', function(event){
    const cords = new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        - ((event.clientY / window.innerHeight) * 2 - 1)
    );
    raycast.setFromCamera(cords, cam);

    const intersects = raycast.intersectObjects(touchable);
    
    if (intersects.length > 0 && !ishover) {
        ishover = true
        selectedObjects.push(intersects[0].object)
        //console.log(intersects)

        gsap.to(selectedObjects[0].scale, {x: selectedObjects[0].userData.ToScale.x, y: selectedObjects[0].userData.ToScale.y, z: selectedObjects[0].userData.ToScale.z, duration: 1, ease: 'power1.out'})
    } else if (intersects.length == 0 && ishover) {
        ishover = false
        //console.log(intersects)

        gsap.to(selectedObjects[0].scale, {x: selectedObjects[0].userData.baseScale.x, y: selectedObjects[0].userData.baseScale.y, z: selectedObjects[0].userData.baseScale.z, duration: 0.75, ease: 'power1.out'})
        selectedObjects.shift()
    }
})

// Click event

let target = null
let lockedOn = false

const offset = new THREE.Vector3(0, 0.5, -2)

document.addEventListener('mousedown', function(event) {
    const cords = new THREE.Vector2(
        (event.clientX / renderer.domElement.clientWidth) * 2 - 1,
        -((event.clientY / renderer.domElement.clientHeight) * 2 - 1)
    )
    
    raycast.setFromCamera(cords, cam)

    const intersects = raycast.intersectObjects(touchable, true)
    if (intersects.length > 0) {
        target = intersects[0].object
        lockedOn = true
    }
})

// ----------------------------------------------

// OrbitLine Function ---------------------------

let orbitMat = new MeshLineMaterial({
    color: '#707070',
    lineWidth: 0.025
})

let planetsVerticesArrays = []
let planetsGeometryArray = []
let orbitLinesArray = []

for (let i = 0; i < scenePlanets.length; i++) {
    let verticleArray = []
    planetsVerticesArrays.push(verticleArray)
    let orbitGeo = new MeshLineGeometry()
    planetsGeometryArray.push(orbitGeo)
    planetsGeometryArray[i].setPoints(planetsVerticesArrays[i])
}


for (let i = 0; i < scenePlanets.length; i++) {
    let orbitLine = new THREE.Mesh(planetsGeometryArray[i], orbitMat)
    orbitLinesArray.push(orbitLine)
    scene.add(orbitLine)
}

console.log(scene.children)

function orbitLine(planets) {
    for (let i = 0; i < planets.length; i++) {
        let orbitConstructPoint = new THREE.Vector3(0, 0, 0)
        orbitConstructPoint.set(planets[i].position.x, 0, planets[i].position.z)
        planetsVerticesArrays[i].push(orbitConstructPoint)
        orbitLinesArray[i].geometry.setPoints(planetsVerticesArrays[i])

        if (planetsVerticesArrays[i].length > 1000) {
            planetsVerticesArrays[i].shift()
        }
    }
}





// ----------------------------------------------

// Triangle Function ----------------------------


let trPoint1, trPoint2, trPoint3, trianglePoints, v1, v2, v3, v1points, v2points, v3points

let v1geo = new MeshLineGeometry(), v2geo = new MeshLineGeometry(), v3geo = new MeshLineGeometry()

trianglePoints = [
        trPoint1 = new THREE.Vector3(0, 0, 0), // Center
        trPoint2 = new THREE.Vector3(0, 0, 0), // 90dgr
        trPoint3 = new THREE.Vector3(0, 0, 0) // planetPoint
    ]

const vecMat = new MeshLineMaterial({
    color: '#707070',
    lineWidth: 0.1
})


// Vector 1
v1points = [trianglePoints[0], trianglePoints[1]]
v1geo.setPoints(v1points)
v1 = new THREE.Mesh(v1geo, vecMat)
scene.add(v1)
// Vector 2
v2points = [trianglePoints[1], trianglePoints[2]]
v2geo.setPoints(v2points)
v2 = new THREE.Mesh(v2geo, vecMat)
scene.add(v2)
// Vector 3
v3points = [trianglePoints[0], trianglePoints[2]]
v3geo.setPoints(v3points)
v3 = new THREE.Mesh(v3geo, vecMat)
scene.add(v3)



function triangle(planet) {

    if (v1) {
        scene.remove(v1)
        scene.remove(v2)
        scene.remove(v3)
    }

    
    trPoint1.set(sunMesh.position.x, 0, sunMesh.position.z) // Center
    trPoint2.set(planet.position.x, 0, sunMesh.position.z) // 90dgr
    trPoint3.set(planet.position.x, 0, planet.position.z) // planetPoint
    

    // Vector 1
    v1points = [trianglePoints[0], trianglePoints[1]]
    v1.geometry.setPoints(v1points)
    scene.add(v1)
    // Vector 2
    v2points = [trianglePoints[1], trianglePoints[2]]
    v2.geometry.setPoints(v2points)
    v2 = new THREE.Mesh(v2geo, vecMat)
    scene.add(v2)
    // Vector 3
    v3points = [trianglePoints[0], trianglePoints[2]]
    v3.geometry.setPoints(v3points)
    v3 = new THREE.Mesh(v3geo, vecMat)
    scene.add(v3)
}


// ------------------------------------------------

// Gravity & inertia visualisation ----------------

const targetVec = new THREE.Vector3(0, 0, 0)
const directionVec = new THREE.Vector3()


// ------------------------------------------------

// Scene Size Change ------------------------------

window.addEventListener('resize', function() {
    cam.aspect = window.innerWidth / window.innerHeight
    cam.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
})

// ------------------------------------------------

directionVec.normalize()
const color = 0x646464
const arrvect = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), cube.position, 7, color)
scene.add(arrvect)

let angle = 0
let angle1 = 0
color
function animate() {
    requestAnimationFrame(animate)
    triangle(venusMesh)
    orbitLine(scenePlanets)

    // Camera
    if (lockedOn && !gsap.isTweening(cam)) {
        cam.position.copy(target.position).add(offset)
        cam.lookAt(target.position)
    }
    // Movement

    if (!isDragging) {
        directionVec.subVectors(targetVec, cube.position)
        directionVec.normalize()

        directionVec.multiplyScalar(1 * 0.005)
        cube.position.add(directionVec)
    }
    
    sunMesh.rotation.y += 0.005
    
    mercuryMesh.position.x = Math.cos(-angle) * 5
    mercuryMesh.position.z = Math.sin(-angle) * 5
    mercuryMesh.rotation.y += 0.1

    venusMesh.position.x = Math.cos(-angle1) * 8
    venusMesh.position.z = Math.sin(-angle1) * 8
    venusMesh.rotation.y += 0.1

    
    // Render

    composer.render()
    //renderer.render(scene, cam)

    controls.update()
    angle += 0.01
    angle1 += 0.005
}

animate()



